-- Nomadstay MySQL Seed Data
-- Ажиллуулах: mysql -u root -p nomadstay < seed.sql

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

TRUNCATE TABLE reviews;
TRUNCATE TABLE bookings;
TRUNCATE TABLE food_menu;
TRUNCATE TABLE rooms;
TRUNCATE TABLE users;

INSERT INTO rooms (name, name_en, description, price_per_night, image_url, capacity, size, amenities, category, available, images) VALUES
('Стандарт өрөө', 'Standard Room', 'Тансаг засалтай стандарт өрөө. Монголын уламжлалт хэв маягаар чимэглэсэн.', 150000, 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', 2, 28, '["WiFi","TV","Халуун ус","Агаарын хяналт"]', 'standard', 1, '[]'),
('Делюкс өрөө', 'Deluxe Room', 'Өргөн уудам делюкс өрөө. Хот болон уулын үзэмжтэй.', 250000, 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800', 2, 40, '["WiFi","TV","Халуун ус","Агаарын хяналт","Хувийн балкон"]', 'deluxe', 1, '[]'),
('Люкс апартмент', 'Suite Apartment', 'Тусдаа амрах өрөөтэй люкс апартмент. VIP үйлчилгээтэй.', 450000, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', 3, 65, '["WiFi","TV","Халуун ус","Агаарын хяналт","Ванн","Зочны өрөө"]', 'suite', 1, '[]'),
('Вилла', 'Private Villa', 'Хувийн вилла. Гэр бүл болон бүлгийн аяллыг хамгийн сайн угтана.', 850000, 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=800', 6, 120, '["WiFi","TV","Халуун ус","Агаарын хяналт","Хувийн цэцэрлэг","Бассейн","Гал тогоо"]', 'villa', 1, '[]');

INSERT INTO food_menu (name, name_en, description, price, image_url, category, available) VALUES
('Монгол өглөөний цай', 'Mongolian Breakfast', 'Уламжлалт цуйван, айраг, шинэ талх', 25000, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800', 'breakfast', 1),
('Хуушуур', 'Khuushuur', 'Хагарсан хонины мах бүхий шарсан гурилан хоол', 18000, 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800', 'lunch', 1),
('Цуйван', 'Tsuivan', 'Гараар хийсэн гоймон, үхрийн мах, хүнсний ногоотой', 22000, 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=800', 'lunch', 1),
('Монгол барбекю', 'Mongolian BBQ', 'Уламжлалт амтлагчтай хонины хавирга', 45000, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800', 'dinner', 1),
('Бууз', 'Buuz', 'Уртасган хонины мах бүхий уламжлалт Монгол хоол', 20000, 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=800', 'dinner', 1),
('Сүүтэй цай', 'Milk Tea', 'Уламжлалт Монгол давстай сүүтэй цай', 8000, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800', 'beverage', 1),
('Айраг', 'Airag', 'Уламжлалт гүүний исгэлэн сүү', 15000, 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800', 'beverage', 1),
('Жимсний таваг', 'Fruit Platter', 'Улирлын шинэ жимс', 20000, 'https://images.unsplash.com/photo-1519996529931-28324d5a630e?w=800', 'dessert', 1),
('Монгол бяслагтай бялуу', 'Mongolian Cheesecake', 'Арулын амттай гэрийн бялуу', 16000, 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800', 'dessert', 1);

INSERT INTO reviews (guest_name, country, rating, comment, room_name, stay_date) VALUES
('Рина Б.', 'Монгол', 5, 'Гайхалтай үйлчилгээ! Өрөө нь маш цэвэрхэн, тухтай байсан. Заавал дахин ирнэ.', 'Делюкс өрөө', '2026-03-15'),
('James Wilson', 'United Kingdom', 5, 'Absolutely breathtaking experience. The blend of Mongolian culture with modern luxury is perfect.', 'Люкс апартмент', '2026-02-28'),
('Yuki Tanaka', 'Japan', 4, 'Very comfortable stay. The staff were incredibly helpful and the food was delicious.', 'Стандарт өрөө', '2026-01-20');

-- Admin: admin@nomadstay.mn / admin123
INSERT INTO users (name, email, password_hash, role) VALUES
('Admin', 'admin@nomadstay.mn', '$2b$12$jqUKzPfRQh/q1tpFnmGDdugX7PTG3P9uGER2B.zkilTPQ8/LcYAWC', 'admin');
