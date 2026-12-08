CREATE TABLE closed_days (
    date DATE PRIMARY KEY,
    reason VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)
    engine=InnoDB;
