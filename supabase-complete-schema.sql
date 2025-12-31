-- ============================================
-- TIMEPEACE PLATFORM - COMPLETE DATABASE SCHEMA
-- ============================================
-- This file contains the complete database schema including:
-- - Table definitions
-- - Indexes
-- - Triggers
-- - Functions
-- - Seed data
-- ============================================

-- ============================================
-- STEP 1: REMOVE EXISTING TABLES (if any)
-- ============================================
DROP TABLE IF EXISTS discounts CASCADE;
DROP TABLE IF EXISTS homepage_sections CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS collections CASCADE;
DROP TABLE IF EXISTS brands CASCADE;
DROP TABLE IF EXISTS admin_users CASCADE;
DROP TABLE IF EXISTS site_settings CASCADE;
DROP TABLE IF EXISTS page_content CASCADE;
DROP TABLE IF EXISTS faq_items CASCADE;

-- ============================================
-- STEP 2: CREATE TABLES
-- ============================================

-- Brands table
CREATE TABLE brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  logo TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Collections table
CREATE TABLE collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  brand_id UUID REFERENCES brands(id) ON DELETE SET NULL,
  collection_id UUID REFERENCES collections(id) ON DELETE SET NULL,
  price DECIMAL(10, 2) NOT NULL,
  sale_price DECIMAL(10, 2),
  description TEXT,
  images TEXT[] DEFAULT '{}',
  specifications JSONB DEFAULT '{}',
  stock INTEGER DEFAULT 0,
  sku VARCHAR(100) UNIQUE,
  is_featured BOOLEAN DEFAULT FALSE,
  is_new BOOLEAN DEFAULT FALSE,
  is_on_sale BOOLEAN DEFAULT FALSE,
  gender VARCHAR(20) CHECK (gender IN ('men', 'women', 'unisex')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email VARCHAR(255) NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  shipping_address JSONB NOT NULL,
  items JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Homepage sections table
CREATE TABLE homepage_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(100) NOT NULL,
  title VARCHAR(255),
  enabled BOOLEAN DEFAULT TRUE,
  order_index INTEGER DEFAULT 0,
  config JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Discounts table (with mega sale support)
CREATE TABLE discounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('percentage', 'fixed')),
  value DECIMAL(10, 2) NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  applicable_to JSONB DEFAULT '{}',
  is_mega_sale BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin users table
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Site settings table (single row, stores all site-wide settings)
CREATE TABLE site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- General
  store_name VARCHAR(255) DEFAULT 'CHRONOS',
  logo_url TEXT,
  favicon_url TEXT,
  -- Contact
  address TEXT,
  phone VARCHAR(50),
  email VARCHAR(255),
  business_hours JSONB DEFAULT '{}',
  -- Social Media
  social_media JSONB DEFAULT '{"instagram": "", "facebook": "", "twitter": "", "youtube": "", "linkedin": ""}',
  -- Navigation
  navigation_links JSONB DEFAULT '[]',
  -- Footer
  footer_description TEXT,
  footer_quick_links JSONB DEFAULT '[]',
  footer_copyright TEXT,
  -- SEO
  default_meta_title VARCHAR(255),
  default_meta_description TEXT,
  default_og_image TEXT,
  twitter_card_type VARCHAR(50) DEFAULT 'summary_large_image',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Page content table (for About, Warranty, ShippingReturns, etc.)
CREATE TABLE page_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(255) NOT NULL UNIQUE,
  title VARCHAR(255),
  subtitle TEXT,
  hero_image TEXT,
  content_sections JSONB DEFAULT '[]',
  meta_title VARCHAR(255),
  meta_description TEXT,
  og_image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- FAQ items table
CREATE TABLE faq_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category VARCHAR(255) NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STEP 3: CREATE INDEXES
-- ============================================

-- Product indexes
CREATE INDEX idx_products_brand_id ON products(brand_id);
CREATE INDEX idx_products_collection_id ON products(collection_id);
CREATE INDEX idx_products_is_featured ON products(is_featured);
CREATE INDEX idx_products_is_new ON products(is_new);
CREATE INDEX idx_products_is_on_sale ON products(is_on_sale);
CREATE INDEX idx_products_sku ON products(sku);

-- Order indexes
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_user_email ON orders(user_email);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- Collection indexes
CREATE INDEX idx_collections_slug ON collections(slug);

