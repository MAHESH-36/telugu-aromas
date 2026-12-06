-- Telugu Aromas Initial Data (Chintal Outlet Verified Prices + Andhra Specialities)

INSERT IGNORE INTO restaurant_settings (id, restaurant_name, outlet_name, address, contact_number, opening_hours, upi_instructions)
VALUES (
    1,
    'TELUGU AROMAS',
    'Chintal Outlet',
    'Plot 14, Main Road, Chintal, Hyderabad, Telangana',
    '+91 40 2308 4500',
    'Daily 7:00 AM - 10:30 PM',
    'Scan our official restaurant UPI QR using any UPI app and tap Notify Staff so our cashier can verify your payment.'
);

INSERT IGNORE INTO food_category (id, name, display_order, description) VALUES
(1, 'Tiffins', 1, 'Traditional Andhra breakfast tiffins'),
(2, 'Dosas', 2, 'Crisp griddled dosas and roast specialities'),
(3, 'Idly & Vada', 3, 'Steamed idlies and crisp medu vadas'),
(4, 'Uttappam', 4, 'Thick homestyle uttappams'),
(5, 'Andhra Specialities', 5, 'Signature Andhra rice & regional delicacies'),
(6, 'Pulavs', 6, 'Aromatic Andhra pulavs'),
(7, 'Biryanis', 7, 'Slow-cooked handi biryanis'),
(8, 'Beverages', 8, 'South Indian filter coffee and coolers');

