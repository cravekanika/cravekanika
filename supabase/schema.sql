-- Run this file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cuisine text,
  rating numeric(2,1),
  delivery_time text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  description text,
  price numeric(10,2) not null check (price > 0),
  category text,
  image_url text,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  customer_name text not null,
  phone text not null,
  delivery_address text not null,
  payment_method text not null default 'cod' check (payment_method in ('cod')),
  status text not null default 'placed' check (status in ('placed','accepted','preparing','out_for_delivery','delivered','cancelled')),
  total_amount numeric(10,2) not null check (total_amount >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  item_name text not null,
  unit_price numeric(10,2) not null check (unit_price > 0),
  quantity integer not null check (quantity between 1 and 50)
);

alter table public.profiles enable row level security;
alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Public can read active restaurants" on public.restaurants;
create policy "Public can read active restaurants" on public.restaurants for select to anon, authenticated using (is_active = true);
drop policy if exists "Public can read available menu" on public.menu_items;
create policy "Public can read available menu" on public.menu_items for select to anon, authenticated using (is_available = true);
drop policy if exists "Users can read own orders" on public.orders;
create policy "Users can read own orders" on public.orders for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can read own order items" on public.order_items;
create policy "Users can read own order items" on public.order_items for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);

-- Small illustrative catalogue. Replace with real restaurants/menu and verified pricing.
insert into public.restaurants(name,cuisine,rating,delivery_time,image_url) values
('The Little Oven','Pizza · Italian',4.8,'25–35 min','https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=80'),
('Burger Social','Burgers · Fast Food',4.6,'20–30 min','https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=80'),
('Spice & Soul','Indian · Biryani',4.7,'30–40 min','https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=900&q=80')
on conflict do nothing;

insert into public.menu_items(restaurant_id,name,description,price,category)
select r.id,v.name,v.description,v.price,v.category
from public.restaurants r
cross join (values
 ('The Little Oven','Classic Margherita','Tomato, mozzarella and basil',249::numeric,'Pizza'),
 ('The Little Oven','Farmhouse Pizza','Garden vegetables and cheese',329::numeric,'Pizza'),
 ('Burger Social','Classic Cheese Burger','A hearty cheese burger',189::numeric,'Burgers'),
 ('Burger Social','Crispy Veg Burger','Crispy vegetable patty',149::numeric,'Burgers'),
 ('Spice & Soul','Chicken Biryani','Fragrant biryani with spices',239::numeric,'Indian'),
 ('Spice & Soul','Paneer Butter Masala','Paneer in a creamy tomato gravy',219::numeric,'Indian')
) as v(restaurant_name,name,description,price,category)
where r.name=v.restaurant_name
and not exists (select 1 from public.menu_items m where m.restaurant_id=r.id and m.name=v.name);
