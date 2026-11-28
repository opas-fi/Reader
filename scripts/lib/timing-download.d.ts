export interface TimingOptions {
  reciter: number;
  from: number;
  to: number;
  force: boolean;
  dryRun: boolean;
  strict: boolean;
  refreshWords: boolean;
  help?: boolean;
}
export interface JsonResponse {
  ok: boolean;
  status?: number;
  json: () => Promise<unknown>;
}
export interface DownloadDependencies {
  root: string;
  chapterDataRoot?: string;
  fetchImpl?: (url: string, options?: unknown) => Promise<JsonResponse>;
  pause?: (ms: number) => void | Promise<void>;
  log?: (text: string) => void;
}
export interface TimingIssue {
  verse: string;
  problem: string;
  segment?: unknown;
}
export interface TimingMap {
  [key: string]: { from: number; to: number; words: number[][] };
}
export const API: string;
export function parseTimingArgs(args: string[]): TimingOptions;
export function requestJson(
  url: string,
  options?: Omit<DownloadDependencies, 'root'> & { attempts?: number },
): Promise<unknown>;
export function atomicJson(file: string, data: unknown): void;
export function normalizeTiming(
  audio: unknown,
  chapter: number,
  words: Record<string, { pos: number; ar: string }[]>,
): { timings: TimingMap; issues: TimingIssue[] };
export function loadCanonicalWords(
  chapter: number,
  root: string,
  options?: Omit<DownloadDependencies, 'root'> & { refresh?: boolean },
): Promise<Record<string, { pos: number; ar: string }[]>>;
export function downloadTimingRange(
  options: TimingOptions,
  dependencies: DownloadDependencies,
): Promise<{
  downloaded: number[];
  skipped: number[];
  failed: { chapter: number; error: string }[];
  issues: (TimingIssue & { chapter: number })[];
}>;
