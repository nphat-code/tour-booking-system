-- =====================================================================
-- SEED DỮ LIỆU PHONG PHÚ CHO HỆ THỐNG VIETWANDER (DEMO & BÁO CÁO)
-- Chạy an toàn ngay cả khi các Spring Boot services đang mở kết nối
-- =====================================================================

-- 1. USER_DB: 1 Admin + 3 Thành viên mẫu
\c user_db;

TRUNCATE TABLE users RESTART IDENTITY CASCADE;

INSERT INTO users (email, password, full_name, phone, role, is_active, created_at) VALUES
('admin@tourapp.com', '$2a$10$vhymE82e9KuoElc0eosqcu2NLYg12O6GKm936WGHqOR.eKaymKqzu', 'Quản Trị Viên', '0901234567', 'ADMIN', TRUE, '2026-01-05 09:00:00'),
('minh.nguyen@vietwander.vn', '$2a$10$.FiBO1BjiW7Gb888iYd67.CN6rpKh08A4j.SSJLlOxp7CF8PeS75G', 'Nguyễn Nhật Minh', '0912345678', 'MEMBER', TRUE, '2026-02-12 10:30:00'),
('lan.tran@vietwander.vn', '$2a$10$.FiBO1BjiW7Gb888iYd67.CN6rpKh08A4j.SSJLlOxp7CF8PeS75G', 'Trần Phương Lan', '0987654321', 'MEMBER', TRUE, '2026-03-18 14:15:00'),
('huy.le@vietwander.vn', '$2a$10$.FiBO1BjiW7Gb888iYd67.CN6rpKh08A4j.SSJLlOxp7CF8PeS75G', 'Lê Gia Huy', '0938112233', 'MEMBER', TRUE, '2026-05-20 08:45:00');

-- 2. TOUR_DB: 8 Điểm đến + 12 Tour + Gallery ảnh + Lịch trình từng ngày + 12 Đánh giá
\c tour_db;

TRUNCATE TABLE reviews, tour_schedules, tour_images, tours, destinations RESTART IDENTITY CASCADE;

INSERT INTO destinations (name, description, image_url) VALUES
('Đà Nẵng', 'Thành phố biển năng động với bãi biển Mỹ Khê, bán đảo Sơn Trà và Cầu Vàng Bà Nà Hills.', '/uploads/danang.jpg'),
('Phú Quốc', 'Đảo ngọc phương Nam với bãi Sao cát trắng, quần đảo An Thới và hoàng hôn rực rỡ.', '/uploads/phuquoc.jpg'),
('Hà Giang', 'Cao nguyên đá Đồng Văn hùng vĩ, đèo Mã Pí Lèng huyền thoại và sông Nho Quế xanh ngọc.', '/uploads/hagiang.jpg'),
('Hạ Long', 'Di sản thiên nhiên thế giới với hàng nghìn đảo đá vôi kỳ vĩ và trải nghiệm du thuyền 5 sao.', '/uploads/halong.jpg'),
('Đà Lạt', 'Thành phố ngàn hoa ẩn mình giữa rừng thông sương sớm, hồ Tuyền Lâm và những nông trại cà phê.', '/uploads/dalat.jpg'),
('Sapa', 'Thị trấn trong mây bên dãy Hoàng Liên Sơn, ruộng bậc thang Mường Hoa và đỉnh Fansipan.', '/uploads/sapa.jpg'),
('Nha Trang', 'Vịnh biển đẹp hàng đầu thế giới với đảo Hòn Mun, lặn ngắm san hô và hải sản tươi sống.', '/uploads/nhatrang.jpg'),
('Huế - Hội An', 'Hành trình di sản miền Trung qua Kinh thành Huế trầm mặc và phố cổ Hội An lung linh đèn lồng.', '/uploads/hoian.jpg');

