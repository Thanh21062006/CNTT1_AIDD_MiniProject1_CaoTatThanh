const { readData } = require('./store');

/**
 * Chuẩn hóa mã định danh (bỏ khoảng trắng hai đầu, viết hoa).
 */
function normalizeCode(value) {
  return String(value || '').trim().toUpperCase();
}

/**
 * Bỏ dấu tiếng Việt và chuyển về chữ thường để tìm kiếm gần đúng.
 */
function unaccentText(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/**
 * Tính số bản còn lại của một đầu sách dựa trên các phiếu chưa trả.
 */
function availableCopies(book, loans) {
  const borrowed = loans.filter((l) => l.book === book.code && l.return_date === null).length;
  return book.copies - borrowed;
}

/**
 * Định dạng một dòng thông tin sách theo hợp đồng.
 */
function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`;
}

/**
 * Trả danh sách tất cả đầu sách và số bản còn.
 */
function listBooks() {
  const books = readData('books');
  const loans = readData('loans');
  return {
    code: 0,
    lines: books.map((b) => formatBookLine(b, loans)),
  };
}

module.exports = {
  normalizeCode,
  unaccentText,
  availableCopies,
  formatBookLine,
  listBooks,
};
