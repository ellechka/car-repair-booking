/* whole carshop database: tables, mock data and example queries
   replaces the old carshop database, only run it locally */

DROP DATABASE IF EXISTS carshop;

CREATE DATABASE carshop
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE carshop;

/* tables for accounts */

CREATE TABLE users (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,                                 -- unique user ID, automatically generated and incremented
  email         VARCHAR(255) NOT NULL,                                                      -- users email, must be unique, cant be empty
  password_hash VARCHAR(255) NOT NULL,                                                      -- bcrypt/argon2 hash, never the password
  name          VARCHAR(120) NOT NULL,                                                      -- first and last name, cant be empty
  phone         VARCHAR(40),                                                                -- users phone number, optional, can be empty
  role          ENUM('customer','employee','admin') NOT NULL DEFAULT 'customer',            -- user role, default is customer
  is_active     TINYINT(1) NOT NULL DEFAULT 1,                                              -- user account status, 1 for active, 0 for inactive
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,                                -- timestamp when user account was created
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,    -- timestamp when user account was last updated
  UNIQUE KEY uq_users_email (email)                                                        -- unique constraint on email to ensure no duplicates
) ENGINE=InnoDB;

CREATE TABLE vehicles (
  id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,                                 -- unique vehicle ID, automatically generated and incremented
  user_id    BIGINT UNSIGNED NOT NULL,                                                   -- foreign key referencing the user who owns the vehicle
  make       VARCHAR(60) NOT NULL,                                                       -- vehicle make, cant be empty
  model      VARCHAR(60) NOT NULL,                                                       -- vehicle model, cant be empty
  year       SMALLINT UNSIGNED,                                                          -- vehicle year, optional
  plate      VARCHAR(20),                                                                -- vehicle license plate, optional
  vin        VARCHAR(17),                                                                -- vehicle VIN, optional
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,                                -- timestamp when vehicle record was created
  FOREIGN KEY (user_id) REFERENCES users(id)                                             -- foreign key constraint to ensure that the user_id exists in the users table
) ENGINE=InnoDB;

/* tables for different repairservices */

CREATE TABLE services (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,          -- unique service ID, automatically generated and incremented
  name             VARCHAR(150) NOT NULL,                               -- service name, cant be empty
  description      TEXT,                                                -- service description, optional
  price_cents      INT UNSIGNED NOT NULL,                               -- price in cents, cant be negative
  duration_minutes SMALLINT UNSIGNED NOT NULL,                          -- duration in minutes, cant be zero or negative
  is_active        TINYINT(1) NOT NULL DEFAULT 1,                       -- service availability status, 1 for active, 0 for inactive
  image            VARCHAR(255) NULL,                                   -- filename of the service image in backend/uploads
  CONSTRAINT chk_services_duration CHECK (duration_minutes > 0)         -- ensure duration is positive
) ENGINE=InnoDB;

CREATE TABLE inquiries (
  id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type                ENUM('contact','repair') NOT NULL DEFAULT 'contact',                                          -- contact = Contact us page, repair = repair inquiry
  user_id             BIGINT UNSIGNED NULL,                                                                         -- NULL for guests
  guest_name          VARCHAR(120),                                                                                 -- customer name if no saved user
  guest_email         VARCHAR(255),                                                                                 -- customer email if no saved user
  guest_phone         VARCHAR(40),                                                                                  -- customer phone if no saved user
  subject             VARCHAR(150),                                                                                 -- short topic of the message, optional
  vehicle_id          BIGINT UNSIGNED NULL,                                                                         -- NULL if no saved vehicle
  vehicle_description VARCHAR(200),                                                                                 -- free text if no saved vehicle
  description         TEXT NOT NULL,                                                                                -- customer description of the issue, cant be empty
  status              ENUM('new','in_review','quoted','accepted','declined','closed') NOT NULL DEFAULT 'new',       -- inquiry status, default is new
  quoted_cents        INT UNSIGNED NULL,                                                                            -- price staff quoted, if any
  staff_notes         TEXT,                                                                                         -- internal notes and reply summary
  assigned_to         BIGINT UNSIGNED NULL,                                                                         -- staff member assigned to the inquiry, NULL if unassigned
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,                                                  -- timestamp when inquiry was created
  updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,                      -- timestamp when inquiry was last updated

  FOREIGN KEY (user_id)     REFERENCES users(id),                                                                   -- foreign key referencing the user who submitted the inquiry, NULL for guests
  FOREIGN KEY (vehicle_id)  REFERENCES vehicles(id),                                                                -- foreign key referencing the vehicle related to the inquiry, NULL if no saved vehicle
  FOREIGN KEY (assigned_to) REFERENCES users(id)                                                                    -- foreign key referencing the staff member assigned to the inquiry, NULL if unassigned
) ENGINE=InnoDB;

