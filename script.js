class Book {
  #available = true;
  constructor(title, author) {
    this.title = title;
    this.author = author;
    this.type = 'Book';
  }
  borrow() {
    if (this.#available) {
      this.#available = false;
      return true;
    }
    return false;
  }
  returnBook() { this.#available = true; }
  isAvailable() { return this.#available; }
  getDescription() { return `${this.title} by ${this.author}`; }
}

class EBook extends Book {
  constructor(title, author) {
    super(title, author);
    this.type = 'E-Book';
  }
  getDescription() { return `${this.title} by ${this.author} • digital edition`; }
}

class AudioBook extends Book {
  constructor(title, author) {
    super(title, author);
    this.type = 'Audiobook';
  }
  getDescription() { return `${this.title} by ${this.author} • narrated audio version`; }
}

class Member {
  #borrowedBooks = [];
  constructor(name, memberId) {
    this.name = name;
    this.memberId = memberId;
  }
  borrowBook(book) { this.#borrowedBooks.push(book.title); }
  returnBook(book) { this.#borrowedBooks = this.#borrowedBooks.filter(title => title !== book.title); }
  getBorrowedBooks() { return [...this.#borrowedBooks]; }
}

class Transaction {
  constructor(type, memberName, bookTitle) {
    this.type = type;
    this.memberName = memberName;
    this.bookTitle = bookTitle;
    this.time = new Date().toLocaleString();
  }
}

class Library {
  constructor() {
    this.books = [];
    this.members = [];
    this.transactions = [];
  }
  addBook(book) { this.books.push(book); }
  addMember(member) { this.members.push(member); }
  findBook(title) { return this.books.find(book => book.title === title); }
  findMember(memberId) { return this.members.find(member => member.memberId === memberId); }
  borrowBook(title, memberId) {
    const book = this.findBook(title);
    const member = this.findMember(memberId);
    if (!book || !member || !book.isAvailable()) return false;
    book.borrow();
    member.borrowBook(book);
    this.transactions.unshift(new Transaction('Borrowed', member.name, book.title));
    return true;
  }
  returnBook(title, memberId) {
    const book = this.findBook(title);
    const member = this.findMember(memberId);
    if (!book || !member) return false;
    book.returnBook();
    member.returnBook(book);
    this.transactions.unshift(new Transaction('Returned', member.name, book.title));
    return true;
  }
}

const library = new Library();
library.addBook(new Book('The Quiet Garden', 'Mina Hart'));
library.addBook(new EBook('Moonlit Notes', 'Elena Skye'));
library.addBook(new AudioBook('Tea Shop Stories', 'Ari Bloom'));
library.addMember(new Member('Lena', 'M101'));
library.addMember(new Member('Noah', 'M102'));

const els = {
  bookForm: document.getElementById('bookForm'),
  memberForm: document.getElementById('memberForm'),
  borrowForm: document.getElementById('borrowForm'),
  returnBtn: document.getElementById('returnBtn'),
  borrowBook: document.getElementById('borrowBook'),
  borrowMember: document.getElementById('borrowMember'),
  bookList: document.getElementById('bookList'),
  memberList: document.getElementById('memberList'),
  transactionList: document.getElementById('transactionList'),
  bookCount: document.getElementById('bookCount'),
  memberCount: document.getElementById('memberCount')
};

function refreshSelects() {
  els.borrowBook.innerHTML = library.books.map(book => `<option value="${book.title}">${book.title}</option>`).join('');
  els.borrowMember.innerHTML = library.members.map(member => `<option value="${member.memberId}">${member.name} (${member.memberId})</option>`).join('');
}

function renderBooks() {
  els.bookCount.textContent = `${library.books.length} books`;
  els.bookList.innerHTML = library.books.map(book => `
    <article class="item">
      <h3>${book.title}</h3>
      <p>${book.getDescription()}</p>
      <div class="meta">
        <span>${book.type}</span>
        <span>${book.isAvailable() ? 'Available' : 'Checked Out'}</span>
      </div>
    </article>
  `).join('') || '<p class="empty">No books added yet.</p>';
}

function renderMembers() {
  els.memberCount.textContent = `${library.members.length} members`;
  els.memberList.innerHTML = library.members.map(member => `
    <article class="item">
      <h3>${member.name}</h3>
      <p>ID: ${member.memberId}</p>
      <div class="meta">
        <span>Borrowed: ${member.getBorrowedBooks().length}</span>
        ${member.getBorrowedBooks().map(title => `<span>${title}</span>`).join('')}
      </div>
    </article>
  `).join('') || '<p class="empty">No members yet.</p>';
}

function renderTransactions() {
  els.transactionList.innerHTML = library.transactions.map(t => `
    <article class="item">
      <h3>${t.type}</h3>
      <p>${t.memberName} • ${t.bookTitle}</p>
      <div class="meta"><span>${t.time}</span></div>
    </article>
  `).join('') || '<p class="empty">No transactions yet.</p>';
}

function renderAll() {
  refreshSelects();
  renderBooks();
  renderMembers();
  renderTransactions();
}

els.bookForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('bookTitle').value.trim();
  const author = document.getElementById('bookAuthor').value.trim();
  const type = document.getElementById('bookType').value;
  let book;
  if (type === 'EBook') book = new EBook(title, author);
  else if (type === 'AudioBook') book = new AudioBook(title, author);
  else book = new Book(title, author);
  library.addBook(book);
  e.target.reset();
  renderAll();
});

els.memberForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('memberName').value.trim();
  const id = document.getElementById('memberId').value.trim();
  library.addMember(new Member(name, id));
  e.target.reset();
  renderAll();
});

els.borrowForm.addEventListener('submit', (e) => {
  e.preventDefault();
  library.borrowBook(els.borrowBook.value, els.borrowMember.value);
  renderAll();
});

els.returnBtn.addEventListener('click', () => {
  library.returnBook(els.borrowBook.value, els.borrowMember.value);
  renderAll();
});

renderAll();
