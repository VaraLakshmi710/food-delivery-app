-- Food Delivery App - MySQL schema + sample data
CREATE DATABASE IF NOT EXISTS food_delivery;
USE food_delivery;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS restaurants;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  address VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE restaurants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  cuisine VARCHAR(80),
  rating DECIMAL(2,1) DEFAULT 4.0,
  delivery_time_min INT DEFAULT 30,
  image_url VARCHAR(255)
);

CREATE TABLE menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  restaurant_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(255),
  price DECIMAL(8,2) NOT NULL,
  is_veg TINYINT(1) DEFAULT 1,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  restaurant_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  address VARCHAR(255) NOT NULL,
  status ENUM('PLACED','PREPARING','OUT_FOR_DELIVERY','DELIVERED','CANCELLED') DEFAULT 'PLACED',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  menu_item_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

INSERT INTO restaurants (name, cuisine, rating, delivery_time_min, image_url) VALUES
('Spice Garden', 'North Indian', 4.4, 30, 'https://picsum.photos/seed/spice/400/250'),
('Biryani House', 'Hyderabadi', 4.6, 35, 'https://picsum.photos/seed/biryani/400/250'),
('Dosa Corner', 'South Indian', 4.3, 25, 'https://picsum.photos/seed/dosa/400/250'),
('Pizza Point', 'Italian', 4.1, 40, 'https://picsum.photos/seed/pizza/400/250');

INSERT INTO menu_items (restaurant_id, name, description, price, is_veg) VALUES
(1, 'Paneer Butter Masala', 'Creamy tomato gravy with paneer', 220.00, 1),
(1, 'Butter Naan', 'Soft tandoor naan', 40.00, 1),
(1, 'Chicken Curry', 'Home-style chicken curry', 260.00, 0),
(2, 'Chicken Dum Biryani', 'Slow-cooked basmati biryani', 280.00, 0),
(2, 'Veg Biryani', 'Aromatic vegetable biryani', 200.00, 1),
(2, 'Mirchi Ka Salan', 'Spicy peanut-chilli curry', 80.00, 1),
(3, 'Masala Dosa', 'Crispy dosa with potato filling', 90.00, 1),
(3, 'Idli (3 pcs)', 'Steamed rice cakes with chutney', 60.00, 1),
(3, 'Filter Coffee', 'South Indian filter coffee', 40.00, 1),
(4, 'Margherita Pizza', 'Classic cheese pizza', 249.00, 1),
(4, 'Pepperoni Pizza', 'Loaded with pepperoni', 349.00, 0),
(4, 'Garlic Bread', 'Toasted garlic bread', 119.00, 1);
