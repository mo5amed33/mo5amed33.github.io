# SwapMNU real frontend (trial)

Static app in this folder: `index.html` + `style.css` + `app.js` (v32
design/CSS/body preserved verbatim, real Supabase data layer; split into three
files so each stays under the Vercel connector's per-file deploy limit),
`img/` (university + 9 faculty crests extracted from the v32 file),
`manifest.webmanifest`, `icon.svg`, `sw.js`, `vercel.json` (security headers
incl. CSP `frame-ancestors 'none'`). CSP is `script-src 'self' 'unsafe-inline'`
/ `style-src 'self' 'unsafe-inline'`: `'self'` covers `app.js`/`style.css`,
while `'unsafe-inline'` is still required by the inline `onclick` handlers in
JS-rendered HTML and by inline `style="…"` attributes.

Data: Supabase REST with the publishable key + the student's JWT (RLS faculty
isolation), Edge Functions `verify-code` / `complete-signup` / `login` /
`assistant`, private `listing-images` bucket via signed URLs. No seeded
listings and no fake accounts.

**Prerequisite:** backend migration
`backend/supabase/migrations/0004_publish_rpc.sql` must be applied before this
frontend is deployed — publishing calls its `publish_listing` RPC and the
storage policies it installs. See `backend/BROWSER-RUNBOOK.md` for the order.

## Publishing a new listing (migration 0004)

`listings` has a deferred constraint trigger (`listings_require_image`)
requiring at least one `listing_images` row in the same transaction as the
listing insert, so creation goes through the `publish_listing` RPC from
migration 0004 — direct REST insert on `listings` was removed there, and the
RPC is the only creation path. Seller, faculty, and department are taken
server-side from auth + profile; the client never sends them.

Client flow in `publishListing()`:

1. Generate the listing UUID client-side (`crypto.randomUUID()`).
2. Upload each compressed photo (JPEG, max 5) to
   `<seller_id>/<listing_id>/<uuid>.jpg` in the private `listing-images`
   bucket. The 0004 write policy allows uploads under the seller's own uid
   folder before the listing exists; the read policy keys faculty access off
   segment 2 (the listing id).
3. Call the RPC with the exact 0004 signature:

```sql
public.publish_listing(
  p_listing_id  uuid,
  p_title       text,
  p_description text,
  p_category    text,
  p_type        text,
  p_price_egp   integer,   -- null unless type = 'sale'
  p_swap_for    text,      -- null unless type = 'swap'
  p_condition   text,
  p_image_paths text[]     -- 1 to 5 paths from step 2, in display order
) returns uuid
```

   The RPC verifies every path is this seller's upload for this listing id
   and that the storage object really exists, then inserts the listing and
   its image rows (sort_order = array order) in one transaction.
4. On any failure (upload or RPC HTTP error) the client deletes every
   planned storage path, so no orphan photos are left behind, and shows an
   Arabic error mapped from the server message (10-active-listing cap,
   photo problems, expired session, network, …). A retry generates a fresh
   listing UUID. If the RPC response is lost to a network error, the client
   first checks whether the listing actually committed; if it did, the
   publish is treated as successful and its photos are kept.

## Editing photos

Existing listings keep their stored paths. A newly added photo in edit mode
uploads to the same 0004 convention, `<seller_id>/<listing_id>/<uuid>.jpg`;
removed photos are deleted from storage by their stored path after the image
rows are rewritten in final order. If saving fails, newly uploaded files are
deleted and their temp paths cleared so a retry re-uploads them instead of
pointing at deleted objects.
