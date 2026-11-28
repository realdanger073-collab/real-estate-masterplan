# Image optimization policy

- Use Next.js image optimization for raster images rendered through `next/image` when the source and dimensions are known.
- Prefer AVIF/WebP source assets where visual quality is preserved; retain a suitable fallback where required.
- Set explicit width/height or a stable aspect ratio to prevent layout shift.
- Provide meaningful alt text for informative images and empty alt text for decorative images.
- Lazy-load below-the-fold imagery; prioritize only the verified hero image.
- Do not add invented project photography, maps, logos, or plot imagery. Obtain approved assets before replacing placeholders.
- Keep upload constraints aligned with Supabase Storage policy and validate file type and size server-side.
