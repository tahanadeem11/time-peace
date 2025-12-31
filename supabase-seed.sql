-- Seed script to populate initial data
-- Run this after creating the schema

-- Insert brands
INSERT INTO brands (id, name, logo, description) VALUES
('00000000-0000-0000-0000-000000000001', 'Rolex', '/placeholder.svg', 'Swiss luxury watchmaker known for precision and prestige.'),
('00000000-0000-0000-0000-000000000002', 'Omega', '/placeholder.svg', 'Iconic Swiss brand with heritage in space exploration.'),
('00000000-0000-0000-0000-000000000003', 'TAG Heuer', '/placeholder.svg', 'Swiss luxury brand synonymous with motorsport.'),
('00000000-0000-0000-0000-000000000004', 'Patek Philippe', '/placeholder.svg', 'The pinnacle of haute horlogerie.'),
('00000000-0000-0000-0000-000000000005', 'Audemars Piguet', '/placeholder.svg', 'Masters of complicated timepieces.'),
('00000000-0000-0000-0000-000000000006', 'Seiko', '/placeholder.svg', 'Japanese precision and innovation.')
ON CONFLICT (name) DO NOTHING;

-- Insert collections
INSERT INTO collections (id, name, slug, description, image) VALUES
('00000000-0000-0000-0000-000000000010', 'Luxury Collection', 'luxury', 'The finest timepieces for the discerning collector.', 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800'),
('00000000-0000-0000-0000-000000000011', 'Sports Collection', 'sports', 'Built for performance and adventure.', 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800'),
('00000000-0000-0000-0000-000000000012', 'Dive Watches', 'dive', 'Engineered for the depths.', 'https://images.unsplash.com/photo-1548171916-c8fd5b4d1bee?w=800'),
('00000000-0000-0000-0000-000000000013', 'Dress Watches', 'dress', 'Elegant companions for formal occasions.', 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800'),
('00000000-0000-0000-0000-000000000014', 'Limited Editions', 'limited', 'Exclusive pieces for collectors.', 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800')
ON CONFLICT (slug) DO NOTHING;

-- Insert products
INSERT INTO products (id, name, brand_id, collection_id, price, sale_price, description, images, specifications, stock, sku, is_featured, is_new, is_on_sale, gender, created_at) VALUES
('00000000-0000-0000-0000-000000000101', 'Submariner Date', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000012', 14500, NULL, 'The reference among divers watches, the Oyster Perpetual Submariner Date is a symbol of the historic ties between Rolex and the underwater world.', ARRAY['https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800'], '{"movement": "Automatic", "caseSize": "41mm", "caseMaterial": "Oystersteel", "dialColor": "Black", "strapMaterial": "Oystersteel Bracelet", "waterResistance": "300m", "crystal": "Sapphire", "powerReserve": "70 hours"}'::jsonb, 3, 'ROL-SUB-001', TRUE, FALSE, FALSE, 'men', '2024-01-15'),
('00000000-0000-0000-0000-000000000102', 'Speedmaster Moonwatch', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000011', 7200, 6480, 'The legendary chronograph that has been part of all six lunar missions. A true icon of space exploration.', ARRAY['https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800'], '{"movement": "Manual-winding", "caseSize": "42mm", "caseMaterial": "Stainless Steel", "dialColor": "Black", "strapMaterial": "Leather", "waterResistance": "50m", "crystal": "Hesalite", "powerReserve": "48 hours"}'::jsonb, 5, 'OME-SPD-001', TRUE, FALSE, TRUE, 'men', '2024-02-10'),
('00000000-0000-0000-0000-000000000103', 'Carrera Chronograph', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000011', 5950, NULL, 'Inspired by the legendary Carrera Panamericana road race, this chronograph embodies the spirit of motorsport.', ARRAY['https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800'], '{"movement": "Automatic", "caseSize": "44mm", "caseMaterial": "Stainless Steel", "dialColor": "Blue", "strapMaterial": "Leather", "waterResistance": "100m", "crystal": "Sapphire", "powerReserve": "80 hours"}'::jsonb, 8, 'TAG-CAR-001', FALSE, TRUE, FALSE, 'men', '2024-11-01'),
('00000000-0000-0000-0000-000000000104', 'Nautilus', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000010', 35000, NULL, 'An icon of elegant sports watches, the Nautilus is one of the most coveted timepieces in the world.', ARRAY['https://images.unsplash.com/photo-1548171916-c8fd5b4d1bee?w=800'], '{"movement": "Automatic", "caseSize": "40mm", "caseMaterial": "Stainless Steel", "dialColor": "Blue", "strapMaterial": "Stainless Steel Bracelet", "waterResistance": "120m", "crystal": "Sapphire", "powerReserve": "45 hours"}'::jsonb, 1, 'PP-NAU-001', TRUE, FALSE, FALSE, 'unisex', '2024-03-20'),
('00000000-0000-0000-0000-000000000105', 'Royal Oak', '00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000010', 42000, NULL, 'The watch that revolutionized luxury sports watches. An enduring symbol of breaking the rules.', ARRAY['https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800'], '{"movement": "Automatic", "caseSize": "41mm", "caseMaterial": "Stainless Steel", "dialColor": "Blue", "strapMaterial": "Stainless Steel Bracelet", "waterResistance": "50m", "crystal": "Sapphire", "powerReserve": "70 hours"}'::jsonb, 2, 'AP-RO-001', TRUE, FALSE, FALSE, 'men', '2024-01-05'),
('00000000-0000-0000-0000-000000000106', 'Presage Cocktail Time', '00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000013', 450, 380, 'Inspired by elegant cocktails, featuring a stunning textured dial and exceptional craftsmanship.', ARRAY['https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800'], '{"movement": "Automatic", "caseSize": "40.5mm", "caseMaterial": "Stainless Steel", "dialColor": "Ice Blue", "strapMaterial": "Leather", "waterResistance": "50m", "crystal": "Hardlex", "powerReserve": "40 hours"}'::jsonb, 15, 'SEI-PRE-001', FALSE, TRUE, TRUE, 'unisex', '2024-10-15'),
('00000000-0000-0000-0000-000000000107', 'Datejust 36', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000013', 9800, NULL, 'The archetype of the classic watch, the Datejust is one of the most recognizable and timeless watches ever made.', ARRAY['https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800'], '{"movement": "Automatic", "caseSize": "36mm", "caseMaterial": "Oystersteel & Yellow Gold", "dialColor": "Champagne", "strapMaterial": "Jubilee Bracelet", "waterResistance": "100m", "crystal": "Sapphire", "powerReserve": "70 hours"}'::jsonb, 4, 'ROL-DJ-001', FALSE, FALSE, FALSE, 'women', '2024-02-28'),
('00000000-0000-0000-0000-000000000108', 'Seamaster Aqua Terra', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000010', 6500, NULL, 'A versatile timepiece that bridges the gap between the elegance of dress watches and the performance of sports watches.', ARRAY['https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800'], '{"movement": "Automatic", "caseSize": "41mm", "caseMaterial": "Stainless Steel", "dialColor": "Green", "strapMaterial": "Stainless Steel Bracelet", "waterResistance": "150m", "crystal": "Sapphire", "powerReserve": "60 hours"}'::jsonb, 6, 'OME-AT-001', TRUE, TRUE, FALSE, 'men', '2024-11-10'),
('00000000-0000-0000-0000-000000000109', 'Monaco Chronograph', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000014', 7500, NULL, 'The iconic square-cased chronograph made famous by Steve McQueen in the film Le Mans.', ARRAY['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800'], '{"movement": "Automatic", "caseSize": "39mm", "caseMaterial": "Stainless Steel", "dialColor": "Blue", "strapMaterial": "Leather", "waterResistance": "100m", "crystal": "Sapphire", "powerReserve": "80 hours"}'::jsonb, 3, 'TAG-MON-001', FALSE, FALSE, FALSE, 'men', '2024-04-12'),
('00000000-0000-0000-0000-000000000110', 'Prospex Diver', '00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000012', 1200, 999, 'A professional-grade dive watch that combines durability with Japanese precision.', ARRAY['https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800'], '{"movement": "Automatic", "caseSize": "45mm", "caseMaterial": "Stainless Steel", "dialColor": "Black", "strapMaterial": "Silicone", "waterResistance": "200m", "crystal": "Hardlex", "powerReserve": "41 hours"}'::jsonb, 12, 'SEI-PRO-001', FALSE, FALSE, TRUE, 'men', '2024-05-20'),
('00000000-0000-0000-0000-000000000111', 'Calatrava', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000013', 28000, NULL, 'The epitome of the dress watch, representing pure elegance and timeless design.', ARRAY['https://images.unsplash.com/photo-1639037687665-a728f5b63a27?w=800'], '{"movement": "Automatic", "caseSize": "39mm", "caseMaterial": "18K White Gold", "dialColor": "Silver", "strapMaterial": "Alligator Leather", "waterResistance": "30m", "crystal": "Sapphire", "powerReserve": "45 hours"}'::jsonb, 2, 'PP-CAL-001', TRUE, FALSE, FALSE, 'men', '2024-01-25'),
('00000000-0000-0000-0000-000000000112', 'Royal Oak Offshore', '00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000011', 38000, NULL, 'The bold and robust evolution of the Royal Oak, designed for extreme sports and adventure.', ARRAY['https://images.unsplash.com/photo-1629276301820-0f3eedc29571?w=800'], '{"movement": "Automatic", "caseSize": "44mm", "caseMaterial": "Stainless Steel & Ceramic", "dialColor": "Black", "strapMaterial": "Rubber", "waterResistance": "100m", "crystal": "Sapphire", "powerReserve": "60 hours"}'::jsonb, 1, 'AP-ROO-001', FALSE, TRUE, FALSE, 'men', '2024-11-05')
ON CONFLICT (sku) DO NOTHING;

-- Insert default admin user (password: admin123 - should be hashed in production)
-- Note: In production, use proper password hashing (bcrypt, etc.)
INSERT INTO admin_users (id, email, password_hash, role) VALUES
('00000000-0000-0000-0000-000000000201', 'admin@chronos.com', '$2a$10$placeholder_hash_should_be_replaced', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Insert default homepage sections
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








