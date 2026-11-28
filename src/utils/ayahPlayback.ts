import {AyahPreloader} from './ayahPreloader';
import {debugDiagnostic} from './debugDiagnostic';
import { resolveAyah, ayahPosition, emptyAyahPosition } from './ayahAudio';
import type { AyahPosition } from './ayahAudio';
import { seekAndPlay } from './seekAudio';

export interface AyahPlaybackState {
  playing: boolean;
  busy: boolean;
  error: boolean;
  source: string;
  basmala: boolean;
  /** Requested verse, including while its Basmala is playing. */
  targetVerse?: string | null;
}

type Playable = Awaited<ReturnType<typeof resolveAyah>>;

/** One media element and one relative file clock for both reading modes. */
export class AyahPlayback {
  private generation = 0;
  private preload:AyahPreloader;
  private abort: AbortController | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private current: Playable | null = null;
  private target: string | null = null;
  private prefixMain: Playable | null = null;
  private single = false;
  private handoffPending = false;
  private waiting = false;
  private transitioning = false;
  private lastPosition = '';
  private state: AyahPlaybackState = {
    playing: false, busy: false, error: false, source: '', basmala: false,
  };
  private audio: HTMLAudioElement;
  private reciter: number;
  private keys: string[];
  private onPosition: (p: AyahPosition) => void;
  private onState: (s: AyahPlaybackState) => void;
  private loader: typeof resolveAyah;

  constructor(
    audio: HTMLAudioElement,
    reciter: number,
    keys: string[],
    onPosition: (p: AyahPosition) => void,
    onState: (s: AyahPlaybackState) => void,
    loader = resolveAyah,
  ) {
    this.audio = audio;
    this.reciter = reciter;
    this.keys = keys;
    this.onPosition = onPosition;
    this.onState = onState;
    this.loader = loader;
    this.preload=new AyahPreloader(loader);
    audio.addEventListener('loadedmetadata', this.metadata);
    audio.addEventListener('ended', this.ended);
    audio.addEventListener('error', this.failed);
    audio.addEventListener('play', this.playing);
    audio.addEventListener('pause', this.paused);
  }

  private pauseAudio() {
    if (this.audio.getAttribute('src')) this.audio.pause();
  }

  private publish(p: AyahPosition) {
    const key = p.verse + '/' + p.words.join(',');
    if (key !== this.lastPosition) {
      this.lastPosition = key;
      this.onPosition(p);
    }
  }

  private change(p: Partial<AyahPlaybackState>) {
    this.state = { ...this.state, ...p, targetVerse: this.target };
    this.onState(this.state);
  }

  // Pending fetch/seek completions may finish after navigation: only the
  // current generation can assign a recording or change playback state.
  private cancel(keepPreload=false) {
    this.generation++;
    if(!keepPreload)this.preload.clear();
    this.handoffPending=false;
    this.abort?.abort();
    clearTimeout(this.timer);
    this.waiting = false;
    this.transitioning = true;
  }

  stop() {
    debugDiagnostic('audio',this.audio.error);
    this.cancel();
    this.pauseAudio();
    this.current = null;
    this.target = null;
    this.prefixMain = null;
    delete this.audio.dataset.basmala;
    delete this.audio.dataset.verseKey;
    this.publish(emptyAyahPosition());
    this.change({ playing: false, busy: false, error: false, source: '', basmala: false });
    if (this.audio.getAttribute('src')) {
      this.audio.removeAttribute('src');
      this.audio.load();
    }
  }

  dispose() {
    this.stop();
    this.audio.removeEventListener('loadedmetadata', this.metadata);
    this.audio.removeEventListener('ended', this.ended);
    this.audio.removeEventListener('error', this.failed);
    this.audio.removeEventListener('play', this.playing);
    this.audio.removeEventListener('pause', this.paused);
  }

  start(key: string, single = false) {
    return this.startVerse(key,single,false);
  }

  /** Recovery retains the failed target and single/continuous intent. */
  retry() {
    if (this.state.error) return this.start(this.target!, this.single);
    return Promise.resolve();
  }