/* tables for bookings */

CREATE TABLE bookings (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,          -- unique booking ID, automatically generated and incremented
    user_id             BIGINT UNSIGNED,                                     -- foreign key referencing the user who made the booking
    guest_name          VARCHAR(120),                                        -- customer name if no saved user
    guest_email         VARCHAR(255),                                        -- customer email if no saved user
    guest_phone         VARCHAR(40),                                         -- customer phone if no saved user
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,         -- timestamp when booking was created
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- timestamp when booking was last updated

    FOREIGN KEY (user_id)    REFERENCES users(id),                           -- foreign key referencing the user who made the booking
    CONSTRAINT CHK_booking_details CHECK (User_id IS NOT NULL OR (guest_name IS NOT NULL AND guest_email IS NOT NULL AND guest_phone IS NOT NULL)) -- ensure either user_id is provided or all guest details are provided.
) ENGINE=InnoDB;

CREATE TABLE booking_items (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,          -- unique booking item ID, automatically generated and incremented
    booking_id          BIGINT UNSIGNED NOT NULL,                            -- foreign key referencing the booking
    service_id          BIGINT UNSIGNED NOT NULL,                            -- foreign key referencing the service being booked
    price_cents         INT UNSIGNED NOT NULL,                               -- price in cents, cant be negative
    vehicle_id          BIGINT UNSIGNED NULL,                                -- foreign key referencing the vehicle being serviced
    vehicle_description VARCHAR(200),                                        -- free text if no saved vehicle
    booking_time        DATETIME NOT NULL,                                   -- scheduled time for the booking, cant be empty
    customer_notes      TEXT,                                                -- customer notes for the booking, optional
    status              ENUM('scheduled','in_progress', 'completed','cancelled') NOT NULL DEFAULT 'scheduled', -- status of the booking item, default is scheduled
    bay                 TINYINT UNSIGNED NULL,                               -- bay number for the booking item. Null if not assigned yet.

    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,      -- foreign key referencing the booking, cascade delete if booking is deleted
    FOREIGN KEY (service_id) REFERENCES services(id),                        -- foreign key referencing the service being booked
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),                        -- foreign key referencing the vehicle being serviced

    CONSTRAINT CHK_vehicle_details CHECK (vehicle_id IS NOT NULL OR vehicle_description IS NOT NULL)       -- ensure either vehicle_id is provided or vehicle_description is provided.
) ENGINE=InnoDB;

CREATE INDEX idx_booking_time ON booking_items (booking_time);

/* closed days */

CREATE TABLE closed_days (
    date DATE PRIMARY KEY,
    reason VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)
    engine=InnoDB;

/* mock data */

-- password for everyone is Password123
INSERT INTO users (name, email, phone, password_hash, role, is_active) VALUES
  ('Olli Omistaja', 'admin@carshop.fi', '0401111111', '$2b$10$HxPs0b6iuovFLdbg8E7Kf.pKANRJCmWi3w9EcSyOsU1ZwQfCqjzT.', 'admin', 1),
  ('Matti Mekaanikko', 'matti@carshop.fi', '0402222222', '$2b$10$HxPs0b6iuovFLdbg8E7Kf.pKANRJCmWi3w9EcSyOsU1ZwQfCqjzT.', 'employee', 1),
  ('Liisa Korjaaja', 'liisa@carshop.fi', '0403333333', '$2b$10$HxPs0b6iuovFLdbg8E7Kf.pKANRJCmWi3w9EcSyOsU1ZwQfCqjzT.', 'employee', 1),
  ('Anna Asiakas', 'anna@example.com', '0504444444', '$2b$10$HxPs0b6iuovFLdbg8E7Kf.pKANRJCmWi3w9EcSyOsU1ZwQfCqjzT.', 'customer', 1),
  ('Pekka Virtanen', 'pekka@example.com', '0505555555', '$2b$10$HxPs0b6iuovFLdbg8E7Kf.pKANRJCmWi3w9EcSyOsU1ZwQfCqjzT.', 'customer', 1),
  ('Sara Nieminen', 'sara@example.com', NULL, '$2b$10$HxPs0b6iuovFLdbg8E7Kf.pKANRJCmWi3w9EcSyOsU1ZwQfCqjzT.', 'customer', 0);

