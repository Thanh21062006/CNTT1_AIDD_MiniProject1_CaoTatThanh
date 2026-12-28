const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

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

/**
 * Tạo mã phiếu mượn mới theo dạng PMxxx (tăng 1 từ số lớn nhất hiện có).
 */
function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, l) => {
    const m = String(l.code || '').match(/^PM(\d+)$/i);
    return m ? Math.max(max, Number(m[1])) : max;
  }, 0);
  return `PM${String(maxNum + 1).padStart(3, '0')}`;
}

/**
 * Tạo phiếu mượn sách mới nếu thỏa đầy đủ quy định của thư viện.
 */
function borrowBook(bookInput, readerInput) {
  const rawBook = String(bookInput || '').trim();
  const rawReader = String(readerInput || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');
  const now = today();

  const book = books.find((b) => b.code === normalizeCode(rawBook));
  if (!book) return { code: 1, errors: [`Không có sách ${rawBook}`] };

  const reader = readers.find((r) => r.code === normalizeCode(rawReader));
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };

  const activeLoans = loans.filter((l) => l.reader === reader.code && l.return_date === null);
  if (activeLoans.some((l) => l.due_date < now)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (activeLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const code = nextLoanCode(loans);
  const dueDate = addDays(now, 14);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: now,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return {
    code: 0,
    lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

/**
 * Trả sách theo mã phiếu mượn, ghi nhận ngày trả và số ngày trễ nếu có.
 */
function returnBook(loanInput) {
  const rawLoan = String(loanInput || '').trim();
  if (!rawLoan) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = loans.find((l) => l.code === normalizeCode(rawLoan));
  if (!loan) return { code: 1, errors: [`Không có phiếu ${rawLoan}`] };

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const now = today();
  loan.return_date = now;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, now);
  const suffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`],
  };
}

/**
 * Liệt kê các phiếu chưa trả đã quá hạn, sắp xếp theo hạn sớm trước rồi theo mã phiếu.
 */
function listOverdue() {
  const now = today();
  const overdueLoans = readData('loans')
    .filter((l) => l.return_date === null && l.due_date < now)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (!overdueLoans.length) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  return {
    code: 0,
    lines: overdueLoans.map(
      (l) => `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${daysBetween(l.due_date, now)} ngày`
    ),
  };
}

/**
 * Tìm sách theo từ khóa không dấu, không phân biệt hoa thường trên tên sách và tác giả.
 */
function findBooks(rawKeyword) {
  const keyword = String(rawKeyword || '').trim();
  if (!keyword) {
    return { code: 1, errors: ['Cách dùng: node src/app.js find <từ khóa>'] };
  }

  const normalizedQuery = unaccentText(keyword);
  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(
    (b) => unaccentText(b.name).includes(normalizedQuery) || unaccentText(b.author).includes(normalizedQuery)
  );

  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách với từ khóa "${keyword}"`] };
  }

  return {
    code: 0,
    lines: matched.map((b) => formatBookLine(b, loans)),
  };
}

module.exports = {
  normalizeCode,
  unaccentText,
  availableCopies,
  formatBookLine,
  listBooks,
  nextLoanCode,
  borrowBook,
  returnBook,
  listOverdue,
  findBooks,
};