-- Verified Chintal Outlet Menu Items (Single Pack prices only; Double & Family packs independently configurable by Admin)
INSERT IGNORE INTO food_item (id, category_id, name, description, prep_time_minutes, dietary_type, available, is_popular, is_today_special, is_andhra_special) VALUES
(1, 2, 'Paneer Cheese Dosa', 'Crisp dosa filled with spiced paneer and melted cheese.', 12, 'VEG', TRUE, TRUE, TRUE, FALSE),
(2, 2, 'Masala Dosa', 'Classic golden dosa with seasoned potato masala.', 10, 'VEG', TRUE, TRUE, FALSE, FALSE),
(3, 2, 'Onion Ravva Dosa', 'Crisp semolina dosa studded with onions and cumin.', 12, 'VEG', TRUE, FALSE, FALSE, FALSE),
(4, 2, 'Ghee Karam Dosa', 'Andhra-style roast brushed with pure ghee and red chilli karam.', 10, 'VEG', TRUE, TRUE, TRUE, TRUE),
(5, 3, 'Ghee Karam Idly', 'Steamed fluffy idlies tossed in ghee and spicy Andhra podi.', 8, 'VEG', TRUE, TRUE, TRUE, TRUE),
(6, 1, 'Upma Pesarattu', 'Green moong crepe filled with hot semolina upma.', 12, 'VEG', TRUE, TRUE, FALSE, TRUE),
(7, 2, 'Paneer Dosa', 'Crisp dosa stuffed with masala-tossed paneer cubes.', 12, 'VEG', TRUE, FALSE, FALSE, FALSE),
(8, 2, 'Butter Masala Dosa', 'Butter-roasted dosa folded around classic potato masala.', 11, 'VEG', TRUE, FALSE, FALSE, FALSE),
(9, 2, 'Butter Dosa', 'Golden plain dosa finished with farm butter.', 8, 'VEG', TRUE, FALSE, FALSE, FALSE),
(10, 2, 'Set Dosa', 'Soft spongy stack of three homestyle dosas.', 10, 'VEG', TRUE, FALSE, FALSE, FALSE),
(11, 3, 'Tava Idly', 'Diced idlies pan-seared on iron tawa with Andhra spices.', 10, 'VEG', TRUE, FALSE, FALSE, FALSE),
(12, 4, 'Ragi Uttappam', 'Wholesome finger-millet uttappam topped with fresh veggies.', 12, 'VEG', TRUE, FALSE, FALSE, FALSE),
(13, 4, 'Uttappam', 'Thick griddle pancake topped with onions and chillies.', 11, 'VEG', TRUE, FALSE, FALSE, FALSE),
(14, 1, 'Onion Pesarattu', 'Crisp green gram dosa with chopped onions and ginger.', 10, 'VEG', TRUE, FALSE, FALSE, TRUE),
(15, 2, 'Masala Ragi Dosa', 'Nutritious finger-millet dosa with potato masala.', 12, 'VEG', TRUE, FALSE, FALSE, FALSE),
(16, 2, 'Schezwan Paneer Dosa', 'Fusion dosa layered with Schezwan sauce and paneer.', 12, 'VEG', TRUE, FALSE, FALSE, FALSE),
(17, 2, 'Schezwan Dosa', 'Spicy Schezwan-coated crisp dosa.', 10, 'VEG', TRUE, FALSE, FALSE, FALSE),
(18, 2, 'Masala Upma Dosa', 'Crisp dosa layered with ravva upma and potato masala.', 12, 'VEG', TRUE, FALSE, FALSE, FALSE),
(19, 1, 'Poori', 'Puffed wheat pooris served with spiced potato bhaji.', 10, 'VEG', TRUE, FALSE, FALSE, FALSE),
(20, 3, 'Sambar Idly', 'Soft steamed idlies soaked in hot drumstick sambar.', 7, 'VEG', TRUE, FALSE, FALSE, FALSE),
(21, 3, 'Dahi Vada', 'Tender lentil vadas soaked in tempered fresh curd.', 8, 'VEG', TRUE, FALSE, FALSE, FALSE),
(22, 2, 'Onion Ragi Dosa', 'Finger-millet dosa topped with red onions and coriander.', 11, 'VEG', TRUE, FALSE, FALSE, FALSE),
(23, 2, 'Upma Dosa', 'Crisp dosa wrapped over comforting spiced ravva upma.', 10, 'VEG', TRUE, FALSE, FALSE, FALSE),
(24, 1, 'Pongal', 'Warm ghee-tempered rice and moong dal pongal.', 8, 'VEG', TRUE, FALSE, FALSE, FALSE),
(25, 2, 'Onion Dosa', 'Crisp dosa topped with diced onions and chillies.', 9, 'VEG', TRUE, FALSE, FALSE, FALSE),
(26, 3, 'Tatte Idly', 'Large plate-steamed soft idly with chutney and sambar.', 8, 'VEG', TRUE, FALSE, FALSE, FALSE),
(27, 3, 'Vada', 'Golden crisp medu vada seasoned with black pepper.', 7, 'VEG', TRUE, TRUE, FALSE, FALSE),
-- Andhra Specialities & Beverages (Prices NULL until Admin sets them; never invented)
(28, 5, 'Chittimuthayalu Pulav', 'Fragrant short-grain Chittimuthayalu rice slow-cooked with Andhra spices.', 22, 'VEG', TRUE, TRUE, TRUE, TRUE),
(29, 5, 'Nalli Bokka Biryani', 'Slow-simmered Andhra marrow-bone mutton biryani.', 28, 'NON_VEG', TRUE, TRUE, TRUE, TRUE),
(30, 5, 'Soya Kheema Pulav', 'Spiced soya kheema layered with aromatic pulav rice.', 20, 'VEG', TRUE, FALSE, FALSE, TRUE),
(31, 7, 'Family-style Biryanis', 'Generous handi-style Andhra biryani crafted for table sharing.', 30, 'NON_VEG', TRUE, FALSE, FALSE, TRUE),
(32, 6, 'Family-style Pulavs', 'Festive Andhra pulav pot prepared fresh for family dining.', 25, 'VEG', TRUE, FALSE, FALSE, TRUE),
(33, 8, 'South Indian Filter Coffee', 'Brass-decoction filter coffee in traditional davara tumbler.', 5, 'VEG', TRUE, FALSE, FALSE, FALSE),
(34, 8, 'Andhra Spiced Buttermilk', 'Cooling churned buttermilk tempered with curry leaves and ginger.', 4, 'VEG', TRUE, FALSE, FALSE, FALSE);

