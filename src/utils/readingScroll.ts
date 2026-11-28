/** Prefer the active word; a combined selector would return its ancestor verse first. */
export function activeReadingElement(root: ParentNode): HTMLElement | null {
  return (
    root.querySelector<HTMLElement>('.word-active') ??
    root.querySelector<HTMLElement>('.page-verse-active, .verse-active')
  );
}
export function readingScrollDelta(
  rect: Pick<DOMRect, 'top' | 'bottom'>,
  top: number,
  bottom: number,
) {
  const margin = 16;
  if (rect.bottom - rect.top > bottom - top - margin * 2) {
    // A tall verse already spanning the viewport cannot fit both edges.
    // Align only when it is wholly outside; never alternate between its edges.
    if (rect.bottom < top + margin || rect.top > bottom - margin)
      return rect.top - top - margin;
    return 0;
  }
  if (rect.top < top + margin) return rect.top - top - margin;
  if (rect.bottom > bottom - margin) return rect.bottom - bottom + margin;
  return 0;
}

/** Chapter uses an inner viewport on phones/tablets and document scrolling on desktop. */
function chapterScroller(){
 const content=document.querySelector<HTMLElement>('.chapter-content');
 return window.innerWidth<=1024&&content&&content.clientHeight>0?content:null;
}
export function scrollChapterBy(delta:number){
 const content=chapterScroller();
 if(content)content.scrollTop+=delta;
 else window.scrollBy({top:delta,behavior:'auto'});
}
export function scrollChapterToTop(){
 const content=chapterScroller();
 if(content)content.scrollTop=0;
 else window.scrollTo({top:0,behavior:'smooth'});
}
