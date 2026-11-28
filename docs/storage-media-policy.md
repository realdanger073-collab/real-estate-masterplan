# Project media storage policy

The `project-media` bucket is public-read for approved website assets. Writes require an authenticated administrator.

The `20261128_project_media_restrictions.sql` migration applies these controls:
- Maximum object size: 8 MiB per image (application limit).
- Allowed MIME types: JPEG, PNG, and WebP.
- Property images uploaded from the admin dashboard must be stored below `properties/{property-uuid}/`.
- Public reads remain available for objects in the public bucket.

Example object key: `properties/00000000-0000-4000-8000-000000000000/overview.webp`.

Apply the migrations in Supabase SQL Editor before using property image uploads. The bucket is public-read; write, update, and delete operations require an authenticated admin. Existing objects are not moved automatically; review their paths before applying this policy if the bucket already contains production assets.