INSERT INTO vehicles (user_id, make, model, year, plate, vin) VALUES
  (4, 'Toyota', 'Corolla', 2018, 'ABC-123', 'JTDKN3DU5A0123456'),
  (4, 'Volvo', 'V60', 2021, 'XYZ-789', 'YV1ZWBRD6M1234567'),
  (5, 'Skoda', 'Octavia', 2015, 'KLM-456', NULL),
  (6, 'Ford', 'Focus', 2019, 'FOO-321', NULL);

INSERT INTO services (name, description, price_cents, duration_minutes) VALUES
  ('Oil change', 'Engine oil and filter replacement', 8900, 45),
  ('Tire change', 'Seasonal tire change and balancing', 5900, 60),
  ('Brake check', 'Inspection of pads, discs and brake fluid', 4900, 30),
  ('Diagnostics', 'Computer diagnostics and error code reading', 6900, 45),
  ('AC service', 'Air conditioning check and refill', 9900, 60),
  ('Wheel alignment', 'Four-wheel alignment', 7900, 60);

INSERT INTO inquiries (type, user_id, guest_name, guest_email, guest_phone, subject, vehicle_id, vehicle_description, description, status, quoted_cents, staff_notes, assigned_to) VALUES
  ('contact', 4, NULL, NULL, NULL, 'Opening hours at Christmas', NULL, NULL, 'Are you open between Christmas and New Year?', 'new', NULL, NULL, NULL),
  ('contact', NULL, 'Jari Laine', 'jari@example.com', '0406666666', 'Electric cars', NULL, NULL, 'Do you service electric cars?', 'closed', NULL, 'Answered by email', 2),
  ('repair', 5, NULL, NULL, NULL, 'Noise when braking', 3, NULL, 'Squeaking noise when braking', 'quoted', 15900, 'Probably brake pads', 3),
  ('repair', NULL, 'Mikko Salo', 'mikko@example.com', '0407777777', 'Check engine light', NULL, 'Nissan Micra 2009', 'Check engine light came on yesterday', 'in_review', NULL, NULL, 2);

-- 2 of these are guest bookings
INSERT INTO bookings (user_id, guest_name, guest_email, guest_phone) VALUES
  (4, NULL, NULL, NULL),
  (4, NULL, NULL, NULL),
  (5, NULL, NULL, NULL),
  (NULL, 'Jari Laine', 'jari@example.com', '0406666666'),
  (5, NULL, NULL, NULL),
  (NULL, 'Mikko Salo', 'mikko@example.com', '0407777777');

-- booking 2 has two services
INSERT INTO booking_items (booking_id, service_id, price_cents, vehicle_id, vehicle_description, booking_time, customer_notes, status, bay) VALUES
  (1, 1, 8900, 1, NULL, '2026-12-02 09:00:00', NULL, 'completed', 1),
  (2, 2, 5900, 2, NULL, '2026-12-14 10:00:00', 'Winter tires are in the trunk', 'scheduled', NULL),
  (2, 3, 4900, 2, NULL, '2026-12-14 11:00:00', NULL, 'scheduled', NULL),
  (3, 4, 6900, 3, NULL, '2026-12-10 08:00:00', 'Engine light is on', 'in_progress', 2),
  (4, 5, 9900, NULL, 'Opel Astra 2012', '2026-12-15 13:00:00', NULL, 'scheduled', NULL),
  (5, 6, 7900, 3, NULL, '2026-12-03 14:00:00', NULL, 'cancelled', NULL),
  (6, 1, 8900, NULL, 'VW Passat 2010', '2026-12-16 09:00:00', NULL, 'scheduled', NULL);

