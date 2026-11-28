# Project media storage policy

The `project-media` bucket is public-read for approved website assets. Writes require an authenticated administrator.

The `20261128_project_media_restrictions.sql` migration applies these controls:
- Maximum object size: 10 MiB.
- Allowed MIME types: JPEG, PNG, WebP, and AVIF.
- New or changed admin objects must be stored below the `waleed-masterplan/` first-level folder.
- Public reads remain available for objects in the public bucket.

Example object key: `waleed-masterplan/gallery/overview.webp`.

Apply the migration in Supabase SQL Editor before uploading through a future admin media interface. Existing objects are not moved automatically; review their paths before applying this policy if the bucket already contains production assets.
