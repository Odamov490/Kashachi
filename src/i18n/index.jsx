import { createContext, useContext, useState, useEffect, useCallback } from 'react';

// ─── TRANSLATIONS ──────────────────────────────────────────────────────────────
const translations = {
  uz: {
    nav: {
      home: 'Bosh sahifa', products: 'Mahsulotlar', stores: "Do'konlar",
      search: 'Qidirish', favorites: 'Sevimlilar', profile: 'Profil',
      login: 'Kirish', register: "Ro'yxat", logout: 'Chiqish', dashboard: 'Boshqaruv',
    },
    hero: {
      title: 'Kasha bormi? 🍼',
      subtitle: "Farzandingiz uchun kasha va baby food mahsulotlarini eng yaqin do'kondan toping",
      placeholder: "Mahsulot, brend yoki do'kon qidiring...",
      cta: 'Qidirish', stores: "Do'konlarni ko'rish",
      stat1: "Do'kon", stat2: 'Mahsulot', stat3: 'Shahar',
    },
    search: {
      title: 'Qidirish', filters: 'Filtrlar', brand: 'Brend', category: 'Kategoriya',
      age: 'Yosh', delivery: 'Yetkazib berish', inStock: 'Omborda bor',
      organic: 'Organik', halal: 'Halol', price: 'Narx', sort: 'Saralash',
      clear: 'Tozalash', results: 'natija', noResults: 'Hech narsa topilmadi',
      noResultsSub: 'Boshqa kalit so\'z bilan urinib ko\'ring',
    },
    product: {
      price: 'Narx', stock: 'Omborda', pieces: 'dona',
      outOfStock: 'Tugagan', lowStock: 'Kam qoldi', available: 'Mavjud',
      notify: 'Xabar ber', notifySet: "Xabar o'rnatildi",
      delivery: 'Yetkazib berish', noDelivery: "Yetkazib berish yo'q",
      call: "Qo'ng'iroq", telegram: 'Telegram', save: 'Saqlash',
      saved: 'Saqlangan', review: 'Sharh yozish', reviews: 'Sharhlar',
      ingredients: 'Tarkib', age: 'Yosh:', weight: "Og'irlik:", brand: 'Brend:',
      organic: 'Organik', halal: 'Halol', promo: 'Aksiya', compare: 'Narxlarni solishtir',
    },
    store: {
      title: "Do'konlar", verified: 'Tasdiqlangan', open: 'Ochiq', closed: 'Yopiq',
      hours: 'Ish vaqti', address: 'Manzil', phone: 'Telefon',
      delivery: 'Yetkazib berish mavjud', from: 'dan boshlab',
      products: 'ta mahsulot', rating: 'Reyting', reviews: 'sharh',
      viewProducts: 'Mahsulotlarni ko\'rish', contact: "Bog'lanish",
      registerTitle: "Do'koningizni ro'yxatdan o'tkazing",
      registerSub: "Minglab ota-onalarga mahsulotlaringizni yetkazib bering",
    },
    auth: {
      loginTitle: 'Kirish', registerTitle: "Ro'yxatdan o'tish",
      email: 'Email', phone: 'Telefon', password: 'Parol',
      confirm: 'Parolni tasdiqlang', name: 'Ism Familiya',
      loginBtn: 'Kirish', registerBtn: "Ro'yxatdan o'tish",
      google: 'Google orqali', noAccount: "Hisob yo'qmi?",
      hasAccount: 'Hisobingiz bormi?', forgot: 'Parolni unutdingizmi?',
    },
    dashboard: {
      title: 'Boshqaruv', products: 'Mahsulotlar', orders: 'Buyurtmalar',
      stock: 'Ombor', analytics: 'Tahlil', settings: 'Sozlamalar',
      subscription: 'Obuna', addProduct: 'Mahsulot qo\'shish',
      totalProducts: 'Jami mahsulotlar', inStock: 'Omborda',
      outOfStock: 'Tugagan', pendingOrders: 'Kutilayotgan',
      todayOrders: 'Bugungi buyurtmalar', revenue: 'Jami daromad',
      todayRevenue: 'Bugungi daromad', avgRating: "O'rtacha reyting",
    },
    admin: {
      title: 'Admin panel', stores: "Do'konlar", users: 'Foydalanuvchilar',
      approve: 'Tasdiqlash', reject: 'Rad etish', suspend: 'Bloklash',
      pending: 'Kutilmoqda', verified: 'Tasdiqlangan',
    },
    subscription: {
      title: 'Tariflar', sub: "Do'koningiz uchun mos tarifni tanlang",
      free: 'Bepul', basic: 'Asosiy', premium: 'Premium', enterprise: 'Korporativ',
      perMonth: 'oyiga', startFree: 'Bepul boshlash', choose: 'Tanlash',
    },
    common: {
      loading: 'Yuklanmoqda...', error: 'Xatolik', retry: 'Qayta urinish',
      save: 'Saqlash', cancel: 'Bekor', delete: "O'chirish", edit: 'Tahrirlash',
      all: 'Barchasi', yes: 'Ha', no: "Yo'q", back: 'Orqaga',
      close: 'Yopish', seeAll: 'Barchasini ko\'rish', currency: "so'm",
    },
    categories: {
      kasha: 'Kasha', puree: 'Pyure', milk: 'Sutli', juice: 'Sharbat',
      formula: 'Aralashma', snack: 'Snack', yogurt: 'Yogurt', soup: "Sho'rva",
    },
  },
  ru: {
    nav: {
      home: 'Главная', products: 'Продукты', stores: 'Магазины',
      search: 'Поиск', favorites: 'Избранное', profile: 'Профиль',
      login: 'Войти', register: 'Регистрация', logout: 'Выйти', dashboard: 'Панель',
    },
    hero: {
      title: 'Каша есть? 🍼',
      subtitle: 'Найдите кашу и детское питание в ближайших магазинах',
      placeholder: 'Искать продукт, бренд или магазин...',
      cta: 'Найти', stores: 'Магазины',
      stat1: 'Магазин', stat2: 'Продукт', stat3: 'Город',
    },
    search: {
      title: 'Поиск', filters: 'Фильтры', brand: 'Бренд', category: 'Категория',
      age: 'Возраст', delivery: 'Доставка', inStock: 'В наличии',
      organic: 'Органик', halal: 'Халяль', price: 'Цена', sort: 'Сортировка',
      clear: 'Сбросить', results: 'результатов', noResults: 'Ничего не найдено',
      noResultsSub: 'Попробуйте другое ключевое слово',
    },
    product: {
      price: 'Цена', stock: 'В наличии', pieces: 'шт',
      outOfStock: 'Нет в наличии', lowStock: 'Мало осталось', available: 'Есть',
      notify: 'Уведомить', notifySet: 'Уведомление установлено',
      delivery: 'Доставка', noDelivery: 'Доставки нет',
      call: 'Позвонить', telegram: 'Telegram', save: 'В избранное',
      saved: 'В избранном', review: 'Написать отзыв', reviews: 'Отзывы',
      ingredients: 'Состав', age: 'Возраст:', weight: 'Вес:', brand: 'Бренд:',
      organic: 'Органик', halal: 'Халяль', promo: 'Акция', compare: 'Сравнить цены',
    },
    store: {
      title: 'Магазины', verified: 'Проверено', open: 'Открыто', closed: 'Закрыто',
      hours: 'Часы работы', address: 'Адрес', phone: 'Телефон',
      delivery: 'Доставка есть', from: 'от', products: 'товаров',
      rating: 'Рейтинг', reviews: 'отзывов',
      viewProducts: 'Смотреть товары', contact: 'Связаться',
      registerTitle: 'Зарегистрируйте магазин',
      registerSub: 'Доставляйте продукты тысячам родителей',
    },
    auth: {
      loginTitle: 'Войти', registerTitle: 'Регистрация',
      email: 'Email', phone: 'Телефон', password: 'Пароль',
      confirm: 'Подтвердите пароль', name: 'Имя Фамилия',
      loginBtn: 'Войти', registerBtn: 'Зарегистрироваться',
      google: 'Через Google', noAccount: 'Нет аккаунта?',
      hasAccount: 'Уже есть аккаунт?', forgot: 'Забыли пароль?',
    },
    dashboard: {
      title: 'Панель', products: 'Продукты', orders: 'Заказы',
      stock: 'Склад', analytics: 'Аналитика', settings: 'Настройки',
      subscription: 'Подписка', addProduct: 'Добавить продукт',
      totalProducts: 'Всего продуктов', inStock: 'В наличии',
      outOfStock: 'Нет в наличии', pendingOrders: 'Ожидают',
      todayOrders: 'Заказы сегодня', revenue: 'Общий доход',
      todayRevenue: 'Доход сегодня', avgRating: 'Средний рейтинг',
    },
    admin: {
      title: 'Админ панель', stores: 'Магазины', users: 'Пользователи',
      approve: 'Одобрить', reject: 'Отклонить', suspend: 'Заблокировать',
      pending: 'Ожидает', verified: 'Подтверждён',
    },
    subscription: {
      title: 'Тарифы', sub: 'Выберите подходящий тариф для вашего магазина',
      free: 'Бесплатно', basic: 'Базовый', premium: 'Премиум', enterprise: 'Корпоратив',
      perMonth: 'в месяц', startFree: 'Начать бесплатно', choose: 'Выбрать',
    },
    common: {
      loading: 'Загрузка...', error: 'Ошибка', retry: 'Повторить',
      save: 'Сохранить', cancel: 'Отмена', delete: 'Удалить', edit: 'Редактировать',
      all: 'Все', yes: 'Да', no: 'Нет', back: 'Назад',
      close: 'Закрыть', seeAll: 'Смотреть все', currency: 'сум',
    },
    categories: {
      kasha: 'Каша', puree: 'Пюре', milk: 'Молочные', juice: 'Соки',
      formula: 'Смесь', snack: 'Снэки', yogurt: 'Йогурт', soup: 'Суп',
    },
  },
  en: {
    nav: {
      home: 'Home', products: 'Products', stores: 'Stores',
      search: 'Search', favorites: 'Favorites', profile: 'Profile',
      login: 'Login', register: 'Register', logout: 'Logout', dashboard: 'Dashboard',
    },
    hero: {
      title: 'Is there porridge? 🍼',
      subtitle: 'Find baby food products at the nearest stores',
      placeholder: 'Search product, brand or store...',
      cta: 'Search', stores: 'View Stores',
      stat1: 'Store', stat2: 'Product', stat3: 'City',
    },
    search: {
      title: 'Search', filters: 'Filters', brand: 'Brand', category: 'Category',
      age: 'Age', delivery: 'Delivery', inStock: 'In Stock',
      organic: 'Organic', halal: 'Halal', price: 'Price', sort: 'Sort',
      clear: 'Clear', results: 'results', noResults: 'Nothing found',
      noResultsSub: 'Try a different keyword',
    },
    product: {
      price: 'Price', stock: 'In stock', pieces: 'pcs',
      outOfStock: 'Out of stock', lowStock: 'Low stock', available: 'Available',
      notify: 'Notify me', notifySet: 'Notification set',
      delivery: 'Delivery', noDelivery: 'No delivery',
      call: 'Call', telegram: 'Telegram', save: 'Save',
      saved: 'Saved', review: 'Write review', reviews: 'Reviews',
      ingredients: 'Ingredients', age: 'Age:', weight: 'Weight:', brand: 'Brand:',
      organic: 'Organic', halal: 'Halal', promo: 'Sale', compare: 'Compare prices',
    },
    store: {
      title: 'Stores', verified: 'Verified', open: 'Open', closed: 'Closed',
      hours: 'Working hours', address: 'Address', phone: 'Phone',
      delivery: 'Delivery available', from: 'from', products: 'products',
      rating: 'Rating', reviews: 'reviews',
      viewProducts: 'View Products', contact: 'Contact',
      registerTitle: 'Register Your Store',
      registerSub: 'Deliver products to thousands of parents',
    },
    auth: {
      loginTitle: 'Login', registerTitle: 'Register',
      email: 'Email', phone: 'Phone', password: 'Password',
      confirm: 'Confirm password', name: 'Full name',
      loginBtn: 'Login', registerBtn: 'Register',
      google: 'With Google', noAccount: 'No account?',
      hasAccount: 'Have an account?', forgot: 'Forgot password?',
    },
    dashboard: {
      title: 'Dashboard', products: 'Products', orders: 'Orders',
      stock: 'Stock', analytics: 'Analytics', settings: 'Settings',
      subscription: 'Subscription', addProduct: 'Add Product',
      totalProducts: 'Total Products', inStock: 'In Stock',
      outOfStock: 'Out of Stock', pendingOrders: 'Pending',
      todayOrders: 'Today Orders', revenue: 'Total Revenue',
      todayRevenue: 'Today Revenue', avgRating: 'Avg Rating',
    },
    admin: {
      title: 'Admin Panel', stores: 'Stores', users: 'Users',
      approve: 'Approve', reject: 'Reject', suspend: 'Suspend',
      pending: 'Pending', verified: 'Verified',
    },
    subscription: {
      title: 'Plans', sub: 'Choose the right plan for your store',
      free: 'Free', basic: 'Basic', premium: 'Premium', enterprise: 'Enterprise',
      perMonth: 'per month', startFree: 'Start Free', choose: 'Choose',
    },
    common: {
      loading: 'Loading...', error: 'Error', retry: 'Retry',
      save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit',
      all: 'All', yes: 'Yes', no: 'No', back: 'Back',
      close: 'Close', seeAll: 'See All', currency: 'UZS',
    },
    categories: {
      kasha: 'Porridge', puree: 'Puree', milk: 'Dairy', juice: 'Juice',
      formula: 'Formula', snack: 'Snacks', yogurt: 'Yogurt', soup: 'Soup',
    },
  },
};

// ─── Context ───────────────────────────────────────────────────────────────────
const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem('lang') || 'uz');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l) => {
    setLangState(l);
    localStorage.setItem('lang', l);
  }, []);

  const t = useCallback((key) => {
    const keys = key.split('.');
    let cur = translations[lang];
    for (const k of keys) {
      if (!cur || typeof cur !== 'object') return key;
      cur = cur[k];
    }
    return typeof cur === 'string' ? cur : key;
  }, [lang]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be inside I18nProvider');
  return ctx;
};

// ─── Language Switcher Component ──────────────────────────────────────────────
export function LanguageSwitcher({ compact = false }) {
  const { lang, setLang } = useI18n();
  const langs = [
    { code: 'uz', label: "O'z", flag: '🇺🇿' },
    { code: 'ru', label: 'Ру',  flag: '🇷🇺' },
    { code: 'en', label: 'En',  flag: '🇬🇧' },
  ];
  return (
    <div className="flex items-center gap-0.5 bg-gray-100 rounded-full p-1">
      {langs.map(l => (
        <button
          key={l.code}
          onClick={() => setLang(l.code)}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
            lang === l.code ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <span>{l.flag}</span>
          {!compact && <span>{l.label}</span>}
        </button>
      ))}
    </div>
  );
}