INSERT INTO tours (title, description, destination_id, duration_days, max_participants, price_adult, price_child, thumbnail_url, start_date, end_date, is_active) VALUES
('Đà Nẵng - Bà Nà Hills - Phố Cổ Hội An 3N2Đ', 'Trọn vẹn tinh hoa miền Trung: check-in Cầu Vàng giữa mây trời Bà Nà, tắm biển Mỹ Khê và thả hoa đăng trên sông Hoài.', 1, 3, 24, 3890000, 2650000, '/uploads/danang.jpg', CURRENT_DATE + 7, CURRENT_DATE + 9, TRUE),
('Nghỉ Dưỡng Đảo Ngọc Phú Quốc - Quần Đảo An Thới 4N3Đ', 'Khám phá 4 đảo đẹp nhất Nam đảo bằng cano cao tốc, đi cáp treo Hòn Thơm vượt biển và thưởng thức tiệc hoàng hôn Sunset Sanato.', 2, 4, 20, 5690000, 3950000, '/uploads/phuquoc.jpg', CURRENT_DATE + 10, CURRENT_DATE + 13, TRUE),
('Chinh Phục Cao Nguyên Đá Hà Giang - Sông Nho Quế 3N2Đ', 'Hành trình qua Cổng Trời Quản Bạ, Dinh Vua Mèo, Cột Cờ Lũng Cú cực Bắc và đi thuyền qua hẻm vực Tu Sản hùng vĩ.', 3, 3, 16, 3490000, 2490000, '/uploads/hagiang.jpg', CURRENT_DATE + 12, CURRENT_DATE + 14, TRUE),
('Du Thuyền 5 Sao Vịnh Hạ Long - Hang Sửng Sốt 2N1Đ', 'Trải nghiệm nghỉ đêm giữa lòng kỳ quan trên du thuyền sang trọng, chèo kayak hang Luồn và lớp học nấu ăn trên boong tàu.', 4, 2, 18, 4250000, 2990000, '/uploads/halong.jpg', CURRENT_DATE + 6, CURRENT_DATE + 7, TRUE),
('Đà Lạt Săn Mây Cầu Đất - Rừng Thông & Cà Phê 3N2Đ', 'Đón bình minh trên đồi chè Cầu Đất, chèo SUP hồ Tuyền Lâm, thưởng thức lẩu gà lá é và không gian cà phê acoustic ấm cúng.', 5, 3, 22, 2890000, 1990000, '/uploads/dalat.jpg', CURRENT_DATE + 8, CURRENT_DATE + 10, TRUE),
('Sapa Nóc Nhà Đông Dương Fansipan - Bản Cát Cát 3N2Đ', 'Chinh phục đỉnh Fansipan 3.143m bằng cáp treo, dạo bước bản Cát Cát tìm hiểu văn hóa H''Mông và thưởng thức cá hồi Sapa.', 6, 3, 20, 3290000, 2290000, '/uploads/sapa.jpg', CURRENT_DATE + 14, CURRENT_DATE + 16, TRUE),
('Nha Trang Thiên Đường Biển Đảo - Lặn San Hô Hòn Mun 3N2Đ', 'Khám phá vịnh Nha Trang xanh biếc, lặn ngắm san hô khu bảo tồn Hòn Mun, tắm bùn khoáng nóng và vui chơi VinWonders.', 7, 3, 25, 3590000, 2490000, '/uploads/nhatrang.jpg', CURRENT_DATE + 11, CURRENT_DATE + 13, TRUE),
('Con Đường Di Sản Huế - Đèo Hải Vân - Hội An 4N3Đ', 'Hành trình văn hóa sâu lắng: Đại Nội Huế, chùa Thiên Mụ, cung đèo Hải Vân đẹp nhất Việt Nam và phố cổ Hội An cổ kính.', 8, 4, 20, 4490000, 3150000, '/uploads/hoian.jpg', CURRENT_DATE + 15, CURRENT_DATE + 18, TRUE),
('Phú Quốc Grand World & VinWonders Gia Đình 3N2Đ', 'Lịch trình nhẹ nhàng dành riêng cho gia đình có trẻ nhỏ: công viên chủ đề VinWonders, Safari bán hoang dã và show Tinh Hoa Việt Nam.', 2, 3, 24, 4950000, 3450000, '/uploads/phuquoc.jpg', CURRENT_DATE + 18, CURRENT_DATE + 20, TRUE),
('Đà Nẵng - Cù Lao Chàm - Rừng Dừa Bảy Mẫu 2N1Đ', 'Chuyến đi cuối tuần gọn nhẹ: đi thuyền thúng rừng dừa Bảy Mẫu, lặn ngắm san hô Cù Lao Chàm và thưởng thức mì Quảng chuẩn vị.', 1, 2, 20, 2390000, 1690000, '/uploads/danang.jpg', CURRENT_DATE + 5, CURRENT_DATE + 6, TRUE),
('Hà Giang - Cao Bằng - Thác Bản Giốc 5N4Đ', 'Cung đường Đông Bắc ngoạn mục kết nối cao nguyên đá Đồng Văn với thác Bản Giốc hùng vĩ và hồ Ba Bể thơ mộng.', 3, 5, 14, 6890000, 4890000, '/uploads/hagiang.jpg', CURRENT_DATE + 20, CURRENT_DATE + 24, TRUE),
('Đà Lạt Retreat & Glamping Rừng Thông 2N1Đ', 'Tạm rời phố thị để cắm trại glamping cao cấp giữa đồi thông, tiệc BBQ lửa trại tối và ngắm bình minh trong sương.', 5, 2, 16, 2290000, 1590000, '/uploads/dalat.jpg', CURRENT_DATE + 9, CURRENT_DATE + 10, TRUE);

