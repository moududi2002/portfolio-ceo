# Anichur Rahman: একাডেমিক পোর্টফোলিও

Turborepo মনোরিপো। সব তথ্য MongoDB-তে থাকে এবং `/admin` প্যানেল থেকে বদলানো যায়।

| ফোল্ডার | কী আছে | পোর্ট |
| --- | --- | --- |
| `apps/web` | Next.js, React, Tailwind CSS v4, Motion: ওয়েবসাইট ও এডমিন প্যানেল | 3029 |
| `apps/api` | NestJS API: লগইন, কনটেন্ট, আপলোড, মেসেজ | 4029 |
| `packages/content` | ফিল্ডের বর্ণনা, যাচাইয়ের নিয়ম ও শুরুর তথ্য (CV থেকে) | |
| `deploy` | PM2 ও Nginx কনফিগ | |
| `old site` | আগের স্ট্যাটিক সাইট | |

## লাগবে

Node.js 22.12 বা নতুন, pnpm 10 (`npm i -g pnpm@10`), MongoDB 7 বা নতুন।

## নিজের কম্পিউটারে চালানো

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

`apps/api/.env`-এ:

- `SITE_URL=http://localhost:3029` (https দিলে লোকাল লগইন কাজ করবে না)
- `SESSION_SECRET` ও `REVALIDATE_SECRET`: দুইটা আলাদা মান, `openssl rand -hex 32`
- `ADMIN_EMAIL` ও `ADMIN_PASSWORD` (অন্তত ১০ অক্ষর)

`apps/web/.env`-এ `SITE_URL=http://localhost:3029` এবং একই `REVALIDATE_SECRET`।

```bash
pnpm dev
```

ওয়েবসাইট: http://localhost:3029, এডমিন: http://localhost:3029/admin

ডাটাবেস খালি থাকলে API প্রথমবার চালু হওয়ার সময় CV-র সব তথ্য ও এডমিন একাউন্ট নিজেই তৈরি করে।

## VPS-এ ডিপ্লয়

```bash
cd /var/www && git clone https://github.com/moududi2002/portfolio-ceo.git && cd portfolio-ceo
pnpm install --frozen-lockfile
cp apps/api/.env.example apps/api/.env    # মান বসান; SITE_URL=https://... থাকবে
cp apps/web/.env.example apps/web/.env
chmod 600 apps/api/.env apps/web/.env
pnpm build
pm2 start deploy/ecosystem.config.cjs && pm2 save

sudo cp deploy/nginx.conf /etc/nginx/sites-available/arahman.researchustad.org
sudo ln -s /etc/nginx/sites-available/arahman.researchustad.org /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d arahman.researchustad.org
```

এই ডোমেইনের পুরোনো Nginx ফাইল থাকলে আগে সেটার ব্যাকআপ নিন, তারপর বদলান।
দুইটা অ্যাপই শুধু `127.0.0.1`-এ শোনে, তাই বাইরে থেকে Nginx দিয়েই ঢুকতে হয়।

### আপডেট

```bash
git pull && pnpm install --frozen-lockfile && pnpm build && pm2 restart anichur-portfolio-api anichur-portfolio-web
```

### ব্যাকআপ

দুইটা জিনিস রাখতে হবে: ডাটাবেস ও আপলোড করা ফাইল।

```bash
mongodump --uri "mongodb://127.0.0.1:27017/anichur_portfolio" --out ~/backup/$(date +%F)
cp -r apps/api/uploads ~/backup/$(date +%F)/uploads
```

## দরকারি কমান্ড

```bash
pnpm --filter @portfolio/api reset-password   # পাসওয়ার্ড ভুলে গেলে, সার্ভার থেকে
pnpm seed                                     # সব কনটেন্ট শুরুর অবস্থায় ফেরানো (আগে নিশ্চিত করতে বলে)
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/portfolio_test pnpm test
```

## নতুন ফিল্ড যোগ করা

`packages/content/src/collections.ts`-এ ফিল্ডটা এবং `types.ts`-এ তার টাইপ লিখুন। যাচাই ও এডমিন ফর্ম নিজে থেকেই তৈরি হয়। ওয়েবসাইটে দেখাতে `apps/web/components/site/sections.tsx`-এ বসান।