-- Homepage sections indexes
CREATE INDEX idx_homepage_sections_order ON homepage_sections(order_index);
CREATE INDEX idx_homepage_sections_enabled ON homepage_sections(enabled);

-- Discount indexes
CREATE INDEX idx_discounts_is_mega_sale ON discounts(is_mega_sale);
CREATE INDEX idx_discounts_dates ON discounts(start_date, end_date);

-- Page content indexes
CREATE INDEX idx_page_content_slug ON page_content(slug);

-- FAQ indexes
CREATE INDEX idx_faq_items_category ON faq_items(category);
CREATE INDEX idx_faq_items_order ON faq_items(order_index);

-- ============================================
-- STEP 4: CREATE FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STEP 5: CREATE TRIGGERS
-- ============================================

-- Auto-update triggers for updated_at
CREATE TRIGGER update_brands_updated_at BEFORE UPDATE ON brands
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_homepage_sections_updated_at BEFORE UPDATE ON homepage_sections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_discounts_updated_at BEFORE UPDATE ON discounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_page_content_updated_at BEFORE UPDATE ON page_content
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_faq_items_updated_at BEFORE UPDATE ON faq_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- STEP 6: INSERT SEED DATA
-- ============================================

-- Insert Brands
INSERT INTO brands (id, name, logo, description) VALUES
('00000000-0000-0000-0000-000000000001', 'Rolex', 'https://via.placeholder.com/200x100/FFD700/000000?text=Rolex', 'Swiss luxury watch manufacturer known for precision and prestige.'),
('00000000-0000-0000-0000-000000000002', 'Omega', 'https://via.placeholder.com/200x100/FFD700/000000?text=Omega', 'Swiss luxury watchmaker, official timekeeper of the Olympic Games.'),
('00000000-0000-0000-0000-000000000003', 'TAG Heuer', 'https://via.placeholder.com/200x100/FFD700/000000?text=TAG+Heuer', 'Swiss luxury watchmaker specializing in sports watches and chronographs.'),
('00000000-0000-0000-0000-000000000004', 'Seiko', 'https://via.placeholder.com/200x100/FFD700/000000?text=Seiko', 'Japanese watchmaker known for innovation and quality.'),
('00000000-0000-0000-0000-000000000005', 'Breitling', 'https://via.placeholder.com/200x100/FFD700/000000?text=Breitling', 'Swiss luxury watchmaker specializing in aviation watches.'),
('00000000-0000-0000-0000-000000000006', 'Tudor', 'https://via.placeholder.com/200x100/FFD700/000000?text=Tudor', 'Swiss watchmaker, sister brand of Rolex.'),
('00000000-0000-0000-0000-000000000007', 'Cartier', 'https://via.placeholder.com/200x100/FFD700/000000?text=Cartier', 'French luxury goods manufacturer, known for elegant timepieces.')
ON CONFLICT (name) DO NOTHING;

-- Insert Collections
INSERT INTO collections (id, name, slug, description, image) VALUES
('00000000-0000-0000-0000-000000000101', 'Luxury Collection', 'luxury', 'Our most prestigious timepieces from world-renowned brands.', 'https://via.placeholder.com/800x600/1a1a1a/FFD700?text=Luxury+Collection'),
('00000000-0000-0000-0000-000000000102', 'Sports Watches', 'sports', 'High-performance watches built for active lifestyles.', 'https://via.placeholder.com/800x600/1a1a1a/FFD700?text=Sports+Watches'),
('00000000-0000-0000-0000-000000000103', 'Dive Watches', 'dive', 'Professional diving watches with exceptional water resistance.', 'https://via.placeholder.com/800x600/1a1a1a/FFD700?text=Dive+Watches'),
('00000000-0000-0000-0000-000000000104', 'Dress Watches', 'dress', 'Elegant timepieces perfect for formal occasions.', 'https://via.placeholder.com/800x600/1a1a1a/FFD700?text=Dress+Watches'),
('00000000-0000-0000-0000-000000000105', 'Limited Editions', 'limited-editions', 'Exclusive limited edition watches for collectors.', 'https://via.placeholder.com/800x600/1a1a1a/FFD700?text=Limited+Editions')
ON CONFLICT (slug) DO NOTHING;

