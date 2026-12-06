-- Telugu Aromas Smart QR Restaurant System - MySQL Schema

CREATE TABLE IF NOT EXISTS admin (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(40) NOT NULL DEFAULT 'ROLE_ADMIN',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS food_category (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    display_order INT NOT NULL DEFAULT 0,
    description VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS food_item (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT NOT NULL,
    name VARCHAR(140) NOT NULL,
    tagline VARCHAR(255) DEFAULT 'Freshly prepared Andhra favourite.',
    description TEXT,
    food_components TEXT,
    prep_time_minutes INT NOT NULL DEFAULT 10,
    dietary_type VARCHAR(20) NOT NULL DEFAULT 'VEG',
    available BOOLEAN NOT NULL DEFAULT TRUE,
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    is_today_special BOOLEAN NOT NULL DEFAULT FALSE,
    is_andhra_special BOOLEAN NOT NULL DEFAULT FALSE,
    image_path VARCHAR(500),
    ingredients_note VARCHAR(255) DEFAULT 'Sample ingredients (editable by restaurant admin)',
    nutrition_note VARCHAR(255) DEFAULT 'Estimated nutrition per Single Pack serving (editable by restaurant admin)',
    calories_kcal INT NOT NULL DEFAULT 350,
    protein_grams DECIMAL(6, 1) NOT NULL DEFAULT 9.0,
    carbs_grams DECIMAL(6, 1) NOT NULL DEFAULT 48.0,
    fats_grams DECIMAL(6, 1) NOT NULL DEFAULT 12.0,
    sugar_grams DECIMAL(6, 1) NOT NULL DEFAULT 3.0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_food_category FOREIGN KEY (category_id) REFERENCES food_category(id)
);

CREATE TABLE IF NOT EXISTS food_ingredients (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    food_item_id BIGINT NOT NULL,
    ingredient_name VARCHAR(120) NOT NULL,
    is_sample BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_ingredient_food FOREIGN KEY (food_item_id) REFERENCES food_item(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS food_variants (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    food_item_id BIGINT NOT NULL,
    portion_type VARCHAR(20) NOT NULL,
    price DECIMAL(10, 2) NULL,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_food_portion UNIQUE (food_item_id, portion_type),
    CONSTRAINT fk_variant_food FOREIGN KEY (food_item_id) REFERENCES food_item(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS restaurant_table (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    table_number INT NOT NULL UNIQUE,
    table_code VARCHAR(16) NOT NULL UNIQUE,
    seating_capacity INT NOT NULL DEFAULT 4,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS customer_order (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(32) NOT NULL UNIQUE,
    table_id BIGINT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    estimated_prep_minutes INT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ORDER_RECEIVED',
    customer_notes VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_table FOREIGN KEY (table_id) REFERENCES restaurant_table(id)
);

CREATE TABLE IF NOT EXISTS order_item (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    food_item_id BIGINT NOT NULL,
    portion_type VARCHAR(20) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    line_total DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_order_item_order FOREIGN KEY (order_id) REFERENCES customer_order(id) ON DELETE CASCADE,
    CONSTRAINT fk_order_item_food FOREIGN KEY (food_item_id) REFERENCES food_item(id)
);

CREATE TABLE IF NOT EXISTS payment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL UNIQUE,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(32) NOT NULL DEFAULT 'UPI_QR',
    payment_status VARCHAR(32) NOT NULL DEFAULT 'UNPAID',
    customer_utr VARCHAR(64),
    customer_reported_amount DECIMAL(10, 2),
    verified_amount DECIMAL(10, 2),
    mismatch_reason VARCHAR(400),
    gateway_reference VARCHAR(120),
    verified_by_admin VARCHAR(64),
    verified_at TIMESTAMP NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_order FOREIGN KEY (order_id) REFERENCES customer_order(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS restaurant_settings (
    id BIGINT PRIMARY KEY,
    restaurant_name VARCHAR(140) NOT NULL,
    outlet_name VARCHAR(120),
    address VARCHAR(400),
    contact_number VARCHAR(40),
    opening_hours VARCHAR(140),
    upi_instructions VARCHAR(500),
    upi_qr_image_path VARCHAR(500),
    upi_vpa VARCHAR(140),
    upi_merchant_name VARCHAR(140),
    logo_image_path VARCHAR(500)
);