-- Gallery ảnh bổ sung cho các tour tiêu biểu
INSERT INTO tour_images (tour_id, image_url, caption, sort_order) VALUES
(1, '/uploads/hoian.jpg', 'Phố cổ Hội An về đêm', 1),
(1, '/uploads/nhatrang.jpg', 'Biển miền Trung xanh mát', 2),
(2, '/uploads/nhatrang.jpg', 'Bãi biển cát trắng đảo ngọc', 1),
(2, '/uploads/halong.jpg', 'Du ngoạn trên biển', 2),
(3, '/uploads/sapa.jpg', 'Núi non hùng vĩ phía Bắc', 1),
(4, '/uploads/phuquoc.jpg', 'Thư giãn giữa biển xanh', 1),
(5, '/uploads/sapa.jpg', 'Sương sớm vùng cao', 1);

-- Lịch trình chi tiết từng ngày
INSERT INTO tour_schedules (tour_id, day_number, title, description) VALUES
(1, 1, 'Đón sân bay Đà Nẵng - Bán đảo Sơn Trà - Phố cổ Hội An', 'Xe đón đoàn tại sân bay Đà Nẵng, dùng bữa trưa đặc sản bánh tráng thịt heo. Chiều viếng chùa Linh Ứng Sơn Trà, sau đó di chuyển vào phố cổ Hội An dạo bộ và thả hoa đăng.'),
(1, 2, 'Bà Nà Hills - Cầu Vàng - Làng Pháp', 'Lên cáp treo Bà Nà Hills đạt kỷ lục thế giới, check-in Cầu Vàng, vườn hoa Le Jardin D''Amour, hầm rượu Debay và thưởng thức buffet trưa quốc tế.'),
(1, 3, 'Tắm biển Mỹ Khê - Chợ Hàn - Tiễn sân bay', 'Tự do tắm biển Mỹ Khê buổi sáng, mua đặc sản miền Trung tại chợ Hàn. Xe tiễn đoàn ra sân bay Đà Nẵng, kết thúc hành trình.'),

