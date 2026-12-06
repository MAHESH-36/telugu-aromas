# Telugu Aromas – Smart QR Restaurant Menu & Ordering System

Production-structured QR dining menu, dynamic cart, live order tracking, staff-verified UPI payment workflow, and restaurant management system for **TELUGU AROMAS** (Chintal Outlet).

---

## Architecture & Environment Note

This repository contains two cleanly separated deliverables:

1. **`/spring-boot-backend/` (Primary Production Backend & Thymeleaf App)**
   - **Backend**: Java 21, Spring Boot 3.4, Spring Web (MVC), Spring Data JPA, Spring Security (BCrypt + RBAC), Bean Validation, ZXing QR Generator
   - **Database**: MySQL (`DECIMAL(10,2)` / Java `BigDecimal` for all prices and totals)
   - **Templates & UI**: Thymeleaf, HTML5, CSS3, JavaScript, Bootstrap 5
   - **Tests**: JUnit 5 & Mockito (`src/test/java/...`)

2. **`/src/` (Live Interactive Frontend Prototype)**
   - Because Java/Maven and MySQL are not installed in the browser preview sandbox, the live preview on port `3000` runs a pure client-side React + TypeScript interactive prototype (persisting state in `localStorage`) rather than substituting another backend.

---

## Database Schema (MySQL)

Defined in `/spring-boot-backend/src/main/resources/schema.sql`:
- `admin` — Staff administrator accounts with BCrypt password hashes
- `food_category` — 8 categories (*Tiffins, Dosas, Idly & Vada, Uttappam, Andhra Specialities, Pulavs, Biryanis, Beverages*)
- `food_item` — Dishes, prep times, dietary type, availability, image path
- `food_ingredients` — Editable ingredients per dish
- `food_variants` — Independent `SINGLE`, `DOUBLE`, `FAMILY` portion prices (`DECIMAL(10,2)`, nullable)
- `restaurant_table` — Table numbers (`T-01`, `T-02`, ...) and seating capacity
- `customer_order` & `order_item` — Unique order codes, table mapping, statuses (`ORDER_RECEIVED` → `PREPARING` → `READY_TO_SERVE` → `SERVED` → `COMPLETED`)
- `payment` — Staff-verified UPI QR payments (`UNPAID` → `PENDING_VERIFICATION` → `VERIFIED`), extensible via `PaymentGatewayAdapter` for Razorpay
- `restaurant_settings` — Restaurant branding, hours, logo, and uploaded official UPI QR image

Initial verified Chintal outlet prices are seeded via `/spring-boot-backend/src/main/resources/data.sql`. Dishes without provided prices (*Chittimuthayalu Pulav, Nalli Bokka Biryani, Soya Kheema Pulav, Family-style Biryanis, Family-style Pulavs, Beverages*) start with `NULL` prices so managers can configure them in the Admin Dashboard without invented prices.

---

## Running the Spring Boot + MySQL Project Locally

### Prerequisites
- Java 21+
- Apache Maven 3.9+
- MySQL 8.0+

### 1. Create MySQL Database & User
```sql
CREATE DATABASE telugu_aromas_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'telugu_aromas_user'@'localhost' IDENTIFIED BY 'YOUR_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON telugu_aromas_db.* TO 'telugu_aromas_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Configure Environment Variables
```bash
export DB_HOST=localhost
export DB_PORT=3306
export DB_NAME=telugu_aromas_db
export DB_USER=telugu_aromas_user
export DB_PASSWORD=YOUR_STRONG_PASSWORD
export APP_URL=http://localhost:8080
export ADMIN_USERNAME=admin
export ADMIN_INITIAL_PASSWORD=YourSecureManagerPassword
```
*(If `ADMIN_INITIAL_PASSWORD` is omitted on first startup, Spring Boot generates a random bootstrap password and logs it once in the console.)*

### 3. Run Unit Tests & Start Server
```bash
cd spring-boot-backend
mvn test
mvn spring-boot:run
```
- Customer QR Menu (Table 5): `http://localhost:8080/menu?table=5`
- Admin Login: `http://localhost:8080/admin/login`

---

## Deploying Online

1. Provision a managed MySQL 8 instance (e.g., AWS RDS, Cloud SQL, Railway, or DigitalOcean Managed MySQL).
2. Build the production JAR:
   ```bash
   cd spring-boot-backend
   mvn clean package -DskipTests
   ```
3. Deploy `target/telugu-aromas-qr-menu-1.0.0.jar` to Render, Railway, AWS Elastic Beanstalk, or Google Cloud Run with `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `APP_URL=https://yourrestaurant.com`, and `SQL_INIT_MODE=never` (after initial schema migration).
4. Mount a persistent volume at `UPLOAD_DIR` (or switch `FileStorageService` to S3/Cloud Storage) so uploaded food images and the restaurant's official UPI QR image persist across restarts.
5. Open `/admin/dashboard` → **Table QR Codes** to download printable PNG QR codes for every table.
