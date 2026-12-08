# Lazzat — Restoran Buyurtma Platformasi (Frontend)

Ushbu loyiha **Lazzat** restorani uchun React 18, Vite, React Router va Tailwind CSS asosida yozilgan zamonaviy frontend ilovadir.

## O'rnatish va ishga tushirish

```bash
cd frontend
npm install
npm run dev
```

Ilova odatda `http://localhost:5173` manzilida ochiladi.

## Muhit o'zgaruvchilari (`.env`)

`frontend/.env` faylida backend manzili ko'rsatiladi:

- **Jonli Railway backend uchun:**
  ```env
  VITE_API_URL=https://restaurant-drf.up.railway.app
  ```
- **Mahalliy Django backend uchun:**
  ```env
  VITE_API_URL=http://127.0.0.1:8000
  ```

> Eslatma: brauzerdan backendga so'rov yuborishda Django serverida `CORS_ALLOWED_ORIGINS` sozlangan bo'lishi kerak (`http://localhost:5173` va deploy qilingan frontend domeni).

## Production build

```bash
npm run build
npm run preview
```

## Vercel yoki Netlify da bepul joylashtirish (deploy)

1. Loyihani GitHub repository ga yuklang.
2. Vercel yoki Netlify saytida **New Project** tugmasini bosing va repository ni tanlang.
3. **Root Directory** sifatida `frontend` ni ko'rsating.
4. Build buyrug'i: `npm run build`, chiqish papkasi: `dist`.
5. **Environment Variables** bo'limiga `VITE_API_URL=https://restaurant-drf.up.railway.app` qo'shing.
6. Deploy tugmasini bosing. SPA marshrutlari (`/login`, `/orders/1` va h.k.) to'g'ri ishlashi uchun `vercel.json` yoki Netlify `_redirects` qo'shishingiz mumkin.