-- Verified Chintal Prices for Single Pack; Double & Family Packs start NULL (Admin Configurable)
INSERT IGNORE INTO food_variants (food_item_id, portion_type, price) VALUES
(1, 'SINGLE', 100.00), (1, 'DOUBLE', NULL), (1, 'FAMILY', NULL),
(2, 'SINGLE', 81.60),  (2, 'DOUBLE', NULL), (2, 'FAMILY', NULL),
(3, 'SINGLE', 102.00), (3, 'DOUBLE', NULL), (3, 'FAMILY', NULL),
(4, 'SINGLE', 95.20),  (4, 'DOUBLE', NULL), (4, 'FAMILY', NULL),
(5, 'SINGLE', 88.40),  (5, 'DOUBLE', NULL), (5, 'FAMILY', NULL),
(6, 'SINGLE', 95.20),  (6, 'DOUBLE', NULL), (6, 'FAMILY', NULL),
(7, 'SINGLE', 108.80), (7, 'DOUBLE', NULL), (7, 'FAMILY', NULL),
(8, 'SINGLE', 108.80), (8, 'DOUBLE', NULL), (8, 'FAMILY', NULL),
(9, 'SINGLE', 102.00), (9, 'DOUBLE', NULL), (9, 'FAMILY', NULL),
(10, 'SINGLE', 81.60), (10, 'DOUBLE', NULL), (10, 'FAMILY', NULL),
(11, 'SINGLE', 102.00),(11, 'DOUBLE', NULL), (11, 'FAMILY', NULL),
(12, 'SINGLE', 108.80),(12, 'DOUBLE', NULL), (12, 'FAMILY', NULL),
(13, 'SINGLE', 95.20), (13, 'DOUBLE', NULL), (13, 'FAMILY', NULL),
(14, 'SINGLE', 81.60), (14, 'DOUBLE', NULL), (14, 'FAMILY', NULL),
(15, 'SINGLE', 102.00),(15, 'DOUBLE', NULL), (15, 'FAMILY', NULL),
(16, 'SINGLE', 90.00), (16, 'DOUBLE', NULL), (16, 'FAMILY', NULL),
(17, 'SINGLE', 95.20), (17, 'DOUBLE', NULL), (17, 'FAMILY', NULL),
(18, 'SINGLE', 102.00),(18, 'DOUBLE', NULL), (18, 'FAMILY', NULL),
(19, 'SINGLE', 65.00), (19, 'DOUBLE', NULL), (19, 'FAMILY', NULL),
(20, 'SINGLE', 81.60), (20, 'DOUBLE', NULL), (20, 'FAMILY', NULL),
(21, 'SINGLE', 75.00), (21, 'DOUBLE', NULL), (21, 'FAMILY', NULL),
(22, 'SINGLE', 88.40), (22, 'DOUBLE', NULL), (22, 'FAMILY', NULL),
(23, 'SINGLE', 88.40), (23, 'DOUBLE', NULL), (23, 'FAMILY', NULL),
(24, 'SINGLE', 60.00), (24, 'DOUBLE', NULL), (24, 'FAMILY', NULL),
(25, 'SINGLE', 74.80), (25, 'DOUBLE', NULL), (25, 'FAMILY', NULL),
(26, 'SINGLE', 68.00), (26, 'DOUBLE', NULL), (26, 'FAMILY', NULL),
(27, 'SINGLE', 60.00), (27, 'DOUBLE', NULL), (27, 'FAMILY', NULL),
(28, 'SINGLE', NULL),  (28, 'DOUBLE', NULL), (28, 'FAMILY', NULL),
(29, 'SINGLE', NULL),  (29, 'DOUBLE', NULL), (29, 'FAMILY', NULL),
(30, 'SINGLE', NULL),  (30, 'DOUBLE', NULL), (30, 'FAMILY', NULL),
(31, 'SINGLE', NULL),  (31, 'DOUBLE', NULL), (31, 'FAMILY', NULL),
(32, 'SINGLE', NULL),  (32, 'DOUBLE', NULL), (32, 'FAMILY', NULL),
(33, 'SINGLE', NULL),  (33, 'DOUBLE', NULL), (33, 'FAMILY', NULL),
(34, 'SINGLE', NULL),  (34, 'DOUBLE', NULL), (34, 'FAMILY', NULL);

-- Sample Editable Ingredients
INSERT IGNORE INTO food_ingredients (food_item_id, ingredient_name, is_sample) VALUES
(1, 'Fermented rice & urad batter', TRUE),
(1, 'Fresh grated paneer', TRUE),
(1, 'Melted cheese', TRUE),
(2, 'Rice & lentil batter', TRUE),
(2, 'Spiced potato masala', TRUE),
(4, 'Pure cow ghee', TRUE),
(4, 'Roasted Andhra red chilli karam', TRUE),
(28, 'Chittimuthayalu short-grain rice', TRUE),
(28, 'Whole garam masala & ghee', TRUE),
(29, 'Slow-cooked mutton shanks (nalli)', TRUE),
(29, 'Aged biryani rice & Andhra spice blend', TRUE);

-- Initial Restaurant Tables
INSERT IGNORE INTO restaurant_table (table_number, table_code, seating_capacity, active) VALUES
(1, 'T-01', 4, TRUE),
(2, 'T-02', 4, TRUE),
(3, 'T-03', 6, TRUE),
(4, 'T-04', 4, TRUE),
(5, 'T-05', 4, TRUE),
(6, 'T-06', 6, TRUE),
(7, 'T-07', 4, TRUE),
(8, 'T-08', 4, TRUE),
(9, 'T-09', 6, TRUE),
(10, 'T-10', 4, TRUE);
