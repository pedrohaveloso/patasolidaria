-- PataSolidária · schema.sql
-- Recria o banco do zero. Atenção: apaga os dados que já existirem.

SET NAMES utf8mb4;
DROP DATABASE IF EXISTS patasolidaria;
CREATE DATABASE patasolidaria CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE patasolidaria;

CREATE TABLE app_user (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(100) NOT NULL UNIQUE,
  password_hash CHAR(60) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE donor (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(150) NOT NULL,
  email      VARCHAR(100) UNIQUE,
  phone      VARCHAR(20),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (TRIM(name) <> '')
);

CREATE TABLE category (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE supply (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name        VARCHAR(150) NOT NULL UNIQUE,
  unit        VARCHAR(20) NOT NULL DEFAULT 'unidade',
  FOREIGN KEY (category_id) REFERENCES category (id)
);

CREATE TABLE donation (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  donor_id   INT NOT NULL,
  donated_on DATE NOT NULL,
  notes      VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (donor_id) REFERENCES donor (id)
);

CREATE TABLE donation_supply (
  donation_id INT NOT NULL,
  supply_id   INT NOT NULL,
  quantity    INT NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (donation_id, supply_id),
  FOREIGN KEY (donation_id) REFERENCES donation (id) ON DELETE CASCADE,
  FOREIGN KEY (supply_id) REFERENCES supply (id)
);
