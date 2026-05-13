const Book = require('../models/Book');
const { BookCopy } = require('../models/LibraryModels');
const { AuditLog } = require('../models/OtherModels');
const { paginate, paginationMeta, generateCopyId } = require('../utils/helpers');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

// GET /api/books
exports.getBooks = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, category, language, year, sort = '-createdAt', available } = req.query;
    const query = { isActive: true };

    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { authors: new RegExp(search, 'i') },
        { isbn: new RegExp(search, 'i') }
      ];
    }
    if (category) query.category = category;
    if (language) query.language = language;
    if (year) query.publicationYear = parseInt(year);
    if (available === 'true') query.availableCopies = { $gt: 0 };

    const total = await Book.countDocuments(query);
    const books = await paginate(
      Book.find(query).populate('category', 'name').sort(sort),
      page, limit
    );
    res.json({ success: true, data: books, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/books/:id
exports.getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('category', 'name')
      .populate('ratings.user', 'fullName profileImage');
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, data: book });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/books
exports.createBook = async (req, res) => {
  try {
    const { isbn, title, authors, publisher, publicationYear, category, language, shelfLocation, description, numberOfCopies } = req.body;

    const existing = await Book.findOne({ isbn });
    if (existing) return res.status(400).json({ success: false, message: 'Book with this ISBN already exists' });

    const copies = parseInt(numberOfCopies) || 1;
    const coverImage = req.file ? `/uploads/books/${req.file.filename}` : null;

    const book = await Book.create({
      isbn, title,
      authors: typeof authors === 'string' ? authors.split(',').map(a => a.trim()) : authors,
      publisher, publicationYear, category, language, shelfLocation, description,
      coverImage, totalCopies: copies, availableCopies: copies, addedBy: req.user._id
    });

    // Create individual copies
    const copyDocs = [];
    for (let i = 1; i <= copies; i++) {
      copyDocs.push({ book: book._id, copyId: generateCopyId(isbn, i), status: 'Available' });
    }
    await BookCopy.insertMany(copyDocs);

    await AuditLog.create({ action: 'BOOK_CREATED', module: 'Books', performedBy: req.user._id, targetBook: book._id, ip: req.ip });
    res.status(201).json({ success: true, data: book, message: 'Book added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/books/:id
exports.updateBook = async (req, res) => {
  try {
    const update = { ...req.body };
    if (update.authors && typeof update.authors === 'string') {
      update.authors = update.authors.split(',').map(a => a.trim());
    }
    if (req.file) update.coverImage = `/uploads/books/${req.file.filename}`;
    const book = await Book.findByIdAndUpdate(req.params.id, update, { new: true }).populate('category', 'name');
    await AuditLog.create({ action: 'BOOK_UPDATED', module: 'Books', performedBy: req.user._id, targetBook: book._id, ip: req.ip });
    res.json({ success: true, data: book, message: 'Book updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/books/:id
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    await AuditLog.create({ action: 'BOOK_DELETED', module: 'Books', performedBy: req.user._id, targetBook: book._id, ip: req.ip });
    res.json({ success: true, message: 'Book removed from catalog' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/books/:id/qr
exports.getBookQR = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    const qrData = JSON.stringify({ id: book._id, isbn: book.isbn, title: book.title });
    const qrCode = await QRCode.toDataURL(qrData);
    res.json({ success: true, qrCode, isbn: book.isbn });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/books/bulk-import (CSV)
exports.bulkImport = async (req, res) => {
  try {
    const fs = require('fs');
    const readline = require('readline');
    const filePath = req.file?.path;
    if (!filePath) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const lines = fs.readFileSync(filePath, 'utf-8').split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    let imported = 0, errors = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      try {
        const values = lines[i].split(',');
        const row = {};
        headers.forEach((h, idx) => row[h] = values[idx]?.trim());

        const copies = parseInt(row.numberOfCopies) || 1;
        const book = await Book.findOneAndUpdate(
          { isbn: row.isbn },
          { $setOnInsert: { isbn: row.isbn, title: row.title, authors: row.authors?.split(';'), publisher: row.publisher, publicationYear: parseInt(row.publicationYear), language: row.language || 'English', totalCopies: copies, availableCopies: copies, addedBy: req.user._id } },
          { upsert: true, new: true }
        );
        imported++;
      } catch (e) {
        errors.push({ row: i, error: e.message });
      }
    }
    fs.unlinkSync(filePath);
    res.json({ success: true, message: `Imported ${imported} books`, errors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/books/stats
exports.getBookStats = async (req, res) => {
  try {
    const [total, available, borrowed, reserved, lost, damaged] = await Promise.all([
      Book.countDocuments({ isActive: true }),
      Book.aggregate([{ $group: { _id: null, sum: { $sum: '$availableCopies' } } }]),
      Book.aggregate([{ $group: { _id: null, sum: { $sum: '$borrowedCopies' } } }]),
      Book.aggregate([{ $group: { _id: null, sum: { $sum: '$reservedCopies' } } }]),
      Book.aggregate([{ $group: { _id: null, sum: { $sum: '$lostCopies' } } }]),
      Book.aggregate([{ $group: { _id: null, sum: { $sum: '$damagedCopies' } } }])
    ]);
    res.json({
      success: true,
      data: {
        totalBooks: total,
        availableCopies: available[0]?.sum || 0,
        borrowedCopies: borrowed[0]?.sum || 0,
        reservedCopies: reserved[0]?.sum || 0,
        lostCopies: lost[0]?.sum || 0,
        damagedCopies: damaged[0]?.sum || 0
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/books/:id/rate
exports.rateBook = async (req, res) => {
  try {
    const { rating, review } = req.body;
    const book = await Book.findById(req.params.id);
    const existingRating = book.ratings.find(r => r.user.toString() === req.user._id.toString());
    if (existingRating) {
      existingRating.rating = rating;
      existingRating.review = review;
    } else {
      book.ratings.push({ user: req.user._id, rating, review });
    }
    book.averageRating = book.ratings.reduce((sum, r) => sum + r.rating, 0) / book.ratings.length;
    await book.save();
    res.json({ success: true, message: 'Rating submitted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/books/recommendations/:memberId
exports.getRecommendations = async (req, res) => {
  try {
    const { BorrowRecord } = require('../models/LibraryModels');
    const borrows = await BorrowRecord.find({ member: req.params.memberId }).populate('book', 'category');
    const categoryIds = [...new Set(borrows.map(b => b.book?.category?.toString()).filter(Boolean))];
    const borrowedBookIds = borrows.map(b => b.book?._id?.toString());

    const recommendations = await Book.find({
      category: { $in: categoryIds },
      _id: { $nin: borrowedBookIds },
      availableCopies: { $gt: 0 },
      isActive: true
    }).populate('category', 'name').limit(8).sort('-averageRating');

    res.json({ success: true, data: recommendations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
