-- ================================================================
-- KASHA BORMI? — Supabase Database Schema v1.0
-- Supabase SQL Editor da bajaring
-- ================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── PROFILES ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT NOT NULL,
  full_name     TEXT,
  phone         TEXT,
  avatar_url    TEXT,
  role          TEXT NOT NULL DEFAULT 'user'
                CHECK (role IN ('user','store_owner','admin')),
  preferred_lang TEXT DEFAULT 'uz',
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read profiles"   ON profiles FOR SELECT USING (true);
CREATE POLICY "Self update profile"    ON profiles FOR UPDATE USING (auth.uid() = id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ── BRANDS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS brands (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL UNIQUE,
  slug        TEXT NOT NULL UNIQUE,
  logo_url    TEXT,
  country     TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO brands (name, slug, country) VALUES
  ('Nestle',       'nestle',       'Switzerland'),
  ('Heinz',        'heinz',        'USA'),
  ('Hipp',         'hipp',         'Germany'),
  ('Fruto Nyanya', 'fruto-nyanya', 'Russia'),
  ('Gerber',       'gerber',       'USA'),
  ('Semper',       'semper',       'Sweden'),
  ('Fleur Alpine', 'fleur-alpine', 'Russia'),
  ('Bebi',         'bebi',         'Serbia'),
  ('Babydiet',     'babydiet',     'Russia')
ON CONFLICT DO NOTHING;

-- ── PRODUCT CATEGORIES ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_uz     TEXT NOT NULL,
  name_ru     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  emoji       TEXT DEFAULT '🍼',
  parent_id   UUID REFERENCES product_categories(id),
  order_num   INT DEFAULT 0
);

INSERT INTO product_categories (name_uz, name_ru, name_en, slug, emoji, order_num) VALUES
  ('Kasha',          'Каша',       'Porridge', 'kasha',   '🥣', 1),
  ('Pyure',          'Пюре',       'Puree',    'puree',   '🥕', 2),
  ('Sutli ovqatlar', 'Молочные',   'Dairy',    'milk',    '🍼', 3),
  ('Sharbat',        'Соки',       'Juice',    'juice',   '🧃', 4),
  ('Aralashma',      'Смесь',      'Formula',  'formula', '🫙', 5),
  ('Snack',          'Снэки',      'Snacks',   'snack',   '🍪', 6),
  ('Yogurt',         'Йогурт',     'Yogurt',   'yogurt',  '🍦', 7),
  ('Shorva',         'Суп',        'Soup',     'soup',    '🍲', 8),
  ('Pechenye',       'Печенье',    'Biscuit',  'biscuit', '🍘', 9),
  ('Boshqa',         'Другое',     'Other',    'other',   '🥫', 10)
ON CONFLICT DO NOTHING;

-- ── PRODUCTS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_uz         TEXT NOT NULL,
  name_ru         TEXT NOT NULL,
  name_en         TEXT NOT NULL,
  description_uz  TEXT,
  description_ru  TEXT,
  brand_id        UUID REFERENCES brands(id),
  category_id     UUID REFERENCES product_categories(id),
  age_min_months  INT NOT NULL DEFAULT 4,
  age_max_months  INT,
  flavors         TEXT[],
  weight_g        INT,
  barcode         TEXT UNIQUE,
  image_url       TEXT,
  images          TEXT[],
  ingredients_uz  TEXT,
  ingredients_ru  TEXT,
  is_organic      BOOLEAN DEFAULT false,
  is_halal        BOOLEAN DEFAULT false,
  allergens       TEXT[],
  status          TEXT DEFAULT 'active'
                  CHECK (status IN ('active','inactive')),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_brand    ON products(brand_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_age      ON products(age_min_months);

-- ── STORES ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stores (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id                UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name                    TEXT NOT NULL,
  slug                    TEXT NOT NULL UNIQUE,
  description             TEXT,
  logo_url                TEXT,
  address                 TEXT NOT NULL,
  city                    TEXT NOT NULL DEFAULT 'Toshkent',
  district                TEXT,
  lat                     FLOAT NOT NULL,
  lng                     FLOAT NOT NULL,
  phone                   TEXT NOT NULL,
  telegram_username       TEXT,
  working_hours           JSONB,
  has_delivery            BOOLEAN DEFAULT false,
  delivery_zones          JSONB,
  delivery_min_price      INT,
  status                  TEXT DEFAULT 'pending'
                          CHECK (status IN ('pending','verified','rejected','suspended')),
  subscription_plan       TEXT DEFAULT 'free'
                          CHECK (subscription_plan IN ('free','basic','premium','enterprise')),
  subscription_expires_at TIMESTAMPTZ,
  rating                  FLOAT DEFAULT 0,
  review_count            INT DEFAULT 0,
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  updated_at              TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stores_owner  ON stores(owner_id);
CREATE INDEX IF NOT EXISTS idx_stores_status ON stores(status);
CREATE INDEX IF NOT EXISTS idx_stores_city   ON stores(city);

ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Verified stores visible"    ON stores FOR SELECT USING (status = 'verified');
CREATE POLICY "Owner manages own store"    ON stores FOR ALL   USING (auth.uid() = owner_id);
CREATE POLICY "Admin manages all stores"   ON stores FOR ALL   USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ── STORE PRODUCTS (stock) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS store_products (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id          UUID REFERENCES stores(id) ON DELETE CASCADE,
  product_id        UUID REFERENCES products(id) ON DELETE CASCADE,
  price             INT NOT NULL,
  old_price         INT,
  discount_percent  INT,
  stock_quantity    INT NOT NULL DEFAULT 0,
  is_available      BOOLEAN DEFAULT true,
  is_on_promotion   BOOLEAN DEFAULT false,
  promotion_ends_at TIMESTAMPTZ,
  updated_at        TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(store_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_sp_store     ON store_products(store_id);
CREATE INDEX IF NOT EXISTS idx_sp_product   ON store_products(product_id);
CREATE INDEX IF NOT EXISTS idx_sp_available ON store_products(is_available);

ALTER TABLE store_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read store products" ON store_products FOR SELECT USING (true);
CREATE POLICY "Owner writes store products" ON store_products FOR ALL USING (
  EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
);

-- ── ORDERS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID REFERENCES profiles(id),
  store_id            UUID REFERENCES stores(id),
  status              TEXT DEFAULT 'pending'
                      CHECK (status IN ('pending','confirmed','ready','delivered','cancelled')),
  items               JSONB NOT NULL DEFAULT '[]',
  total_price         INT NOT NULL,
  delivery_address    TEXT,
  delivery_price      INT,
  note                TEXT,
  telegram_message_id BIGINT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user  ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_store ON orders(store_id);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Store sees their orders" ON orders FOR SELECT USING (
  EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
);

-- ── REVIEWS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES profiles(id),
  store_id    UUID REFERENCES stores(id),
  product_id  UUID REFERENCES products(id),
  rating      INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_store   ON reviews(store_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);

-- Auto-update store rating
CREATE OR REPLACE FUNCTION update_store_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE stores SET
    rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE store_id = NEW.store_id),
    review_count = (SELECT COUNT(*) FROM reviews WHERE store_id = NEW.store_id)
  WHERE id = NEW.store_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_store_rating ON reviews;
CREATE TRIGGER trigger_store_rating
  AFTER INSERT OR UPDATE ON reviews
  FOR EACH ROW WHEN (NEW.store_id IS NOT NULL)
  EXECUTE FUNCTION update_store_rating();

-- ── FAVORITES ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS favorites (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES profiles(id) ON DELETE CASCADE,
  store_id    UUID REFERENCES stores(id) ON DELETE CASCADE,
  product_id  UUID REFERENCES products(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  CHECK (store_id IS NOT NULL OR product_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_fav_user ON favorites(user_id);
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own favorites" ON favorites FOR ALL USING (auth.uid() = user_id);

-- ── STOCK ALERTS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stock_alerts (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID REFERENCES profiles(id) ON DELETE CASCADE,
  store_product_id  UUID REFERENCES store_products(id) ON DELETE CASCADE,
  is_notified       BOOLEAN DEFAULT false,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, store_product_id)
);
ALTER TABLE stock_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own alerts" ON stock_alerts FOR ALL USING (auth.uid() = user_id);

-- ── NOTIFICATIONS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('stock_alert','order_update','promotion','system')),
  title_uz    TEXT NOT NULL,
  title_ru    TEXT NOT NULL,
  title_en    TEXT NOT NULL,
  body_uz     TEXT NOT NULL,
  body_ru     TEXT NOT NULL,
  body_en     TEXT NOT NULL,
  is_read     BOOLEAN DEFAULT false,
  metadata    JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, is_read);
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);

-- ── BANNERS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS banners (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_uz    TEXT NOT NULL,
  title_ru    TEXT NOT NULL,
  title_en    TEXT NOT NULL,
  image_url   TEXT NOT NULL,
  link        TEXT,
  store_id    UUID REFERENCES stores(id),
  is_active   BOOLEAN DEFAULT true,
  order_num   INT DEFAULT 0,
  starts_at   TIMESTAMPTZ,
  ends_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── SUBSCRIPTIONS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id    UUID REFERENCES stores(id) ON DELETE CASCADE,
  plan        TEXT NOT NULL CHECK (plan IN ('free','basic','premium','enterprise')),
  price       INT NOT NULL DEFAULT 0,
  starts_at   TIMESTAMPTZ DEFAULT NOW(),
  expires_at  TIMESTAMPTZ,
  payment_id  TEXT,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_subs_store ON subscriptions(store_id);

-- ── SEARCH LOGS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS search_logs (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  query          TEXT,
  filters        JSONB,
  results_count  INT,
  user_id        UUID REFERENCES profiles(id),
  district       TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ── REALTIME ──────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE store_products;
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- ── SAMPLE DATA ───────────────────────────────────────────────
-- Namuna mahsulotlar
INSERT INTO products (name_uz, name_ru, name_en, age_min_months, is_organic, is_halal)
SELECT 'Nestle Kasha Guruch 4+', 'Nestle Каша Рис 4+', 'Nestle Rice Porridge 4+', 4, false, true
WHERE EXISTS (SELECT 1 FROM brands WHERE slug='nestle')
ON CONFLICT DO NOTHING;

-- ── PLAN LIMITS (reference) ────────────────────────────────────
/*
  FREE:       20 products, basic listing
  BASIC:      100 products, delivery, promotions, Telegram — 99,000 so'm/month
  PREMIUM:    500 products, analytics, banner — 249,000 so'm/month
  ENTERPRISE: unlimited, dedicated manager, API — 499,000 so'm/month
*/
