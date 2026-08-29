-- roles
create type public.app_role as enum ('admin','editor','user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);
create policy "admins manage roles" on public.user_roles for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- shared updated_at
create or replace function public.update_updated_at_column()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

-- site settings (single row keyed by id='main')
create table public.site_settings (
  id text primary key default 'main',
  site_name text not null default 'Safe Service',
  logo_url text,
  logo_text text default 'Safe Service',
  favicon_url text,
  announcement_text text default 'Welcome to Safe Service',
  announcement_enabled boolean not null default true,
  announcement_link text,
  contact_whatsapp text,
  contact_telegram text,
  contact_email text,
  contact_phone text,
  contact_address text,
  facebook_url text,
  youtube_url text,
  footer_about text,
  copyright_text text default '© Safe Service. All rights reserved.',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon;
grant select, insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "public read settings" on public.site_settings for select to anon, authenticated using (true);
create policy "admins write settings" on public.site_settings for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger site_settings_updated before update on public.site_settings for each row execute function public.update_updated_at_column();

-- categories
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  parent_id uuid references public.categories(id) on delete cascade,
  description text,
  icon text,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  show_in_menu boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.categories to anon;
grant select, insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "public read active categories" on public.categories for select to anon, authenticated using (is_active);
create policy "admins manage categories" on public.categories for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger categories_updated before update on public.categories for each row execute function public.update_updated_at_column();

-- banners
create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text,
  subtitle text,
  image_url text,
  mobile_image_url text,
  primary_button_label text,
  primary_button_url text,
  secondary_button_label text,
  secondary_button_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.banners to anon;
grant select, insert, update, delete on public.banners to authenticated;
grant all on public.banners to service_role;
alter table public.banners enable row level security;
create policy "public read active banners" on public.banners for select to anon, authenticated using (is_active);
create policy "admins manage banners" on public.banners for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger banners_updated before update on public.banners for each row execute function public.update_updated_at_column();

-- products / services
create table public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  short_description text,
  description text,
  additional_info text,
  price numeric(12,2),
  old_price numeric(12,2),
  currency text not null default 'BDT',
  price_note text,
  images jsonb not null default '[]'::jsonb,
  badge text,
  delivery_time text,
  contact_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "public read active products" on public.products for select to anon, authenticated using (is_active);
create policy "admins manage products" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger products_updated before update on public.products for each row execute function public.update_updated_at_column();
create index products_category_idx on public.products(category_id);

-- static pages
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  content text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.pages to anon;
grant select, insert, update, delete on public.pages to authenticated;
grant all on public.pages to service_role;
alter table public.pages enable row level security;
create policy "public read active pages" on public.pages for select to anon, authenticated using (is_active);
create policy "admins manage pages" on public.pages for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger pages_updated before update on public.pages for each row execute function public.update_updated_at_column();

-- seed
insert into public.site_settings (id, site_name, logo_text, announcement_text, contact_whatsapp, contact_email, footer_about, copyright_text)
values ('main','Safe Service','Safe Service','সব ডিজিটাল সার্ভিস এক জায়গায় — অর্ডার করতে সরাসরি মেসেজ করুন','+8801700000000','support@safeservice.com','Safe Service থেকে নিন নির্ভরযোগ্য ডিজিটাল সাবস্ক্রিপশন, সফটওয়্যার ও ডিজাইন সার্ভিস। অর্ডার করতে সরাসরি যোগাযোগ করুন।','© 2026 Safe Service. Powered by Safe Service.');

insert into public.categories (name, slug, sort_order) values
 ('Subscriptions','subscriptions',1),
 ('Software Keys','software-keys',2),
 ('Design Services','design-services',3),
 ('Marketing','marketing',4);

insert into public.categories (name, slug, parent_id, sort_order)
select 'Streaming','streaming', id, 1 from public.categories where slug='subscriptions';
insert into public.categories (name, slug, parent_id, sort_order)
select 'AI Tools','ai-tools', id, 2 from public.categories where slug='subscriptions';
insert into public.categories (name, slug, parent_id, sort_order)
select 'Logo Design','logo-design', id, 1 from public.categories where slug='design-services';

insert into public.banners (title, subtitle, primary_button_label, primary_button_url, secondary_button_label, secondary_button_url, sort_order)
values ('বিশ্বস্ত ডিজিটাল সার্ভিস, এক জায়গায়','সাবস্ক্রিপশন, সফটওয়্যার কী ও ডিজাইন সার্ভিস — সরাসরি যোগাযোগ করে অর্ডার করুন।','সার্ভিস দেখুন','/services','যোগাযোগ করুন','/contact',1),
('AI Tools এখন সাশ্রয়ী দামে','ChatGPT, Midjourney সহ জনপ্রিয় টুলের অফিসিয়াল অ্যাক্সেস।','এখনই দেখুন','/category/ai-tools','WhatsApp','/contact',2);

insert into public.products (title, slug, category_id, short_description, description, additional_info, price, currency, delivery_time, is_featured, sort_order)
select 'Netflix Premium 1 Month','netflix-premium-1-month', c.id,'৪কে কোয়ালিটি, প্রাইভেট প্রোফাইল সহ ১ মাসের সাবস্ক্রিপশন।','অফিসিয়াল Netflix Premium প্ল্যান। ৪কে UHD স্ট্রিমিং, প্রাইভেট প্রোফাইল, যেকোনো ডিভাইসে চলবে। অর্ডারের পর ৫-১০ মিনিটের মধ্যে ডেলিভারি।','ওয়ারেন্টি: ৩০ দিন | পেমেন্ট: bKash, Nagad, Rocket', 450,'BDT','৫-১০ মিনিট', true, 1
from public.categories c where c.slug='streaming';

insert into public.products (title, slug, category_id, short_description, description, additional_info, price, currency, delivery_time, is_featured, sort_order)
select 'ChatGPT Plus 1 Month','chatgpt-plus-1-month', c.id,'GPT-5 অ্যাক্সেস সহ অফিসিয়াল ChatGPT Plus।','আপনার নিজের মেইলে ChatGPT Plus আপগ্রেড। দ্রুত রেসপন্স, অ্যাডভান্সড মডেল ও ফাইল আপলোড সুবিধা।','ওয়ারেন্টি: ৩০ দিন | নিজের অ্যাকাউন্টেই আপগ্রেড', 2200,'BDT','১০-৩০ মিনিট', true, 2
from public.categories c where c.slug='ai-tools';

insert into public.products (title, slug, category_id, short_description, description, additional_info, price, currency, delivery_time, is_featured, sort_order)
select 'Professional Logo Design','professional-logo-design', c.id,'ব্র্যান্ডের জন্য ইউনিক লোগো, আনলিমিটেড রিভিশন।','আপনার ব্যবসার জন্য কাস্টম লোগো ডিজাইন। ৩টি কনসেপ্ট, আনলিমিটেড রিভিশন এবং সোর্স ফাইল সহ ডেলিভারি।','ফাইল: AI, PSD, PNG, SVG | ডেলিভারি: ২-৩ দিন', 1500,'BDT','২-৩ দিন', true, 3
from public.categories c where c.slug='logo-design';

insert into public.products (title, slug, category_id, short_description, description, additional_info, price, currency, delivery_time, sort_order)
select 'Windows 11 Pro Key','windows-11-pro-key', c.id,'লাইফটাইম অ্যাক্টিভেশন, অফিসিয়াল রিটেইল কী।','জেনুইন Windows 11 Pro রিটেইল কী। এক পিসিতে লাইফটাইম অ্যাক্টিভেশন, অনলাইন আপডেট সাপোর্ট।','ওয়ারেন্টি: লাইফটাইম রিপ্লেসমেন্ট', 900,'BDT','৫ মিনিট', 4
from public.categories c where c.slug='software-keys';

insert into public.pages (slug, title, content, sort_order) values
 ('about','About Us','Safe Service একটি বিশ্বস্ত ডিজিটাল সার্ভিস প্ল্যাটফর্ম। আমরা ২০২১ সাল থেকে সাবস্ক্রিপশন, সফটওয়্যার কী এবং ডিজাইন সার্ভিস দিয়ে আসছি।',1),
 ('privacy-policy','Privacy Policy','আমরা আপনার ব্যক্তিগত তথ্য সংগ্রহ করি শুধুমাত্র অর্ডার প্রসেস করার জন্য এবং তা কখনও তৃতীয় পক্ষের সাথে শেয়ার করি না।',2),
 ('terms-of-service','Terms of Service','সার্ভিস ব্যবহারের পূর্বে আমাদের শর্তাবলী পড়ে নিন। অর্ডার নিশ্চিত হওয়ার পর তা বাতিলযোগ্য নয়।',3),
 ('disclaimer','Disclaimer','আমরা কোনো ব্র্যান্ডের অফিসিয়াল প্রতিনিধি নই। সকল ট্রেডমার্ক তাদের নিজ নিজ মালিকের সম্পত্তি।',4),
 ('faq','FAQ','প্রশ্ন: কীভাবে অর্ডার করব? উত্তর: প্রোডাক্ট পেজ থেকে সরাসরি WhatsApp বা Telegram এ যোগাযোগ করুন।',5),
 ('refund-policy','Refund & Return Policy','সার্ভিস ডেলিভারির পর সমস্যা হলে ৭ দিনের মধ্যে জানালে রিপ্লেসমেন্ট বা রিফান্ড দেওয়া হবে।',6);