(2, 1, 'Chào đón tại Phú Quốc - Làng chài Hàm Ninh - Sunset Sanato', 'Đón khách tại sân bay Phú Quốc, nhận phòng resort. Chiều tham quan làng chài Hàm Ninh, ngắm hoàng hôn tại Sunset Sanato và thưởng thức hải sản.'),
(2, 2, 'Tour 4 Đảo An Thới - Cáp treo Hòn Thơm', 'Lên cano cao tốc khám phá Hòn Móng Tay, Hòn Gầm Ghì, lặn ngắm san hô tự nhiên và trải nghiệm cáp treo 3 dây vượt biển dài nhất thế giới.'),
(2, 3, 'Grand World - Thành phố không ngủ', 'Tự do nghỉ dưỡng tại resort, chiều khám phá dòng sông Venice tại Grand World, xem show nhạc nước buổi tối.'),
(2, 4, 'Nhà thùng nước mắm - Vườn tiêu - Tiễn sân bay', 'Tham quan cơ sở sản xuất nước mắm truyền thống và vườn tiêu Phú Quốc trước khi ra sân bay.'),

(3, 1, 'TP. Hà Giang - Cổng Trời Quản Bạ - Phố cổ Đồng Văn', 'Khởi hành theo Quốc lộ 4C, dừng chân ngắm Núi Đôi Cô Tiên, dốc Thẩm Mã và tham quan Dinh thự Vua Mèo.'),
(3, 2, 'Cột Cờ Lũng Cú - Đèo Mã Pí Lèng - Du thuyền Sông Nho Quế', 'Chinh phục điểm cực Bắc Tổ quốc Lũng Cú, vượt đèo Mã Pí Lèng và đi thuyền ngắm hẻm vực Tu Sản sâu nhất Đông Nam Á.'),
(3, 3, 'Chợ phiên vùng cao - Trở về Hà Giang', 'Ghé thăm chợ phiên địa phương, mua mật ong bạc hà và trở về điểm xuất phát.'),

(4, 1, 'Lên du thuyền 5 sao - Hang Sửng Sốt - Chèo Kayak', 'Làm thủ tục lên du thuyền tại cảng Tuần Châu, ăn trưa giữa vịnh. Chiều khám phá Hang Sửng Sốt và chèo kayak qua Hang Luồn. Tối tiệc BBQ hải sản.'),
(4, 2, 'Tập Thái Cực Quyền - Đảo Ti Tốp - Trở về cảng', 'Đón bình minh trên boong tàu, leo đỉnh Ti Tốp ngắm toàn cảnh vịnh, dùng brunch và cập bến lúc 11:30.'),

(5, 1, 'Đà Lạt - Hồ Tuyền Lâm - Thiền Viện Trúc Lâm', 'Nhận phòng khách sạn trung tâm, chiều tham quan Thiền Viện Trúc Lâm, ngắm hoàng hôn hồ Tuyền Lâm và thưởng thức lẩu gà lá é.'),
(5, 2, 'Săn mây Cầu Đất - Nông trại cà phê - Phố đêm', 'Đón bình minh săn mây tại đồi chè Cầu Đất, trải nghiệm pha chế cà phê Arabica bản địa, tối dạo chợ đêm Đà Lạt.'),
(5, 3, 'Vườn hoa - Quán cà phê view rừng thông - Tiễn khách', 'Thư giãn tại tiệm cà phê sườn đồi, mua mứt dâu tây đặc sản và kết thúc hành trình.'),

(6, 1, 'Đến Sapa - Bản Cát Cát - Thác Tiên Sa', 'Check-in khách sạn, chiều đi bộ khám phá bản Cát Cát của người H''Mông, thưởng thức thắng cố và cá hồi Sapa.'),
(6, 2, 'Chinh phục đỉnh Fansipan 3.143m - Nhà thờ Đá', 'Đi tàu hỏa leo núi Mường Hoa và cáp treo chinh phục nóc nhà Đông Dương Fansipan.'),
(6, 3, 'Đỉnh Ô Quy Hồ - Mua sắm đặc sản - Về lại điểm đón', 'Check-in cổng trời Ô Quy Hồ, mua thịt trâu gác bếp và kết thúc chuyến đi.'),

