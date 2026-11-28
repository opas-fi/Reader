type IconName =
  | 'home'
  | 'audio'
  | 'translation'
  | 'view'
  | 'reflection'
  | 'settings'
  | 'sun'
  | 'moon';
const paths: Record<IconName, string> = {
  home: 'M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9',
  audio: 'M9 18V5l12-2v13 M9 18c0 2-6 3-6 0s6-3 6 0 M21 16c0 2-6 3-6 0s6-3 6 0',
  translation:
    'M3 4h12M9 2v2M5 7c1 4 4 7 8 9M13 4c-1 6-4 10-10 12M14 21l4-10 4 10M16 17h4',
  view: 'M4 7h16M4 17h16M8 4v6M16 14v6',
  reflection: 'M21 11a9 9 0 0 1-9 9H4l-2 2V11a9 9 0 0 1 19 0ZM7 10h10M7 14h6',
  settings:
    'M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  sun: 'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  moon: 'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10',
};
export default function ReaderIcon({ name }: { name: IconName }) {
  return (
    <svg
      className="reader-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
