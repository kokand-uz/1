# MEVA MIX — 3D fruit shop

Two independent sites sharing one Supabase project:
- `main-site/` — customer shop (Three.js hero, GLB product viewers, cart, Telegram orders)
- `admin-site/` — admin control center (login, stats, product CRUD, ADD 3D MODEL with live preview)
- `supabase/functions/order/` — server function that validates orders and sends them to Telegram (the bot token lives only here)

## 1. Create Supabase project
Create a project at supabase.com. In **Authentication → Providers → Email** turn OFF "Allow new users to sign up". In **Authentication → Users** create ONE admin user (email + password).

## 2. Run this SQL (SQL Editor)
```sql
create table products(
  id uuid primary key default gen_random_uuid(),
  name text not null, description text, price numeric not null,
  category text not null default 'Mevalar',
  image_url text, model_url text,
  status text not null default 'available' check (status in ('available','soldout','unavailable')),
  is_new boolean not null default false,
  created_at timestamptz default now());
create table orders(id uuid primary key default gen_random_uuid(), customer jsonb, items jsonb, total numeric, created_at timestamptz default now());
alter table products enable row level security; alter table orders enable row level security;
create policy "public read" on products for select using (true);
create policy "admin write" on products for all to authenticated using (true) with check (true);
create policy "admin read orders" on orders for select to authenticated using (true);
alter publication supabase_realtime add table products, orders;
insert into storage.buckets(id,name,public) values('media','media',true);
create policy "media read" on storage.objects for select using (bucket_id='media');
create policy "media admin write" on storage.objects for all to authenticated using (bucket_id='media') with check (bucket_id='media');
```
Customers cannot insert orders directly; only the edge function (service role) can.

## 3. Config
Put **Project URL** and **anon key** (Settings → API) into `main-site/config.js` and `admin-site/config.js`. The anon key is public by design; never put the service-role key or bot token in these folders.

## 4. Telegram orders
1. Message your bot (@MevaMIx_Bot) once, then get your chat id (e.g. via @userinfobot).
2. Install the Supabase CLI, then:
```
supabase link --project-ref YOUR_REF
supabase secrets set TELEGRAM_BOT_TOKEN=xxxx TELEGRAM_CHAT_ID=xxxx
supabase functions deploy order
```

## 5. Run
ES modules need a web server (not file://):
```
cd main-site && npx serve .
cd admin-site && npx serve .
```
Deploy each folder separately (Netlify, Vercel, Cloudflare Pages, etc.).

## Notes
- Upload **.glb** models (self-contained). A .gltf that references external .bin/texture files will not load from a single upload.
- Products without a 3D model show their image (or a fruit emoji) until a model is added from admin.
- Customers can never order Sold Out / Unavailable products: the button is disabled and the server rejects them too.
- Status changes, prices, images and models update on the shop live via Supabase Realtime.