(7, 1, 'Nha Trang - Tháp Bà Ponagar - Tắm bùn khoáng', 'Tham quan công trình kiến trúc Chăm cổ Tháp Bà Ponagar và thư giãn tắm bùn khoáng nóng I-Resort.'),
(7, 2, 'Vịnh Nha Trang - Lặn san hô Hòn Mun - Bãi Tranh', 'Đi tàu gỗ tham quan khu bảo tồn biển Hòn Mun, lặn ống thở ngắm san hô và dùng tiệc hải sản trên bè nổi.'),
(7, 3, 'Chợ Đầm - Chùa Long Sơn - Tiễn sân bay Cam Ranh', 'Viếng chùa Long Sơn, mua yến sào và đặc sản biển tại chợ Đầm.'),

(8, 1, 'Huế - Đại Nội Kinh Thành - Chùa Thiên Mụ', 'Khám phá Hoàng Thành Huế, nghe ca Huế trên sông Hương về đêm.'),
(8, 2, 'Lăng Khải Định - Lăng Tự Đức - Ẩm thực cố đô', 'Tham quan quần thể lăng tẩm triều Nguyễn và thưởng thức bún bò, bánh bèo nậm lọc.'),
(8, 3, 'Đèo Hải Vân - Lăng Cô - Phố cổ Hội An', 'Vượt cung đèo Hải Vân tuyệt đẹp sang Hội An, tự do dạo phố đèn lồng.'),
(8, 4, 'Hội An - Chợ địa phương - Tiễn sân bay Đà Nẵng', 'Thưởng thức cao lầu Hội An và tiễn đoàn ra sân bay Đà Nẵng.'),

(9, 1, 'Phú Quốc - Vinpearl Safari', 'Tham quan công viên chăm sóc và bảo tồn động vật bán hoang dã lớn nhất Việt Nam.'),
(9, 2, 'VinWonders - Grand World', 'Trọn ngày vui chơi tại công viên chủ đề VinWonders và thủy cung Cung Điện Hải Vương.'),
(9, 3, 'Nghỉ dưỡng biển - Tiễn sân bay', 'Tự do tắm biển buổi sáng và ra sân bay.'),

(10, 1, 'Đà Nẵng - Rừng Dừa Bảy Mẫu - Hội An', 'Trải nghiệm ngồi thuyền thúng múa thúng tại Rừng Dừa Bảy Mẫu, tối dạo phố cổ Hội An.'),
(10, 2, 'Cù Lao Chàm - Lặn san hô - Trở về Đà Nẵng', 'Đi cano ra đảo Cù Lao Chàm, lặn ngắm san hô Bãi Xếp và thưởng thức hải sản.'),

(11, 1, 'Hà Giang - Quản Bạ - Yên Minh', 'Khởi hành cung đường Đông Bắc, ngắm rừng thông Yên Minh.'),
(11, 2, 'Đồng Văn - Lũng Cú - Mã Pí Lèng', 'Check-in cực Bắc và đi thuyền sông Nho Quế.'),
(11, 3, 'Mèo Vạc - Cao Bằng', 'Di chuyển qua cung đèo 14 tầng Khau Cốc Chà sang Cao Bằng.'),
(11, 4, 'Thác Bản Giốc - Động Ngườm Ngao', 'Chiêm ngưỡng thác Bản Giốc hùng vĩ và thạch nhũ động Ngườm Ngao.'),
(11, 5, 'Cao Bằng - Hồ Ba Bể - Trở về', 'Dạo thuyền hồ Ba Bể xanh biếc và kết thúc hành trình.'),

