"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type HeroImage = {
  src: string;
  candidates?: string;
  focus?: string;
  mobileFocus?: string;
};

export function HeroPhoto({ image, priority = false, sizes = "100vw", active }: { image: HeroImage; priority?: boolean; sizes?: string; active?: boolean }) {
  const focus = {
    "--photo-focus": image.focus ?? "50% 50%",
    "--photo-mobile-focus": image.mobileFocus ?? image.focus ?? "50% 50%",
  } as CSSProperties;
  return (
    <img src={image.src} srcSet={image.candidates} sizes={image.candidates ? sizes : undefined}
      alt="" className="awaed-hero-photo" style={focus} referrerPolicy="no-referrer" loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined} decoding={priority ? undefined : "async"} draggable={false} data-active={active} />
  );
}

export function PublicHero({ image, images, title, lead, children, controls, priority = true, cornerActions = false }: {
  image?: HeroImage; images?: readonly HeroImage[]; title: string; lead?: string;
  children?: ReactNode; controls?: ReactNode; priority?: boolean; cornerActions?: boolean;
}) {
  const photos = images?.length ? images : image ? [image] : [];
  const count = photos.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [visible, setVisible] = useState(true);
  const header = useRef<HTMLElement>(null);
  const gesture = useRef<{x:number;y:number;id:number} | null>(null);
  const touch = useRef<{x:number;y:number} | null>(null);
  const ar = /[\u0600-\u06ff]/.test(title);
  const active = count ? index % count : 0;
  const advance = (direction: number) => { if (count > 1) setIndex(current => (current + direction + count) % count); };

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    const visibility = () => setVisible(!document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {threshold:0.25});
    if (header.current) observer.observe(header.current);
    return () => { preference.removeEventListener("change", sync); document.removeEventListener("visibilitychange", visibility); observer.disconnect(); };
  }, []);
  useEffect(() => {
    if (count < 2 || paused || hovered || focused || reduced || !visible || !inView) return;
    const timer = window.setTimeout(() => setIndex(current => (current + 1) % count), 6500);
    return () => window.clearTimeout(timer);
  }, [active, count, paused, hovered, focused, reduced, visible, inView]);

  return (
    <header ref={header} className={`awaed-photo-hero${count > 1 ? " awaed-swipe-hero" : ""}${cornerActions ? " awaed-corner-actions" : ""}`}
      data-slide={active} data-slide-count={count}
      tabIndex={count > 1 ? 0 : undefined}
      aria-label={count > 1 ? (ar ? title + " — اسحب الصور أو استخدم الأسهم، واضغط المسافة لإيقاف العرض أو استئنافه" : title + " — swipe or use arrow keys; press Space to pause or resume") : undefined}
      onPointerEnter={event => { if(event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => { setHovered(false); gesture.current = null; }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}
      onTouchStart={event => {
        if (count < 2 || event.touches.length !== 1 || (event.target as HTMLElement).closest("a,button,input,video,select,textarea")) { touch.current = null; return; }
        const point=event.touches[0];
        touch.current={x:point.clientX,y:point.clientY};
      }}
      onTouchCancel={() => {touch.current=null;}}
      onTouchEnd={event => {
        const start=touch.current; touch.current=null;
        const point=event.changedTouches[0];
        if(!start || !point || event.touches.length) return;
        const dx=point.clientX-start.x,dy=point.clientY-start.y;
        if(Math.abs(dx)>35 && Math.abs(dx)>Math.abs(dy)*1.2) advance(dx<0?1:-1);
        else if(Math.abs(dx)<8 && Math.abs(dy)<8) setPaused(value=>!value);
      }}
      onPointerDown={event => {
        if (event.pointerType === "touch" || count < 2 || !event.isPrimary || event.button !== 0 || (event.target as HTMLElement).closest("a,button,input,video,select,textarea")) return;
        gesture.current = {x:event.clientX,y:event.clientY,id:event.pointerId};
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerCancel={() => {gesture.current = null;}}
      onPointerUp={event => {
        const start = gesture.current; gesture.current = null;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX-start.x, dy=event.clientY-start.y;
        if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.2) advance(dx<0?1:-1);
        else if(Math.abs(dx)<8 && Math.abs(dy)<8) setPaused(value=>!value);
      }}
      onKeyDown={event => {
        if(count<2 || event.target!==event.currentTarget) return;
        if(event.key==="ArrowLeft" || event.key==="ArrowRight"){event.preventDefault();advance(event.key==="ArrowLeft"?1:-1);}
        if(event.key===" "){event.preventDefault();setPaused(value=>!value);}
      }}>
      {photos.map((photo,i)=><HeroPhoto key={photo.src} image={photo} priority={priority && i===0} active={i===active}/>)}
      <div className="awaed-photo-hero__content">
        <h1 className="awaed-display">{title}</h1>
        {lead && <p className="awaed-photo-hero__lead">{lead}</p>}
        {!cornerActions && children && <div className="awaed-photo-hero__actions">{children}</div>}
      </div>
      {controls && <div className="awaed-photo-hero__footer">{controls}</div>}
      {cornerActions && children && <div className="awaed-photo-hero__actions awaed-photo-hero__actions--corner">{children}</div>}
      {count>1 && <button type="button" className="sr-only focus:not-sr-only focus:absolute focus:bottom-3 focus:end-3 focus:z-10 focus:rounded focus:bg-[#042A46] focus:px-4 focus:py-3" aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>{ar ? (paused?"استئناف الصور":"إيقاف الصور") : (paused?"Resume images":"Pause images")}</button>}
    </header>
  );
}
