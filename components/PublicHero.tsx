import type { CSSProperties, ReactNode } from "react";

export type HeroImage = {
  src: string;
  candidates?: string;
  focus?: string;
  mobileFocus?: string;
};

export function HeroPhoto({ image, priority = false, sizes = "100vw" }: { image: HeroImage; priority?: boolean; sizes?: string }) {
  const focus = {
    "--photo-focus": image.focus ?? "50% 50%",
    "--photo-mobile-focus": image.mobileFocus ?? image.focus ?? "50% 50%",
  } as CSSProperties;
  return (
    <img src={image.src} srcSet={image.candidates} sizes={image.candidates ? sizes : undefined}
      alt="" className="awaed-hero-photo" style={focus} referrerPolicy="no-referrer" loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined} decoding={priority ? undefined : "async"} />
  );
}

export function PublicHero({ image, title, lead, caption, children, controls, priority = true }: {
  image?: HeroImage; title: string; lead?: string; caption?: string;
  children?: ReactNode; controls?: ReactNode; priority?: boolean;
}) {
  return (
    <>
    <header className="awaed-photo-hero">
      {image && <HeroPhoto image={image} priority={priority} />}
      <div className="awaed-photo-hero__content">
        <h1 className="awaed-display">{title}</h1>
        {lead && <p className="awaed-photo-hero__lead">{lead}</p>}
        {children && <div className="awaed-photo-hero__actions">{children}</div>}
      </div>
      {controls && <div className="awaed-photo-hero__footer">
        {controls}
      </div>}
    </header>
    {caption && <p data-testid="hero-concept-disclosure" className="awaed-shell py-2 text-xs text-ink-soft">{caption}</p>}
    </>
  );
}