  private async startVerse(key:string,single:boolean,keepPreload:boolean) {
    this.cancel(keepPreload);
    const token = this.generation;
    this.abort = new AbortController();
    const signal = this.abort.signal;
    let abortPreparation!: () => void;
    const cancelled = new Promise<never>((_, reject) => {
      abortPreparation = () => reject(Error('Playback preparation cancelled'));
      signal.addEventListener('abort', abortPreparation, {once:true});
    });
    this.timer = setTimeout(this.failed, 30000);
    this.pauseAudio();
    this.single = single;
    this.handoffPending=keepPreload;
    this.target = key;
    this.prefixMain = null;
    this.publish({ verse: key, word: null, words: [] });
    this.change({ playing: false, busy: true, error: false, basmala: false });
    try {
      const main = await Promise.race([(async () => {
        if (!this.keys.includes(key)) throw Error('Verse outside reading range');
        return this.loader(this.reciter, key);
      })(), cancelled]);
      if (token !== this.generation) return;
      const [chapter, verse] = key.split(':').map(Number);
      const prefix = verse === 1 && chapter !== 1 && chapter !== 9
        ? await Promise.race([this.loader(this.reciter, '1:1'), cancelled]) : null;
      if (token !== this.generation) return;
      this.prefixMain = prefix ? main : null;
      this.assign(prefix ?? main, !!prefix);
      if(!single&&!keepPreload)void this.preload.prepare(this.reciter,this.keys.slice(this.keys.indexOf(key)+1,this.keys.indexOf(key)+3));
    } catch {
      if (token === this.generation) this.failed();
    } finally {
      signal.removeEventListener('abort', abortPreparation);
    }
  }

  private assign(verse: Playable, basmala: boolean) {
    this.current = verse;
    this.waiting = true;
    this.transitioning = true;
    this.audio.dataset.verseKey = this.target!;
    if (basmala) this.audio.dataset.basmala = 'true';
    else delete this.audio.dataset.basmala;
    const wasBusy = this.state.busy;
    this.change({ busy: true, playing: false, source: verse.url, basmala });
    // Initial assignment shares the deadline started before metadata loading.
    // A subsequent Basmala-to-main transition gets its own media deadline.
    if (!wasBusy) this.timer = setTimeout(this.failed, 30000);
    this.audio.src = verse.url;
    this.audio.load();
    if (this.audio.readyState >= 1) this.metadata();
  }

  private metadata = () => {
    if (!this.waiting) return;
    this.waiting = false;
    const token = this.generation;
    void seekAndPlay(this.audio, 0, this.abort!.signal).then(() => {
      if (token === this.generation) {
        clearTimeout(this.timer);
        this.transitioning = false;
        this.change({ busy: false, playing: true });
        this.tick(this.audio.currentTime * 1000);
        // Keep the target warm until the foreground owns a playing main clip.
        // A Basmala prefix must not release its still-needed main recording.
        if(this.handoffPending&&!this.state.basmala){
          this.handoffPending=false;
          void this.preload.prepare(this.reciter,this.keys.slice(this.keys.indexOf(this.target!)+1,this.keys.indexOf(this.target!)+3));
        }
      }
    }).catch(error => {
      if (token === this.generation) {
        debugDiagnostic('audio.play',error);
        this.failed();
      }
    });
  };

  private playing = () => {
    if (!this.current) return;
    this.change({ playing: true, error: false });
  };

  private paused = () => {
    if (!this.transitioning) this.change({ playing: false });
  };

  private failed = () => {
    if (!this.current && !this.state.busy) return;
    this.cancel();
    this.pauseAudio();
    this.current = null;
    this.prefixMain = null;
    this.publish(emptyAyahPosition());
    this.change({ playing: false, busy: false, error: true, basmala: false });
  };

  // Word-end timestamps never advance the playlist. Native end belongs to
  // the exact file being played, including the complete Basmala prefix.
  private ended = () => {
    if (this.transitioning || !this.current) return;
    this.transitioning = true;
    if (this.prefixMain) {
      const main = this.prefixMain;
      this.prefixMain = null;
      this.assign(main, false);
      return;
    }
    const index = this.keys.indexOf(this.target!);
    if (!this.single && index + 1 < this.keys.length) {
      void this.startVerse(this.keys[index + 1],false,true);
      return;
    }
    this.current = null;
    this.publish(emptyAyahPosition());
    this.change({ playing: false, busy: false });
  };

  tick(ms: number) {
    if (this.current && !this.transitioning)
      this.publish(this.state.basmala ? emptyAyahPosition() : ayahPosition(this.current, ms));
  }

  async toggle(key = this.current ? this.target! : this.keys[0], single?: boolean) {
    if (this.state.busy && this.target === key) return;
    if (single !== undefined) this.single = single;
    if (this.state.playing && this.target === key) {
      this.pauseAudio();
      return;
    }
    if (this.current && this.target === key && !this.audio.ended) {
      try { await this.audio.play(); } catch (error) { debugDiagnostic('audio.resume',error);this.failed(); }
    } else await this.start(key, single ?? false);
  }
}
