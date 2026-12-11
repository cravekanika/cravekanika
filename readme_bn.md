# CraveKanika — শুরু করার নির্দেশিকা

এটি HTML, CSS, JavaScript, Node.js/Express এবং Supabase-ভিত্তিক একটি food-ordering website starter project।

## ১) কী কী আছে
- Responsive home page, restaurant cards, food menu, search ও category filter
- Cart: add/remove, quantity update, subtotal
- Checkout form ও Cash on Delivery (COD) order submission
- Supabase email/password authentication
- Email OTP / magic-link verification flow (Supabase email provider অনুযায়ী)
- Express backend API
- Supabase SQL schema: profiles, restaurants, menu_items, orders, order_items
- Admin API-র জন্য server-side service-role key ব্যবহার করার জায়গা

> গুরুত্বপূর্ণ: এটি একটি পূর্ণাঙ্গ starter implementation, কিন্তু আপনার Supabase project-এর URL/key, SQL migration এবং Auth provider সেট না করলে live authentication/database চলবে না। Payment gateway বা SMS OTP provider-এর credentials-ও এখানে নেই; তাই বাস্তব online payment/SMS OTP সক্রিয় করা হয়নি।

## ২) Android Acode বা কম্পিউটারে চালানো
Node.js চালানো যায় এমন environment লাগবে। শুধু Acode HTML preview দিয়ে Express backend চালানো যাবে না। Android-এ Termux/Node.js বা কম্পিউটার ব্যবহার করুন।

```bash
npm install
cp .env.example .env
```

`.env` ফাইলে Supabase project URL, publishable/anon key এবং service-role key বসান। Service-role key কখনো `public/js` বা HTML-এ দেবেন না।

তারপর Supabase SQL Editor-এ `supabase/schema.sql`-এর সম্পূর্ণ SQL চালান।

```bash
npm run dev
```

Browser-এ খুলুন: `http://localhost:3000`

## ৩) Supabase Auth সেটআপ
1. Supabase Dashboard → Authentication → Providers → Email চালু রাখুন।
2. Email OTP/confirmation-এর জন্য Email provider ও email templates configure করুন।
3. Authentication → URL Configuration-এ Site URL হিসেবে আপনার deployed website URL দিন।
4. Local test-এর জন্য `http://localhost:3000` allow-list-এ যোগ করুন।
5. Phone OTP চাইলে Phone provider, SMS provider এবং credentials আলাদাভাবে configure করতে হবে। এই starter-এ email password/OTP flow আছে; SMS OTP provider সেট না থাকায় ফোন OTP দাবি করা হচ্ছে না।

## ৪) API endpoints
- `GET /api/health`
- `GET /api/restaurants`
- `GET /api/restaurants/:id/menu`
- `POST /api/orders` — Bearer access token required
- `GET /api/orders/my` — Bearer access token required

## ৫) Production security checklist
- `.env` কখনো GitHub-এ commit করবেন না।
- Supabase service-role key frontend-এ দেবেন না।
- Supabase SQL schema-তে RLS enabled; public catalog read-only।
- Order API authenticated user-এর token যাচাই করে।
- Production-এ HTTPS, rate limiting, email/SMS provider, order notifications, delivery workflow ও payment gateway integration যোগ করুন।
- Sample restaurant/menu data-গুলো demo data; বাস্তব restaurant details, prices ও availability নিজে update করুন.

## ৬) Folder structure
```text
CraveKanika/
├── index.html
├── login.html
├── css/style.css
├── js/
│   ├── config.js
│   ├── api.js
│   ├── app.js
│   ├── cart.js
│   └── auth.js
├── backend/
│   ├── server.js
│   ├── supabase.js
│   └── routes/
│       ├── catalog.js
│       └── orders.js
├── supabase/schema.sql
├── .env.example
└── package.json
```
