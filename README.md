# 🍼 Kasha Bormi? — Baby Food Qidirish Platformasi

## 🛠 Tech Stack
- **Frontend**: React 18 + Vite + JSX + Tailwind CSS 3
- **Backend**: Firebase (Firestore + Auth + Storage)
- **Routing**: React Router v6
- **i18n**: 3 tilda (O'zbek, Rus, Ingliz)

## 🚀 Ishga tushirish

### 1. npm install
```bash
npm install
```

### 2. Firebase loyiha yaratish
1. [console.firebase.google.com](https://console.firebase.google.com)
2. **Yangi loyiha** yarating
3. **Authentication** → Sign-in methods:
   - Email/Password ✅
   - Google ✅
4. **Firestore Database** → Create → Production mode
5. **Storage** → Get started
6. **Project Settings** → Web app → Config nusxalash

### 3. .env.local yarating
```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=loyiha.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=loyiha-id
VITE_FIREBASE_STORAGE_BUCKET=loyiha.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123:web:abc
```

### 4. Firestore Rules
Firebase Console → Firestore → Rules → `firestore.rules` mazmunini joylashtiring

### 5. Storage Rules
Firebase Console → Storage → Rules → `storage.rules` mazmunini joylashtiring

### 6. Development
```bash
npm run dev
# → http://localhost:5173
```

## 👤 Birinchi Admin
1. Saytga ro'yxatdan o'ting
2. Firebase Console → Firestore → **users** kolleksiyasi
3. O'z hujjatingizni toping → `role` ni `"admin"` ga o'zgartiring
4. Saytni yangilang → Admin panel paydo bo'ladi

## 📁 Fayl strukturasi
```
src/
├── main.jsx                  # Entry point
├── App.jsx                   # Router + Providers
├── index.css                 # Tailwind + Global CSS
├── lib/
│   ├── firebase.js           # ← Barcha Firebase xizmatlari
│   └── utils.js              # Helper functions
├── contexts/
│   └── AppContext.jsx        # Auth state (Firebase listener)
├── i18n/index.jsx            # UZ/RU/EN + LanguageSwitcher
├── components/
│   ├── layout/Navbar.jsx     # Nav + Mobile drawer + Bottom nav
│   ├── ui/index.jsx          # Btn, Modal, Input, Badge...
│   ├── products/ProductCard.jsx
│   └── stores/StoreCard.jsx
└── pages/
    ├── HomePage.jsx           # Bosh sahifa
    └── OtherPages.jsx         # Search, Auth, Dashboard, Admin...

firestore.rules               # Firestore xavfsizlik qoidalari
storage.rules                 # Storage xavfsizlik qoidalari
```

## 🔥 Firebase Firestore strukturasi
```
users/{uid}
  - displayName, email, photoURL, role, phone
  - favoriteProducts[], favoriteStores[]
  - createdAt, updatedAt

stores/{storeId}
  - name, slug, ownerId, address, city, lat, lng
  - phone, telegramUsername, hasDelivery
  - status (pending/verified/rejected/suspended)
  - subscriptionPlan (free/basic/premium/enterprise)
  - rating, reviewCount, productCount
  - workingHours: { mon: {open, close}, ... }
  - deliveryZones: [{district, minOrder, price, etaMin}]

  stores/{storeId}/inventory/{productId}    ← STOCK
    - productId, price, oldPrice
    - stockQuantity, isAvailable
    - isOnPromotion, promotionEndsAt

products/{productId}                        ← GLOBAL CATALOG
  - nameUz, nameRu, nameEn
  - brand, brandId, category
  - ageMinMonths, ageMaxMonths
  - isOrganic, isHalal, weightG
  - imageUrl, images[]

orders/{orderId}
  - userId, storeId, status
  - items: [{productId, name, qty, price}]
  - totalPrice, deliveryAddress, note

reviews/{reviewId}
  - userId, storeId, rating, comment

stockAlerts/{userId_storeId_productId}
  - userId, storeId, productId, isNotified

notifications/{notifId}
  - userId, type, titleUz/Ru/En, isRead

announcements/{annId}
  - titleUz/Ru/En, bodyUz/Ru/En, isActive
```

## 💰 Tariflar
| Plan | Narx | Mahsulotlar |
|------|------|-------------|
| Bepul | 0 | 20 |
| Asosiy | 99,000 so'm/oy | 100 |
| Premium | 249,000 so'm/oy | 500 |
| Korporativ | 499,000 so'm/oy | Cheksiz |
"# Kashachi" 
