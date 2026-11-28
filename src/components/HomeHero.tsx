import {Link} from 'react-router-dom';
import {useRef,useState} from 'react';
import type {ReactNode,KeyboardEvent} from 'react';
import {useTranslation} from 'react-i18next';
import {appDescription} from '../utils/appDescription';
import ReaderIcon from './ReaderIcon';
/** Manual feature carousel. Entry links stay outside the moving panels; no timers or media. */
export default function HomeHero({children,readerHref}:{children:ReactNode;readerHref:string}){
 const {t,i18n}=useTranslation(),description=appDescription(i18n.language);
 const [active,setActive]=useState(0),touch=useRef<{x:number;y:number}|null>(null);
 const total=description.slides.length;
 const swipeClick=useRef(false);
 const move=(delta:number)=>setActive(value=>(value+delta+total)%total);
 function keys(event:KeyboardEvent<HTMLDivElement>){
  let next:number;
  switch(event.key){case 'ArrowRight':next=(active+1)%total;break;case 'ArrowLeft':next=(active+total-1)%total;break;case 'Home':next=0;break;case 'End':next=total-1;break;default:return;}
  event.preventDefault();setActive(next);event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next].focus();
 }
 return <header className="home-hero home-hero-sliding" data-feature={active} data-feature-id={description.slides[active].id}>
  <div className="home-opening">
   <h1 className="home-title">{t('home.heading')}</h1>
   <p className="home-subtitle">{description.summary}</p>
   <section className="home-showcase" role="region" aria-roledescription={t('home.hero_role')} aria-label={t('home.hero_label')}>
    <div className="home-hero-window" onPointerDown={()=>{swipeClick.current=false;}} onClickCapture={event=>{if(swipeClick.current&&event.detail>0)event.preventDefault();swipeClick.current=false;}} onTouchStart={event=>{swipeClick.current=false;const point=event.touches[0];touch.current=point?{x:point.clientX,y:point.clientY}:null;}} onTouchCancel={()=>{touch.current=null;}} onTouchEnd={event=>{const start=touch.current,end=event.changedTouches[0];touch.current=null;if(start===null||end===undefined)return;const dx=start.x-end.clientX,dy=start.y-end.clientY;if(Math.abs(dx)<40||Math.abs(dx)<=Math.abs(dy))return;swipeClick.current=true;move(dx>0?1:-1);}}>
     <div className="home-hero-track" style={{transform:`translateX(-${active*100}%)`}}>
      {description.slides.map((slide,index)=><div className="home-feature" role="tabpanel" id={`home-slide-${slide.id}`} aria-labelledby={`home-tab-${slide.id}`} aria-hidden={active!==index} inert={active!==index} key={slide.id}>
       <Link className="home-feature-heading" to={readerHref} tabIndex={active===index?0:-1} aria-label={t('home.hero_open_feature',{feature:slide.title})}><ReaderIcon name={slide.id==='browse'?'view':slide.id==='listen'?'audio':'reflection'}/><h2>{slide.title}</h2></Link>
       <ul className="home-description"><li>{slide.body}</li></ul>
      </div>)}
     </div>
    </div>
    <div className="home-hero-controls">
     <button type="button" className="home-slide-arrow" aria-label={t('home.hero_previous')} onClick={()=>move(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button>
     <div className="home-hero-tabs" role="tablist" aria-label={t('home.hero_tabs')} onKeyDown={keys}>{description.slides.map((slide,index)=><button type="button" role="tab" id={`home-tab-${slide.id}`} aria-controls={`home-slide-${slide.id}`} aria-selected={active===index} tabIndex={active===index?0:-1} aria-label={t('home.hero_slide',{number:index+1,total,title:slide.title})} onClick={()=>setActive(index)} key={slide.id}><span aria-hidden="true"/></button>)}</div>
     <button type="button" className="home-slide-arrow" aria-label={t('home.hero_next')} onClick={()=>move(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg></button>
     <span className="home-hero-counter" aria-hidden="true">{active+1} / {total}</span>
    </div>
   </section>
   {children}
  </div>
  <Link className="home-hero-art" to={readerHref} aria-label={t('home.hero_open_reader')}><svg aria-hidden="true" viewBox="0 0 360 280" fill="none">
   <circle cx="180" cy="140" r="122" className="home-art-halo"/><circle cx="180" cy="140" r="96" className="home-art-ring"/>
   <g className="home-art-book"><path d="M180 78c-27-18-64-21-100-10v137c36-11 73-8 100 10 27-18 64-21 100-10V68c-36-11-73-8-100 10Z" className="home-art-paper"/><path d="M180 80v133M99 94c22-4 44-1 61 8m-61 20c22-4 44-1 61 8m-61 20c22-4 44-1 61 8m41-56c17-9 39-12 61-8m-61 36c17-9 39-12 61-8m-61 36c17-9 39-12 61-8" className="home-art-ink"/><rect x="203" y="43" width="75" height="36" rx="8" className="home-art-accent"/><path d="m219 61 8 8 15-18" className="home-art-white"/></g>
   <g className="home-art-audio"><rect x="64" y="68" width="232" height="150" rx="16" className="home-art-paper"/><path d="M90 143h10m10-18v36m20-54v72m20-88v104m20-68v32m20-58v84m20-100v116m20-84v52m20-40v28m20-18v10" className="home-art-wave"/><rect x="120" y="231" width="120" height="8" rx="4" className="home-art-muted"/><rect x="120" y="231" width="64" height="8" rx="4" className="home-art-accent"/></g>
   <g className="home-art-reflect"><rect x="79" y="63" width="202" height="154" rx="14" className="home-art-paper"/><path d="M105 94h93m-93 25h147m-147 25h147m-147 25h101" className="home-art-ink"/><path d="M206 184h74a18 18 0 0 1 18 18v26a18 18 0 0 1-18 18h-52l-22 14v-14a18 18 0 0 1-18-18v-26a18 18 0 0 1 18-18Z" className="home-art-accent"/><path d="M211 208h64m-64 17h43" className="home-art-white"/></g>
  </svg><p className="home-hero-brand" lang={i18n.language}>{t('app.reader_name')}</p></Link>
 </header>;
}
