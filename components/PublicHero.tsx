"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type HeroImage = {
  src: string;
  candidates?: string;
  avifCandidates?: string;
  mobileAvifCandidates?: string;
  focus?: string;
  mobileFocus?: string;
};

export function HeroPhoto({ image, priority = false, sizes = "100vw", active, onLoad, onError, eager = false }: { image: HeroImage; priority?: boolean; sizes?: string; active?: boolean; onLoad?: () => void; onError?: () => void; eager?: boolean }) {
  const focus = {
    "--photo-focus": image.focus ?? "50% 50%",
    "--photo-mobile-focus": image.mobileFocus ?? image.focus ?? "50% 50%",
  } as CSSProperties;
  const photo = (
    <img src={image.src} srcSet={image.candidates} sizes={image.candidates ? sizes : undefined}
      alt="" className="awaed-hero-photo" style={focus} referrerPolicy="no-referrer" loading={priority || eager ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : eager ? undefined : "low"} decoding={priority ? undefined : "async"} draggable={false} data-active={active} onLoad={onLoad} onError={onError} />
  );
  return image.avifCandidates
    ? <picture className="contents">
        {image.mobileAvifCandidates && <source media="(max-width: 480px)" type="image/avif" srcSet={image.mobileAvifCandidates} sizes={sizes} />}
        <source type="image/avif" srcSet={image.avifCandidates} sizes={sizes} />{photo}
      </picture>
    : photo;
}

export function ViewportHeroPhoto({ image, sizes }: { image: HeroImage; sizes: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!frame.current || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setVisible(true);
    }, { rootMargin: "160px" });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={frame} className="absolute inset-0 bg-stone">
    {visible && <HeroPhoto image={image} sizes={sizes} />}
    <noscript><HeroPhoto image={image} sizes={sizes} /></noscript>
  </div>;
}

export function PublicHero({ image, images, title, lead, children, controls, priority = true, cornerActions = false }: {
  image?: HeroImage; images?: readonly HeroImage[]; title: string; lead?: string;
  children?: ReactNode; controls?: ReactNode; priority?: boolean; cornerActions?: boolean;
}) {
  const photos = images?.length ? images : image ? [image] : [];
  const count = photos.length;
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const [ready, setReady] = useState<string[]>([]);
  const [prefetch, setPrefetch] = useState<string | null>(null);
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
  const active = count ? shown % count : 0;
  const target = count ? index % count : 0;
  const activeSrc = photos[active]?.src;
  const targetSrc = photos[target]?.src;
  const nextSrc = count > 1 ? photos[(active + 1) % count]?.src : undefined;
  const canCycle = count > 1 && !paused && !hovered && !focused && !reduced && visible && inView;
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
    // A cached/server-rendered image may finish before React attaches onLoad.
    // Inspect the requested DOM image as well as future load events.
    if (!targetSrc) return;
    const image = Array.from(header.current?.querySelectorAll<HTMLImageElement>("img.awaed-hero-photo") ?? [])
      .find(element => element.getAttribute("src") === targetSrc);
    if (image?.complete && image.naturalWidth > 0) {
      setReady(current => current.includes(targetSrc) ? current : [...current, targetSrc]);
    }
  }, [targetSrc]);
  useEffect(() => {
    if (targetSrc && ready.includes(targetSrc)) setShown(target);
  }, [target, targetSrc, ready]);

  // The first image is the only server-rendered slide. Warm just the next slide
  // after the visible photo loads; do not fetch hidden photos on initial paint.
  useEffect(() => {
    if (!canCycle || target !== active || !activeSrc || !ready.includes(activeSrc) || !nextSrc || ready.includes(nextSrc)) return;
    const timer = window.setTimeout(() => setPrefetch(nextSrc), 3000);
    return () => window.clearTimeout(timer);
  }, [canCycle, target, active, activeSrc, nextSrc, ready]);
  useEffect(() => {
    if (!canCycle || target !== active) return;
    const timer = window.setTimeout(() => setIndex(current => (current + 1) % count), 6500);
    return () => window.clearTimeout(timer);
  }, [active, target, count, canCycle]);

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
      {photos.map((photo,i)=>i===0 || i===target || i===active || ready.includes(photo.src) || photo.src===prefetch
        ? <HeroPhoto key={photo.src} image={photo} priority={priority && i===0} eager={i===target || photo.src===prefetch}
            active={i===active} onLoad={()=>setReady(current=>current.includes(photo.src)?current:[...current,photo.src])}
            onError={()=>{if(i===target && target!==active)setIndex(active);if(photo.src===prefetch)setPrefetch(null);}} />
        : null)}
      {count>0 && <span className="lab-hero-concept">{ar?"تصوّر مستقبلي":"Future concept"}</span>}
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