(12, 1, 'Nhận lều Glamping - Tiệc BBQ lửa trại', 'Check-in khu cắm trại cao cấp giữa rừng thông Đà Lạt, tối thưởng thức BBQ nướng than hoa và nhạc acoustic.'),
(12, 2, 'Săn mây sáng sớm - Cà phê pha tay - Trở về', 'Ngắm bình minh ngay trước cửa lều, dùng bữa sáng nóng và trả lều.');

-- 12 Đánh giá thực tế
INSERT INTO reviews (tour_id, user_id, reviewer_name, rating, comment, created_at) VALUES
(1, 2, 'Nguyễn Nhật Minh', 5, 'Lịch trình sắp xếp rất hợp lý, không bị chạy show. Hướng dẫn viên nhiệt tình, buffet Bà Nà ngon xuất sắc!', '2026-06-15 19:20:00'),
(1, 3, 'Trần Phương Lan', 5, 'Phố cổ Hội An buổi tối cực kỳ đẹp. Gia đình mình có bé nhỏ đi rất thoải mái và an toàn.', '2026-08-22 21:05:00'),
(2, 2, 'Nguyễn Nhật Minh', 5, 'Cano 4 đảo chạy êm, nước biển An Thới trong vắt thấy tận đáy san hô. Resort gần biển rất sạch sẽ.', '2026-07-10 15:40:00'),
(2, 4, 'Lê Gia Huy', 4, 'Chuyến đi tuyệt vời, hải sản tươi ngon. Chỉ tiếc hôm đi cáp treo hơi nhiều mây một chút.', '2026-09-04 11:15:00'),
(3, 3, 'Trần Phương Lan', 5, 'Sông Nho Quế và đèo Mã Pí Lèng đẹp ngoài sức tưởng tượng! Tài xế lái xe đường đèo cực kỳ chắc tay.', '2026-10-12 18:30:00'),
(4, 4, 'Lê Gia Huy', 5, 'Du thuyền 5 sao phòng rất rộng, ban công nhìn thẳng ra vịnh Hạ Long. Đáng tiền từng đồng!', '2026-05-19 20:00:00'),
(5, 2, 'Nguyễn Nhật Minh', 5, 'Săn mây Cầu Đất thành công rực rỡ, sáng se lạnh uống cà phê nóng giữa đồi chè đúng chill.', '2026-04-28 09:50:00'),
(6, 3, 'Trần Phương Lan', 4, 'Lên Fansipan trời trong xanh, bản Cát Cát rất đẹp. Đồ ăn Tây Bắc đậm đà.', '2026-11-03 16:45:00'),
(7, 4, 'Lê Gia Huy', 5, 'Lặn ngắm san hô Hòn Mun rất thích, hướng dẫn viên chụp ảnh dưới nước cực có tâm.', '2026-07-25 14:20:00'),
(8, 2, 'Nguyễn Nhật Minh', 5, 'Cung đường Huế - Hải Vân - Hội An quá giàu cảm xúc. Ẩm thực Huế ăn món nào cũng mê.', '2026-09-18 17:10:00'),
(9, 3, 'Trần Phương Lan', 5, 'Các bé nhà mình mê tít Vinpearl Safari và thủy cung. Dịch vụ đón tiễn đúng giờ.', '2026-08-14 13:00:00'),
(10, 2, 'Nguyễn Nhật Minh', 5, 'Cano ra Cù Lao Chàm chạy rất êm, nước biển trong vắt, chiều đi thuyền thúng Rừng Dừa Bảy Mẫu vui hết nấc.', '2026-07-12 18:15:00'),
(10, 4, 'Lê Gia Huy', 4, 'Tour ngắn ngày 2N1Đ nhưng đi đủ điểm nổi bật, hải sản trưa trên đảo tươi và nhiều món.', '2026-08-03 20:40:00'),
(11, 2, 'Nguyễn Nhật Minh', 5, 'Cung đường Hà Giang - Cao Bằng quá hùng vĩ, thác Bản Giốc ngoài đời đẹp gấp mấy lần trong ảnh.', '2026-10-22 19:05:00'),
(11, 3, 'Trần Phương Lan', 5, 'Tài xế chạy đèo rất chắc tay, khách sạn sạch sẽ. Chuyến đi 5N4Đ đáng trải nghiệm nhất năm.', '2026-11-10 09:30:00'),
(12, 4, 'Lê Gia Huy', 5, 'Lều glamping ấm áp, sạch sẽ, BBQ buổi tối giữa rừng thông cực kỳ đáng nhớ.', '2026-11-20 10:30:00');

