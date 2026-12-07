/* tables for bookings */

CREATE TABLE bookings (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,          -- unique booking ID, automatically generated and incremented
    user_id             BIGINT UNSIGNED,                                     -- foreign key referencing the user who made the booking
    guest_name          VARCHAR(120),                                         -- customer name if no saved user
    guest_email         VARCHAR(255),                                         -- customer email if no saved user
    guest_phone         VARCHAR(40),                                          -- customer phone if no saved user
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,        -- timestamp when booking was created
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
    bay              TINYINT UNSIGNED NULL,                                  -- bay number for the booking item. Null if not assigned yet.

    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,      -- foreign key referencing the booking, cascade delete if booking is deleted
    FOREIGN KEY (service_id) REFERENCES services(id),                        -- foreign key referencing the service being booked
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),                       -- foreign key referencing the vehicle being serviced

    CONSTRAINT CHK_vehicle_details CHECK (vehicle_id IS NOT NULL OR vehicle_description IS NOT NULL)       -- ensure either vehicle_id is provided or vehicle_description is provided.
) ENGINE=InnoDB;

CREATE INDEX idx_booking_time ON booking_items (booking_time);
