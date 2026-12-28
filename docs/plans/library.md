# Kế hoạch triển khai: Thư viện câu lạc bộ đọc sách

**Spec:** `docs/specs/library.md`

### Task 1: Chuẩn hóa dữ liệu và lệnh xem sách (`books`)

**Files:**
- Create: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`
- Produces: `normalizeCode`, `unaccentText`, `availableCopies`, `formatBookLine`, `listBooks` trong `src/library.js`; điều phối lệnh `books` trong `src/app.js`

**Các bước:**
1. Tạo `src/library.js` với các hàm `normalizeCode(s)` (trim + viết hoa), `unaccentText(s)` (chuẩn hóa NFD, bỏ dấu tiếng Việt, `đ`/`Đ` → `d`, viết thường), `availableCopies(book, loans)` (`copies` trừ số phiếu `return_date === null`), `formatBookLine(book, loans)`, và `listBooks()`.
2. Cập nhật `src/app.js` để gọi `listBooks()` khi lệnh là `books`.
- Run: `node scripts/try.js books`
  Expected: In 8 dòng sách bắt đầu bằng `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, kết thúc bằng `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, và `mã thoát 0`.
4. Dừng lại để người dùng đọc diff.

### Task 2: Lệnh mượn sách (`borrow`)

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`; `normalizeCode`, `availableCopies` từ Task 1 (`src/library.js`)
- Produces: `nextLoanCode`, `borrowBook` trong `src/library.js`; điều phối lệnh `borrow` trong `src/app.js`

**Các bước:**
1. Thêm `nextLoanCode(loans)` (tìm số lớn nhất của mã `PMxxx`, cộng 1, đệm 3 chữ số) và `borrowBook(bookInput, readerInput)` vào `src/library.js`, kiểm tra lỗi đúng thứ tự: thiếu tham số → không có sách → không có bạn đọc → bạn đọc có phiếu quá hạn (`due_date < today()`) → bạn đọc đang giữ 3 cuốn → sách hết bản. Khi hợp lệ thì ghi phiếu mới qua `writeData`.
2. Cập nhật `src/app.js` xử lý lệnh `borrow`.
- Run: `node scripts/try.js borrow s03 bd05`
  Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`.
- Run: `node scripts/try.js borrow S03`
  Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`.
- Run: `node scripts/try.js borrow s99 bd09`
  Expected: `Không có sách s99` và `mã thoát 1`.
- Run: `node scripts/try.js borrow S01 bd09`
  Expected: `Không có bạn đọc bd09` và `mã thoát 1`.
- Run: `node scripts/try.js borrow S01 BD04`
  Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`.
- Run: `node scripts/try.js borrow S01 BD03`
  Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`.
- Run: `node scripts/try.js borrow S02 BD05`
  Expected: `Sách S02 đã hết bản` và `mã thoát 1`.
10. Dừng lại để người dùng đọc diff.

### Task 3: Lệnh trả sách (`return`)

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`; `normalizeCode` từ Task 1 (`src/library.js`)
- Produces: `returnBook` trong `src/library.js`; điều phối lệnh `return` trong `src/app.js`

**Các bước:**
1. Thêm `returnBook(loanInput)` vào `src/library.js`, kiểm tra thứ tự: thiếu mã phiếu → không có phiếu → phiếu đã trả (`return_date !== null`). Khi hợp lệ, cập nhật `return_date = today()`, lưu qua `writeData`, tính số ngày trễ nếu `today() > due_date`.
2. Cập nhật `src/app.js` xử lý lệnh `return`.
- Run: `node scripts/try.js return pm004`
  Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`.
- Run: `node scripts/try.js return PM003`
  Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`.
- Run: `node scripts/try.js return PM001`
  Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`.
6. Dừng lại để người dùng đọc diff.

### Task 4: Lệnh xem phiếu quá hạn (`overdue`)

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: `listOverdue` trong `src/library.js`; điều phối lệnh `overdue` trong `src/app.js`

**Các bước:**
1. Thêm `listOverdue()` vào `src/library.js`: lọc các phiếu `return_date === null` và `due_date < today()`, sắp xếp theo `due_date` tăng dần rồi `code` tăng dần; nếu rỗng trả `Không có phiếu quá hạn`.
2. Cập nhật `src/app.js` xử lý lệnh `overdue`.
- Run: `node scripts/try.js overdue`
  Expected:
```text
PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
mã thoát 0
```
- Run: `npm test`
  Expected: `18` ca qua (`# pass 18`, `# fail 0`).
5. Dừng lại để người dùng đọc diff.

### Task 5: Lệnh tìm sách (`find`) và cập nhật hướng dẫn

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `unaccentText`, `formatBookLine` từ Task 1 (`src/library.js`)
- Produces: `findBooks` trong `src/library.js`; cập nhật `USAGE` và lệnh `find` trong `src/app.js`; cập nhật mục `Lệnh` trong `AGENTS.md`

**Các bước:**
1. Thêm `findBooks(keyword)` vào `src/library.js`: nếu thiếu từ khóa trả lỗi cách dùng; chuẩn hóa từ khóa bằng `unaccentText`, tìm các sách có `name` hoặc `author` chứa từ khóa, định dạng bằng `formatBookLine`; nếu không có kết quả trả `Không tìm thấy sách với từ khóa "<từ khóa>"`.
2. Cập nhật `USAGE` và điều phối lệnh `find` trong `src/app.js`.
3. Cập nhật `AGENTS.md` thêm ví dụ lệnh `node scripts/try.js find mang` vào mục `## Lệnh`.
- Run: `node scripts/try.js find mang`
  Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `mã thoát 0`.
- Run: `node scripts/try.js find hung`
  Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0`.
- Run: `node scripts/try.js find python`
  Expected: `Không tìm thấy sách với từ khóa "python"` và `mã thoát 0`.
- Run: `node scripts/try.js find`
  Expected: `Cách dùng: node src/app.js find <từ khóa>` và `mã thoát 1`.
- Run: `npm test`
  Expected: `18` ca qua (`# pass 18`, `# fail 0`).
9. Dừng lại để người dùng đọc diff.
