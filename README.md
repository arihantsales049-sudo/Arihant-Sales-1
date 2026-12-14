# ARIHANT SALES: checkout and order management

1. `npm i @supabase/supabase-js zustand react-router-dom`
2. `.env`: `VITE_SUPABASE_URL=...` and `VITE_SUPABASE_ANON_KEY=...`
3. Run `supabase/schema.sql` in the Supabase SQL editor.
4. Authentication > Providers > Phone: enable it and connect an SMS provider (Twilio, MessageBird, etc.). OTP will not send until this is done.
5. Make yourself admin (log in once with your number first):
   `insert into admin_users select id from auth.users where phone = '91XXXXXXXXXX';`
6. Email: `supabase functions deploy notify-order`, then
   `supabase secrets set RESEND_API_KEY=... MAIL_FROM="ARIHANT SALES <orders@yourdomain>" BUSINESS_EMAIL=arihantsales049@gmail.com`
7. Routes: `/login` Login, `/checkout` Checkout, `/orders` Orders, `/admin/orders` AdminOrders.
   Product cards call `useCart().add(product)` (default quantity is the MOQ).

## Part 2: catalogue, shell, products admin, PWA
- Run `supabase/schema_part2.sql` after `schema.sql` (adds the 7 categories and the `product-images` storage bucket).
- `npm i vite-plugin-pwa -D`. Add `public/icon-192.png`, `public/icon-512.png` and `public/hero.jpg` (your own photos and logo).
- `src/App.tsx` replaces the routes list above. New: `/` Home, `/products` Catalogue, `/admin/products`.
- No sample products are included. Add your real designs in `/admin/products`.
 
 
