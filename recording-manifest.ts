import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { RECITERS } from './src/types/index.ts';
export function buildRecordingManifest(
  root: string,
  options: { audioRoot?: string; audioBaseUrl?: string; chapterDataRoot?: string } = {},
) {
  const records: Record<
    string,
    {
      url: string;
      local?: string;
      originalLocal?: string;
      status: string;
      timingSha256: string;
      error?: string;
    }
  > = {};
  for (const reciter of RECITERS)
    for (let chapter = 1; chapter <= 114; chapter++) {
      const timingFile = resolve(
        options.chapterDataRoot ?? resolve(root, 'public/data'),
        `timings/${reciter.id}/${chapter}.json`,
      );
      if (!existsSync(timingFile)) continue;
      const timingSha256 = createHash('sha256')
        .update(readFileSync(timingFile))
        .digest('hex');
      let url = reciter.cdnBase + chapter + '.mp3',
        status = 'legacy-unverified',
        error: string | undefined;
      const sourceFile = resolve(
        options.chapterDataRoot ?? resolve(root, 'public/data'),
        `timing-sources/${reciter.id}/${chapter}.json`,
      );
      if (existsSync(sourceFile))
        try {
          const source = JSON.parse(readFileSync(sourceFile, 'utf8'));
          if (
            source.reciter !== reciter.id ||
            source.chapter !== chapter ||
            !/^https:\/\//.test(source.audioUrl)
          )
            throw Error('Invalid recording provenance');
          if (source.timingSha256 && source.timingSha256 !== timingSha256)
            throw Error(
              'Timing checksum differs from its recording provenance',
            );
          url = source.audioUrl;
          status = source.timingSha256 ? 'timing-bound' : 'source-recorded';
        } catch (reason) {
          error = String(reason);
          status = 'mismatch';
        }
      let local: string | undefined;
      const directory =
        reciter.localBase?.replace(/^\/audio\//, '').replace(/\/$/, '') ??
        reciter.slug;
      const localUrl =
        reciter.localBase || options.audioRoot
          ? options.audioBaseUrl
            ? options.audioBaseUrl.replace(/\/$/, '') +
              '/' +
              directory +
              '/' +
              chapter +
              '.mp3'
            : (reciter.localBase ?? '/audio/' + directory + '/') +
              chapter +
              '.mp3'
          : undefined;
      const localFile = options.audioRoot
        ? resolve(options.audioRoot, directory, chapter + '.mp3')
        : reciter.localBase
          ? resolve(root, 'public' + reciter.localBase + chapter + '.mp3')
          : undefined;
      if (!error && localUrl && localFile && existsSync(localFile)) {
        const sidecar = localFile + '.source.json';
        if (existsSync(sidecar))
          try {
            const info = JSON.parse(readFileSync(sidecar, 'utf8'));
            if (
              info.reciter !== reciter.id ||
              info.chapter !== chapter ||
              info.url !== url ||
              info.sha256 !==
                createHash('sha256')
                  .update(readFileSync(localFile))
                  .digest('hex')
            )
              throw Error('Local audio identity/checksum mismatch');
            local = localUrl;
            status = status === 'timing-bound' ? 'verified-local' : status;
          } catch (reason) {
            error = String(reason);
            status = 'mismatch';
          }
        else local = localUrl;
      }
      const originalLocal = local;
      if (!error && local && localFile) {
        const derivativeFile = localFile.replace(/\.mp3$/, '.flac');
        const derivativeSidecar = derivativeFile + '.source.json';
        if (existsSync(derivativeFile) && existsSync(derivativeSidecar)) {
          try {
            const info = JSON.parse(readFileSync(derivativeSidecar, 'utf8'));
            const derivativeBytes = readFileSync(derivativeFile);
            if (
              info.reciter !== reciter.id ||
              info.chapter !== chapter ||
              info.url !== url ||
              info.format !== 'indexed-flac' ||
              !derivativeBytes.subarray(0, 4).equals(Buffer.from('fLaC')) ||
              !Array.isArray(info.checks) ||
              info.checks.length < 2 ||
              info.checks.some(
                (check: { lagMs: number; correlation: number }) =>
                  !Number.isFinite(check.lagMs) ||
                  Math.abs(check.lagMs) > 10 ||
                  !Number.isFinite(check.correlation) ||
                  check.correlation < 0.9,
              ) ||
              info.sourceSha256 !==
                createHash('sha256')
                  .update(readFileSync(localFile))
                  .digest('hex') ||
              info.sha256 !==
                createHash('sha256').update(derivativeBytes).digest('hex')
            )
              throw Error(
                'Indexed audio derivative identity/checksum mismatch',
              );
            local = local.replace(/\.mp3$/, '.flac');
          } catch (reason) {
            error = String(reason);
            status = 'mismatch';
          }
        }
      }
      records[`${reciter.id}/${chapter}`] = {
        url,
        local,
        originalLocal,
        status,
        timingSha256,
        error,
      };
    }
  return records;
}