-- Insert Products
INSERT INTO products (id, name, brand_id, collection_id, price, sale_price, description, images, specifications, stock, sku, is_featured, is_new, is_on_sale, gender) VALUES
('00000000-0000-0000-0000-000000000201', 'Rolex Submariner Date', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000103', 9500.00, NULL, 'Iconic dive watch with date function. The Submariner Date features a unidirectional rotatable bezel and is water-resistant to 300 meters.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Submariner+1', 'https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Submariner+2'], '{"movement": "Automatic", "caseSize": "41mm", "caseMaterial": "Oystersteel", "dialColor": "Black", "strapMaterial": "Oystersteel", "waterResistance": "300m", "crystal": "Sapphire"}'::jsonb, 5, 'ROLEX-SUB-001', TRUE, FALSE, FALSE, 'unisex'),
('00000000-0000-0000-0000-000000000202', 'Omega Speedmaster Professional', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000102', 6300.00, NULL, 'The legendary Moonwatch, worn on the first lunar landing. Professional chronograph with manual-winding movement.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Speedmaster+1', 'https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Speedmaster+2'], '{"movement": "Manual", "caseSize": "42mm", "caseMaterial": "Stainless Steel", "dialColor": "Black", "strapMaterial": "Leather", "waterResistance": "50m", "crystal": "Hesalite"}'::jsonb, 8, 'OMEGA-SPEED-001', TRUE, FALSE, FALSE, 'men'),
('00000000-0000-0000-0000-000000000203', 'TAG Heuer Carrera', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000102', 4500.00, 3800.00, 'Sporty chronograph with racing heritage. Features a tachymeter scale and automatic movement.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Carrera+1'], '{"movement": "Automatic", "caseSize": "44mm", "caseMaterial": "Stainless Steel", "dialColor": "Blue", "strapMaterial": "Stainless Steel", "waterResistance": "100m", "crystal": "Sapphire"}'::jsonb, 12, 'TAG-CAR-001', FALSE, FALSE, TRUE, 'men'),
('00000000-0000-0000-0000-000000000204', 'Seiko Prospex Diver', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000103', 850.00, NULL, 'Professional dive watch with ISO 6425 certification. Reliable and robust for serious divers.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Prospex+1'], '{"movement": "Automatic", "caseSize": "45mm", "caseMaterial": "Stainless Steel", "dialColor": "Black", "strapMaterial": "Silicone", "waterResistance": "200m", "crystal": "Hardlex"}'::jsonb, 20, 'SEIKO-PRO-001', FALSE, TRUE, FALSE, 'men'),
('00000000-0000-0000-0000-000000000205', 'Breitling Navitimer', '00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000102', 8900.00, NULL, 'Aviation chronograph with slide rule bezel. A favorite among pilots worldwide.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Navitimer+1'], '{"movement": "Automatic", "caseSize": "46mm", "caseMaterial": "Stainless Steel", "dialColor": "Black", "strapMaterial": "Leather", "waterResistance": "30m", "crystal": "Sapphire"}'::jsonb, 6, 'BREIT-NAV-001', TRUE, FALSE, FALSE, 'men'),
('00000000-0000-0000-0000-000000000206', 'Tudor Black Bay', '00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000103', 4200.00, NULL, 'Modern dive watch inspired by Tudor''s heritage. Features the iconic snowflake hands.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=BlackBay+1'], '{"movement": "Automatic", "caseSize": "41mm", "caseMaterial": "Stainless Steel", "dialColor": "Black", "strapMaterial": "Fabric", "waterResistance": "200m", "crystal": "Sapphire"}'::jsonb, 10, 'TUDOR-BB-001', FALSE, TRUE, FALSE, 'unisex'),
('00000000-0000-0000-0000-000000000207', 'Cartier Tank', '00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000104', 7200.00, NULL, 'Iconic rectangular dress watch. A timeless classic with Art Deco inspiration.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Tank+1'], '{"movement": "Quartz", "caseSize": "31mm x 41mm", "caseMaterial": "18k Gold", "dialColor": "White", "strapMaterial": "Leather", "waterResistance": "30m", "crystal": "Sapphire"}'::jsonb, 4, 'CART-TANK-001', TRUE, FALSE, FALSE, 'unisex'),
('00000000-0000-0000-0000-000000000208', 'Omega Seamaster 300', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000103', 5600.00, 4800.00, 'Professional dive watch with helium escape valve. Water-resistant to 300 meters.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Seamaster+1'], '{"movement": "Automatic", "caseSize": "42mm", "caseMaterial": "Stainless Steel", "dialColor": "Blue", "strapMaterial": "Stainless Steel", "waterResistance": "300m", "crystal": "Sapphire"}'::jsonb, 7, 'OMEGA-SEA-001', FALSE, FALSE, TRUE, 'men'),
('00000000-0000-0000-0000-000000000209', 'Rolex Datejust', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000104', 12000.00, NULL, 'Classic dress watch with date function. The epitome of elegance and precision.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Datejust+1'], '{"movement": "Automatic", "caseSize": "36mm", "caseMaterial": "18k Gold", "dialColor": "Silver", "strapMaterial": "18k Gold", "waterResistance": "100m", "crystal": "Sapphire"}'::jsonb, 3, 'ROLEX-DJ-001', TRUE, FALSE, FALSE, 'unisex'),
('00000000-0000-0000-0000-000000000210', 'TAG Heuer Monaco', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000105', 7500.00, NULL, 'Limited edition square chronograph. Made famous by Steve McQueen in Le Mans.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Monaco+1'], '{"movement": "Automatic", "caseSize": "39mm", "caseMaterial": "Stainless Steel", "dialColor": "Blue", "strapMaterial": "Leather", "waterResistance": "100m", "crystal": "Sapphire"}'::jsonb, 2, 'TAG-MON-001', FALSE, TRUE, FALSE, 'men'),
('00000000-0000-0000-0000-000000000211', 'Seiko Presage', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000104', 650.00, NULL, 'Elegant dress watch with Japanese craftsmanship. Features a beautiful enamel dial.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Presage+1'], '{"movement": "Automatic", "caseSize": "40.5mm", "caseMaterial": "Stainless Steel", "dialColor": "White", "strapMaterial": "Leather", "waterResistance": "50m", "crystal": "Sapphire"}'::jsonb, 15, 'SEIKO-PRE-001', FALSE, FALSE, FALSE, 'men'),
('00000000-0000-0000-0000-000000000212', 'Breitling Superocean', '00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000103', 4200.00, NULL, 'Professional dive watch with exceptional water resistance. Built for serious divers.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Superocean+1'], '{"movement": "Automatic", "caseSize": "44mm", "caseMaterial": "Stainless Steel", "dialColor": "Blue", "strapMaterial": "Rubber", "waterResistance": "500m", "crystal": "Sapphire"}'::jsonb, 9, 'BREIT-SUP-001', FALSE, FALSE, FALSE, 'men'),
('00000000-0000-0000-0000-000000000213', 'Tudor Royal', '00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000104', 2800.00, NULL, 'Elegant dress watch with integrated bracelet. Modern design with classic appeal.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Royal+1'], '{"movement": "Automatic", "caseSize": "38mm", "caseMaterial": "Stainless Steel", "dialColor": "Silver", "strapMaterial": "Stainless Steel", "waterResistance": "100m", "crystal": "Sapphire"}'::jsonb, 11, 'TUDOR-ROY-001', FALSE, TRUE, FALSE, 'unisex'),
('00000000-0000-0000-0000-000000000214', 'Cartier Santos', '00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000104', 6800.00, NULL, 'Aviation-inspired watch with square case. First wristwatch designed for pilots.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Santos+1'], '{"movement": "Automatic", "caseSize": "39.8mm", "caseMaterial": "Stainless Steel", "dialColor": "White", "strapMaterial": "Leather", "waterResistance": "100m", "crystal": "Sapphire"}'::jsonb, 6, 'CART-SAN-001', FALSE, FALSE, FALSE, 'unisex'),
('00000000-0000-0000-0000-000000000215', 'Omega Constellation', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000104', 5400.00, NULL, 'Elegant dress watch with iconic star design. A symbol of precision and style.', ARRAY['https://via.placeholder.com/800x800/1a1a1a/FFD700?text=Constellation+1'], '{"movement": "Automatic", "caseSize": "38mm", "caseMaterial": "Stainless Steel", "dialColor": "Silver", "strapMaterial": "Leather", "waterResistance": "100m", "crystal": "Sapphire"}'::jsonb, 8, 'OMEGA-CON-001', FALSE, FALSE, FALSE, 'unisex')
ON CONFLICT (sku) DO NOTHING;

-- Insert Homepage Sections
INSERT INTO homepage_sections (id, type, title, enabled, order_index, config) VALUES
('00000000-0000-0000-0000-000000000301', 'hero', 'Hero Banner', TRUE, 0, '{"slides": []}'::jsonb),
('00000000-0000-0000-0000-000000000302', 'featured', 'Featured Products', TRUE, 1, '{"limit": 8}'::jsonb),
('00000000-0000-0000-0000-000000000303', 'collections', 'Collections', TRUE, 2, '{}'::jsonb),
('00000000-0000-0000-0000-000000000304', 'brands', 'Brands', TRUE, 3, '{}'::jsonb),
('00000000-0000-0000-0000-000000000305', 'new_arrivals', 'New Arrivals', TRUE, 4, '{"limit": 8}'::jsonb),
('00000000-0000-0000-0000-000000000308', 'mega_sale', 'Mega Sale', FALSE, 3.5, '{"limit": 8}'::jsonb),
('00000000-0000-0000-0000-000000000306', 'testimonials', 'Testimonials', TRUE, 5, '{}'::jsonb),
('00000000-0000-0000-0000-000000000307', 'newsletter', 'Newsletter', TRUE, 6, '{}'::jsonb)
ON CONFLICT DO NOTHING;

-- Insert Admin User (default credentials: admin@chronos.com / admin123)
-- NOTE: For demo purposes, password_hash is set to 'admin123'
-- In production, use proper password hashing (bcrypt) and update this value
INSERT INTO admin_users (id, email, password_hash, role) VALUES
('00000000-0000-0000-0000-000000000401', 'admin@chronos.com', 'admin123', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Insert Site Settings (single row)
INSERT INTO site_settings (id, store_name, logo_url, favicon_url, address, phone, email, business_hours, social_media, navigation_links, footer_description, footer_quick_links, footer_copyright, default_meta_title, default_meta_description, default_og_image, twitter_card_type) VALUES
('00000000-0000-0000-0000-000000000501', 'CHRONOS', NULL, '/favicon.ico', '123 Luxury Lane, Beverly Hills, CA 90210', '+1 (555) 123-4567', 'contact@chronos.com', 
 '{"weekdays": "Mon - Sat: 10AM - 7PM", "sunday": "Sunday: 12PM - 5PM"}'::jsonb,
 '{"instagram": "#", "facebook": "#", "twitter": "#", "youtube": "", "linkedin": ""}'::jsonb,
 '[{"name": "Home", "href": "/"}, {"name": "Shop", "href": "/shop"}, {"name": "Collections", "href": "/collections"}, {"name": "Brands", "href": "/brands"}, {"name": "About", "href": "/about"}]'::jsonb,
 'Curating the world''s finest timepieces since 1985. Experience luxury, precision, and timeless elegance.',
 '[{"name": "Shop All", "href": "/shop"}, {"name": "New Arrivals", "href": "/shop"}, {"name": "Best Sellers", "href": "/shop"}, {"name": "On Sale", "href": "/shop"}, {"name": "Brands", "href": "/brands"}]'::jsonb,
 'All rights reserved.',
 'Timepeace Platform - Luxury Watch Store',
 'Discover luxury and fashion watches from premium brands. Shop authentic timepieces with expert curation and exceptional service.',
 NULL,
 'summary_large_image')
ON CONFLICT DO NOTHING;

-- Insert Page Content
INSERT INTO page_content (id, slug, title, subtitle, hero_image, content_sections, meta_title, meta_description) VALUES
('00000000-0000-0000-0000-000000000601', 'about', 'About CHRONOS', 'Where passion for horology meets exceptional craftsmanship', 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=1920',
 '[
   {
     "type": "story",
     "title": "Our Story",
     "content": "Founded in 1985 in the heart of Beverly Hills, CHRONOS began as a small boutique with a singular vision: to bring the world''s finest timepieces to discerning collectors who appreciate the artistry of mechanical watchmaking. Over the decades, we''ve cultivated relationships with the most prestigious watch manufacturers, from the storied houses of Switzerland to innovative independents pushing the boundaries of horological design. Today, CHRONOS stands as a beacon for watch enthusiasts worldwide, offering an unparalleled selection of luxury timepieces and the expertise to match each collector with their perfect watch."
   },
   {
     "type": "values",
     "title": "Our Values",
     "items": [
       {"icon": "Award", "title": "Excellence", "description": "We curate only the finest timepieces from the world''s most prestigious manufacturers."},
       {"icon": "Shield", "title": "Authenticity", "description": "Every watch we sell comes with a certificate of authenticity and full manufacturer warranty."},
       {"icon": "Clock", "title": "Heritage", "description": "Since 1985, we''ve been helping collectors find their perfect timepiece."},
       {"icon": "Users", "title": "Service", "description": "Our expert team provides personalized guidance and after-sales support."}
     ]
   },
   {
     "type": "stats",
     "items": [
       {"value": "38+", "label": "Years of Excellence"},
       {"value": "50+", "label": "Luxury Brands"},
       {"value": "10K+", "label": "Happy Collectors"},
       {"value": "100%", "label": "Authentic Pieces"}
     ]
   }
 ]'::jsonb,
 'About CHRONOS - Luxury Watch Store',
 'Learn about CHRONOS, curating the world''s finest timepieces since 1985. Experience luxury, precision, and timeless elegance.'),

('00000000-0000-0000-0000-000000000602', 'warranty', 'Warranty Policy', 'Comprehensive warranty coverage for your peace of mind', NULL,
 '[
   {
     "type": "section",
     "title": "Manufacturer Warranty",
     "icon": "Shield",
     "content": [
       {
         "subtitle": "Standard Coverage",
         "text": "All watches purchased from CHRONOS come with the manufacturer''s warranty, typically ranging from 2 to 5 years depending on the brand. This warranty covers defects in materials and workmanship under normal use conditions."
       },
       {
         "subtitle": "What''s Covered",
         "list": [
           "Manufacturing defects in materials and workmanship",
           "Movement malfunctions under normal use",
           "Case and bracelet defects",
           "Crystal defects (excluding scratches from impact)"
         ]
       }
     ]
   }
 ]'::jsonb,
 'Warranty Policy - CHRONOS',
 'Comprehensive warranty coverage for your peace of mind. All watches come with manufacturer warranty.'),

('00000000-0000-0000-0000-000000000603', 'shipping-returns', 'Shipping & Returns', 'We make it easy to get your perfect timepiece and return it if needed', NULL,
 '[
   {
     "type": "section",
     "title": "Shipping Information",
     "icon": "Truck",
     "content": [
       {
         "subtitle": "Free Shipping",
         "text": "We offer free standard shipping on all orders over ₨1,500,000 within Pakistan. Orders are typically processed within 1-2 business days and shipped via courier with signature confirmation required."
       }
     ]
   }
 ]'::jsonb,
 'Shipping & Returns - CHRONOS',
 'We make it easy to get your perfect timepiece and return it if needed.')

ON CONFLICT (slug) DO NOTHING;

-- Insert FAQ Items
INSERT INTO faq_items (id, category, question, answer, order_index) VALUES
('00000000-0000-0000-0000-000000000701', 'General Questions', 'What makes CHRONOS different from other watch retailers?', 'CHRONOS has been curating luxury timepieces since 1985. We offer an unparalleled selection of authentic watches from the world''s most prestigious brands, backed by expert knowledge and exceptional customer service. Every watch comes with a certificate of authenticity and full manufacturer warranty.', 0),
('00000000-0000-0000-0000-000000000702', 'General Questions', 'Do you offer international shipping?', 'Yes, we ship worldwide. Shipping costs and delivery times vary by location. Free shipping is available on all orders over ₨1,500,000 within Pakistan.', 1),
('00000000-0000-0000-0000-000000000703', 'General Questions', 'How can I verify the authenticity of a watch?', 'Every watch purchased from CHRONOS comes with a certificate of authenticity. We also provide detailed documentation including serial numbers, warranty cards, and original packaging when available. Our expert team verifies each timepiece before it leaves our facility.', 2),
('00000000-0000-0000-0000-000000000704', 'General Questions', 'Do you buy watches?', 'Yes, we offer competitive prices for pre-owned luxury watches. Please contact us with details about your timepiece, including brand, model, condition, and any documentation you have. Our team will provide a fair valuation.', 3),
('00000000-0000-0000-0000-000000000705', 'Orders & Payment', 'What payment methods do you accept?', 'We accept all major credit cards (Visa, MasterCard, American Express), bank wire transfers, and certified checks. For high-value purchases, we also offer financing options through our partners.', 0),
('00000000-0000-0000-0000-000000000706', 'Orders & Payment', 'Is my payment information secure?', 'Yes, we use industry-standard encryption to protect all payment information. We never store your full credit card details on our servers.', 1)
ON CONFLICT DO NOTHING;

-- ============================================
-- SCHEMA COMPLETE
-- ============================================
-- Your database is now ready!
-- 
-- Next steps:
-- 1. Update the admin password hash with a real bcrypt hash
-- 2. Add your actual product images to replace placeholder URLs
-- 3. Configure your homepage sections in the admin panel
-- 4. Create discounts and mega sales as needed
-- ============================================

