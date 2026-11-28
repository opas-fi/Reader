import type { HTMLAttributes } from 'react';
import './ReaderLayout.css';
export function ReaderShell(props: HTMLAttributes<HTMLElement>) {
  return <main tabIndex={-1} {...props} id="main-content" />;
}
export function ReaderHeader(props: HTMLAttributes<HTMLElement>) {
  return <header {...props} />;
}
export function ReaderFooter(props: HTMLAttributes<HTMLElement>) {
  return <footer {...props} />;
}
