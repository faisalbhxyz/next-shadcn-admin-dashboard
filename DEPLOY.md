# Hostinger Deployment Guide

এই Next.js E-commerce Admin Dashboard Hostinger এ deploy করার ধাপগুলো।

## প্রয়োজনীয়তা

- **Hostinger Plan**: Business Web Hosting অথবা Cloud (Startup/Professional/Enterprise)
- Node.js Web App শুধুমাত্র এই প্ল্যানগুলোতে available

## ধাপ ১: GitHub এ Push করুন

```bash
git add .
git commit -m "Fix build and prepare for deployment"
git push origin main
```

## ধাপ ২: Hostinger hPanel এ Node.js App যোগ করুন

1. **hPanel** এ login করুন: https://hpanel.hostinger.com/
2. **Websites** → **Add Website** এ যান
3. **Node.js Apps** সিলেক্ট করুন
4. **Import Git Repository** চয়েজ করুন
5. GitHub authorize করুন এবং `moassfashion/moass-admin-dashboard` repo সিলেক্ট করুন

## ধাপ ৩: Build Settings কনফিগার করুন

Auto-detect করা settings confirm করুন অথবা এভাবে সেট করুন:

| Setting | Value |
|---------|-------|
| **Build Command** | `npm run build` |
| **Start Command** | `npm start` |
| **Node.js Version** | 20.x বা 22.x |

## ধাপ ৪: Environment Variables সেট করুন

hPanel এর Node.js app settings এ এই variables যোগ করুন:

```
DATABASE_URL=mysql://u410218618_moass_db:YOUR_PASSWORD@localhost:3306/u410218618_moass_db
AUTH_SECRET=your-secure-random-string-at-least-32-chars
```

**গুরুত্বপূর্ণ**: 
- `YOUR_PASSWORD` = Hostinger MySQL database password (hPanel → Databases থেকে দেখুন)
- MySQL host: Hostinger এ same server এ থাকলে সাধারণত `localhost` use করুন
- Remote MySQL লাগলে hPanel → **Remote MySQL** থেকে actual host নিন

## ধাপ ৫: Database Migrate করুন

Deploy হওয়ার পর প্রথমবার database setup করতে হবে। SSH দিয়ে connect করুন:

```bash
ssh -p 65002 u410218618@145.79.26.42
```

এরপর app directory এ গিয়ে:

```bash
cd ~/domains/YOUR_DOMAIN/nodejs  # অথবা Hostinger দেওয়া path
npx prisma migrate deploy
npx prisma db seed  # optional - initial data
```

## ধাপ ৬: Deploy করুন

hPanel এ **Deploy** বাটনে ক্লিক করুন। Build complete হলে site live হবে।

---

## Alternative: Manual SSH Deployment (VPS)

যদি Hostinger VPS ব্যবহার করেন:

```bash
# Local থেকে build এবং upload
npm run build
rsync -avz --exclude 'node_modules' --exclude '.git' -e "ssh -p 65002" \
  . u410218618@145.79.26.42:~/ecom-dash/

# SSH এ connect করে
ssh -p 65002 u410218618@145.79.26.42
cd ~/ecom-dash
npm install --production
npx prisma migrate deploy
npm start  # অথবা PM2 use করুন
```

---

## Troubleshooting

- **Build fails**: Build logs hPanel → Deployment Details এ দেখুন
- **Database connection error**: DATABASE_URL সঠিক কিনা check করুন, MySQL host `localhost` বা correct remote host
- **502 Bad Gateway**: App start হয়েছে কিনা check করুন, AUTH_SECRET set আছে কিনা