INSERT INTO closed_days (date, reason) VALUES
  ('2026-12-31', 'New Year''s Eve'),
  ('2027-01-07', 'Staff training day');


/* queries */

-- jobs for one day (employee page)
SELECT bi.id, bi.booking_time,
  COALESCE(u.name, b.guest_name) AS customer_name,
  COALESCE(u.phone, b.guest_phone) AS customer_phone,
  s.name AS service_name,
  COALESCE(CONCAT(v.make, ' ', v.model, ' ', v.plate), bi.vehicle_description) AS vehicle,
  bi.bay, bi.status
FROM booking_items bi
JOIN bookings b ON b.id = bi.booking_id
JOIN services s ON s.id = bi.service_id
LEFT JOIN users u ON u.id = b.user_id
LEFT JOIN vehicles v ON v.id = bi.vehicle_id
WHERE DATE(bi.booking_time) = '2026-12-14'
ORDER BY bi.booking_time;

-- Anna's bookings (profile page)
SELECT b.id, s.name AS service_name, bi.booking_time, bi.status, bi.price_cents / 100 AS price_eur
FROM bookings b
JOIN booking_items bi ON bi.booking_id = b.id
JOIN services s ON s.id = bi.service_id
WHERE b.user_id = 4
ORDER BY bi.booking_time DESC;

-- jobs without a bay
SELECT bi.id, bi.booking_time, s.name AS service_name
FROM booking_items bi
JOIN services s ON s.id = bi.service_id
WHERE bi.bay IS NULL AND bi.status = 'scheduled'
ORDER BY bi.booking_time;

-- total price per booking
SELECT b.id, COUNT(bi.id) AS services, SUM(bi.price_cents) / 100 AS total_eur
FROM bookings b
JOIN booking_items bi ON bi.booking_id = b.id
GROUP BY b.id;

-- income from completed jobs per service
SELECT s.name, COUNT(*) AS jobs, SUM(bi.price_cents) / 100 AS income_eur
FROM booking_items bi
JOIN services s ON s.id = bi.service_id
WHERE bi.status = 'completed'
GROUP BY s.id, s.name;

-- new contact messages (admin page)
SELECT i.id, i.subject, i.description,
  COALESCE(u.name, i.guest_name) AS sender,
  COALESCE(u.email, i.guest_email) AS email
FROM inquiries i
LEFT JOIN users u ON u.id = i.user_id
WHERE i.type = 'contact' AND i.status = 'new';

-- who is handling which inquiry
SELECT i.id, i.subject, i.status, staff.name AS assigned_to
FROM inquiries i
LEFT JOIN users staff ON staff.id = i.assigned_to;

-- vehicles and owners
SELECT v.plate, v.make, v.model, u.name AS owner
FROM vehicles v
JOIN users u ON u.id = v.user_id;

-- is the shop closed on new year's eve
SELECT reason FROM closed_days WHERE date = '2026-12-31';


/* updates */

-- employee starts a job in bay 1
UPDATE booking_items SET bay = 1, status = 'in_progress' WHERE id = 2;

-- job done
UPDATE booking_items SET status = 'completed' WHERE id = 2;

-- make liisa an admin
UPDATE users SET role = 'admin' WHERE email = 'liisa@carshop.fi';

-- new price for oil change, old bookings keep the old price
UPDATE services SET price_cents = 9500 WHERE name = 'Oil change';

-- hide a service
UPDATE services SET is_active = 0 WHERE name = 'Wheel alignment';

-- answer a contact message
UPDATE inquiries SET status = 'closed', staff_notes = 'Answered by email', assigned_to = 1 WHERE id = 1;

-- change phone number
UPDATE users SET phone = '0509999999' WHERE id = 4;

SELECT id, status, bay FROM booking_items WHERE id = 2;
SELECT name, price_cents, is_active FROM services;


/* deletes */

-- booking_items get deleted too because of ON DELETE CASCADE
DELETE FROM bookings WHERE id = 6;
SELECT * FROM booking_items WHERE booking_id = 6;

-- open the shop again on 7.1.
DELETE FROM closed_days WHERE date = '2027-01-07';

-- sara's car, not used in any booking
DELETE FROM vehicles WHERE id = 4;

DELETE FROM inquiries WHERE id = 2;