-- 3. BOOKING_DB: 14 Đơn đặt tour rải đều năm 2026 cho Dashboard Recharts & lịch sử Member
\c booking_db;

TRUNCATE TABLE bookings RESTART IDENTITY CASCADE;

INSERT INTO bookings (booking_code, user_id, tour_id, tour_title, tour_start_date, tour_thumbnail_url, num_adults, num_children, total_price, contact_name, contact_phone, contact_email, special_request, status, payment_method, payment_status, created_at) VALUES
('BK-20260115-001', 2, 5, 'Đà Lạt Săn Mây Cầu Đất - Rừng Thông & Cà Phê 3N2Đ', '2026-01-25', '/uploads/dalat.jpg', 2, 0, 5780000, 'Nguyễn Nhật Minh', '0912345678', 'minh.nguyen@vietwander.vn', 'Phòng tầng cao view đồi thông', 'COMPLETED', 'BANK_TRANSFER', 'PAID', '2026-01-15 10:20:00'),
('BK-20260220-001', 3, 4, 'Du Thuyền 5 Sao Vịnh Hạ Long - Hang Sửng Sốt 2N1Đ', '2026-03-02', '/uploads/halong.jpg', 2, 1, 11490000, 'Trần Phương Lan', '0987654321', 'lan.tran@vietwander.vn', 'Kỷ niệm ngày cưới', 'COMPLETED', 'MOMO', 'PAID', '2026-02-20 14:10:00'),
('BK-20260318-001', 4, 1, 'Đà Nẵng - Bà Nà Hills - Phố Cổ Hội An 3N2Đ', '2026-03-28', '/uploads/danang.jpg', 3, 0, 11670000, 'Lê Gia Huy', '0938112233', 'huy.le@vietwander.vn', NULL, 'COMPLETED', 'BANK_TRANSFER', 'PAID', '2026-03-18 09:05:00'),
('BK-20260412-001', 2, 2, 'Nghỉ Dưỡng Đảo Ngọc Phú Quốc - Quần Đảo An Thới 4N3Đ', '2026-04-28', '/uploads/phuquoc.jpg', 2, 1, 15330000, 'Nguyễn Nhật Minh', '0912345678', 'minh.nguyen@vietwander.vn', 'Đón tại sân bay Phú Quốc lúc 10h', 'COMPLETED', 'BANK_TRANSFER', 'PAID', '2026-04-12 16:40:00'),
('BK-20260508-001', 3, 7, 'Nha Trang Thiên Đường Biển Đảo - Lặn San Hô Hòn Mun 3N2Đ', '2026-05-20', '/uploads/nhatrang.jpg', 4, 0, 14360000, 'Trần Phương Lan', '0987654321', 'lan.tran@vietwander.vn', 'Cần 2 phòng đôi liền kề', 'COMPLETED', 'MOMO', 'PAID', '2026-05-08 11:30:00'),
('BK-20260610-001', 2, 1, 'Đà Nẵng - Bà Nà Hills - Phố Cổ Hội An 3N2Đ', '2026-06-22', '/uploads/danang.jpg', 2, 2, 13080000, 'Nguyễn Nhật Minh', '0912345678', 'minh.nguyen@vietwander.vn', 'Có 1 suất ăn chay', 'COMPLETED', 'BANK_TRANSFER', 'PAID', '2026-06-10 08:50:00'),
('BK-20260704-001', 4, 2, 'Nghỉ Dưỡng Đảo Ngọc Phú Quốc - Quần Đảo An Thới 4N3Đ', '2026-07-18', '/uploads/phuquoc.jpg', 3, 1, 21020000, 'Lê Gia Huy', '0938112233', 'huy.le@vietwander.vn', NULL, 'COMPLETED', 'BANK_TRANSFER', 'PAID', '2026-07-04 19:15:00'),
('BK-20260809-001', 3, 9, 'Phú Quốc Grand World & VinWonders Gia Đình 3N2Đ', '2026-08-20', '/uploads/phuquoc.jpg', 2, 2, 16800000, 'Trần Phương Lan', '0987654321', 'lan.tran@vietwander.vn', 'Có xe đẩy trẻ em', 'COMPLETED', 'MOMO', 'PAID', '2026-08-09 13:25:00'),
('BK-20260914-001', 2, 8, 'Con Đường Di Sản Huế - Đèo Hải Vân - Hội An 4N3Đ', '2026-09-25', '/uploads/hoian.jpg', 2, 0, 8980000, 'Nguyễn Nhật Minh', '0912345678', 'minh.nguyen@vietwander.vn', NULL, 'COMPLETED', 'CASH', 'PAID', '2026-09-14 15:00:00'),
('BK-20261005-001', 3, 3, 'Chinh Phục Cao Nguyên Đá Hà Giang - Sông Nho Quế 3N2Đ', '2026-10-16', '/uploads/hagiang.jpg', 4, 0, 13960000, 'Trần Phương Lan', '0987654321', 'lan.tran@vietwander.vn', 'Nhóm 4 bạn trẻ thích chụp ảnh', 'COMPLETED', 'BANK_TRANSFER', 'PAID', '2026-10-05 10:10:00'),
('BK-20261102-001', 4, 6, 'Sapa Nóc Nhà Đông Dương Fansipan - Bản Cát Cát 3N2Đ', '2026-11-15', '/uploads/sapa.jpg', 2, 0, 6580000, 'Lê Gia Huy', '0938112233', 'huy.le@vietwander.vn', NULL, 'CONFIRMED', 'MOMO', 'PAID', '2026-11-02 17:45:00'),
('BK-20261118-001', 2, 11, 'Hà Giang - Cao Bằng - Thác Bản Giốc 5N4Đ', '2026-12-26', '/uploads/hagiang.jpg', 2, 0, 13780000, 'Nguyễn Nhật Minh', '0912345678', 'minh.nguyen@vietwander.vn', 'Đặt ghế đầu xe', 'CONFIRMED', 'BANK_TRANSFER', 'PAID', '2026-11-18 12:00:00'),
('BK-20261204-001', 2, 1, 'Đà Nẵng - Bà Nà Hills - Phố Cổ Hội An 3N2Đ', CURRENT_DATE + 7, '/uploads/danang.jpg', 2, 1, 10430000, 'Nguyễn Nhật Minh', '0912345678', 'minh.nguyen@vietwander.vn', 'Ưu tiên phòng có ban công', 'PENDING', 'BANK_TRANSFER', 'UNPAID', '2026-12-04 09:30:00'),
('BK-20261205-001', 3, 12, 'Đà Lạt Retreat & Glamping Rừng Thông 2N1Đ', CURRENT_DATE + 9, '/uploads/dalat.jpg', 2, 0, 4580000, 'Trần Phương Lan', '0987654321', 'lan.tran@vietwander.vn', 'Đổi lịch bận công tác', 'CANCELLED', 'CASH', 'UNPAID', '2026-12-05 20:15:00');

