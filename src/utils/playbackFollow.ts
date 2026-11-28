import registry from '../data/metadata/deferred-playback-issues.json';
/** Temporary passage-scoped containment; remove only after its timing issue is accepted. */
export function playbackFollowAllowed(reciter: number, verse: string | null) {
  return !registry.issues.some(
    (issue) =>
      issue.reciter === reciter &&
      issue.verse === verse &&
      issue.suppressAutoFollow,
  );
}
