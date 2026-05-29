-- Creates one schema per service inside the single shared MySQL instance.
-- Hibernate (ddl-auto=update) creates the tables on first start of each service.
CREATE DATABASE IF NOT EXISTS auth_db;
CREATE DATABASE IF NOT EXISTS inventory_db;
CREATE DATABASE IF NOT EXISTS order_db;
CREATE DATABASE IF NOT EXISTS payment_db;
