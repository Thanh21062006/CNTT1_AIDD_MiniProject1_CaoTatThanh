# Đặc tả: Chương trình quản lý thư viện câu lạc bộ đọc sách

Người duyệt: Cao Tất Thành · Trạng thái: đã duyệt

## User story

Là chị Ngọc phụ trách thư viện câu lạc bộ đọc sách, mình muốn có chương trình dòng lệnh để quản lý mượn trả, theo dõi sách quá hạn và tìm nhanh sách theo tên hoặc tác giả (không dấu, không phân biệt hoa thường), để không phải dò sổ tay từng dòng khi các bạn hỏi sách hoặc kiểm tra cuối tuần.

## Các cách đã cân nhắc

- **Cách 1 (đề xuất, đã chọn):** Thêm lệnh `find <từ khóa>` tìm chuỗi con không dấu, không phân biệt hoa thường trên cả tên sách (`name`) và tác giả (`author`), giữ nguyên định dạng dòng như lệnh `books` để hiển thị luôn số bản còn (`còn <số bản còn>/<số bản>`).
- **Cách 2:** Tách hai lệnh riêng `find-title` và `find-author`. Không chọn vì người dùng phải nhớ hai lệnh, trái với mong muốn gõ một chữ là ra.

## Tiêu chí chấp nhận

### Lệnh hợp đồng (`books`, `borrow`, `return`, `overdue`)

1. Xem danh sách sách: chạy `node scripts/try.js books` → in đủ 8 đầu sách theo thứ tự, dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ (hạn trả 14 ngày, mã viết thường): chạy `node scripts/try.js borrow s03 bd05` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách khi thiếu tham số: chạy `node scripts/try.js borrow S03` → in lỗi `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
4. Mượn sách khi không có sách (ưu tiên kiểm tra trước mã bạn đọc): chạy `node scripts/try.js borrow s99 bd09` → in lỗi `Không có sách s99` → mã thoát 1.
5. Mượn sách khi không có bạn đọc: chạy `node scripts/try.js borrow S01 bd09` → in lỗi `Không có bạn đọc bd09` → mã thoát 1.
6. Mượn sách khi bạn đọc có phiếu quá hạn: chạy `node scripts/try.js borrow S01 BD04` → in lỗi `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
7. Mượn sách khi bạn đọc đang giữ đủ 3 cuốn: chạy `node scripts/try.js borrow S01 BD03` → in lỗi `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
8. Mượn sách khi hết bản: chạy `node scripts/try.js borrow S02 BD05` → in lỗi `Sách S02 đã hết bản` → mã thoát 1.
9. Trả sách đúng hạn: chạy `node scripts/try.js return pm004` → in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
10. Trả sách trễ hạn: chạy `node scripts/try.js return PM003` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
11. Trả phiếu đã trả trước đó: chạy `node scripts/try.js return PM001` → in lỗi `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
12. Xem phiếu quá hạn (sắp xếp hạn sớm trước, hạn đúng hôm nay không tính quá hạn): chạy `node scripts/try.js overdue` → in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.

### Lệnh mới (`find`)

13. Tìm sách theo chủ đề không dấu, chữ thường: chạy `node scripts/try.js find mang` → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
14. Tìm sách theo tên tác giả không dấu, chữ thường: chạy `node scripts/try.js find hung` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
15. Tìm sách không có kết quả khớp: chạy `node scripts/try.js find python` → in `Không tìm thấy sách với từ khóa "python"` → mã thoát 0.
16. Tìm sách khi thiếu từ khóa: chạy `node scripts/try.js find` → in lỗi `Cách dùng: node src/app.js find <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không hỗ trợ thêm sách mới, sửa tên sách hay thêm bạn đọc qua dòng lệnh (chị Ngọc tự sửa tệp JSON).
- Không phân trang, sắp xếp nâng cao kết quả tìm kiếm hay tìm kiếm mờ (fuzzy search).
- Không quản lý tiền phạt hay gửi thông báo nhắc hạn tự động.
