# Quy ước repo thư viện sách

## Lệnh

- Chạy bộ test hợp đồng: `npm test`
- Chạy thử app trên bản sao dữ liệu: `node scripts/try.js books`
- Chạy thử nhiều lệnh nối tiếp: `node scripts/try.js borrow S03 BD05 + books`
- Tìm sách theo từ khóa không dấu: `node scripts/try.js find mang`
- Chạy trực tiếp app: `node src/app.js`

## Cấu trúc thư mục

- `src/app.js`: điểm vào CLI (`run(params)`), xử lý lệnh và in kết quả.
- `src/store.js`: `readData`, `writeData` đọc/ghi JSON trong `data/` (hỗ trợ `APP_DATA`).
- `src/dates.js`: `today()`, `addDays`, `daysBetween`, `formatDate` xử lý ngày `YYYY-MM-DD`.
- `data/`: dữ liệu thật `data/books.json`, `data/readers.json`, `data/loans.json`.
- `docs/contract.md`: hợp đồng 4 lệnh cố định và quy định thư viện.
- `scripts/try.js`: chạy thử lệnh trên bản sao dữ liệu với `TODAY=2026-12-18`.
- `test/contract.test.js`: bộ test hợp đồng (18 ca).

## Quy ước code

- Node thuần (CommonJS), không dùng thư viện ngoài.
- Mọi đọc/ghi dữ liệu đều phải qua `readData` và `writeData` trong `src/store.js`.
- Ngày hiện tại lấy qua `today()` trong `src/dates.js`; in ngày cho người dùng qua `formatDate`.
- Thành công in bằng `console.log` (trả `{ code: 0, lines }`), lỗi do người dùng in một câu bằng `console.error` (trả `{ code: 1, errors }`), không đổi dữ liệu khi lỗi.
- Mã sách, mã bạn đọc, mã phiếu đầu vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu; câu in thành công dùng mã chuẩn viết hoa, câu lỗi `Không có ...` giữ nguyên chữ đã trim của người dùng.
- Câu in ra, thứ tự kiểm lỗi, và mã thoát phải khớp từng chữ với `docs/contract.md`.

## Không được làm

- Không sửa tay các tệp trong `data/` khi thử nghiệm (luôn dùng `node scripts/try.js`).
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json`.
- Không cài thêm gói npm (`npm install`).
- Không tự chạy `git add` hoặc `git commit`.
