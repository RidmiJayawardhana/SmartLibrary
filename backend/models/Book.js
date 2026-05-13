const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  isbn:            { type: String, required: true, unique: true },
  title:           { type: String, required: true },
  authors:         [{ type: String, required: true }],
  publisher:       { type: String },
  publicationYear: { type: Number },
  category:        { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  language:        { type: String, default: 'English' },
  shelfLocation:   { type: String },
  description:     { type: String },
  coverImage:      { type: String },
  totalCopies:     { type: Number, default: 0 },
  availableCopies: { type: Number, default: 0 },
  borrowedCopies:  { type: Number, default: 0 },
  reservedCopies:  { type: Number, default: 0 },
  lostCopies:      { type: Number, default: 0 },
  damagedCopies:   { type: Number, default: 0 },
  borrowCount:     { type: Number, default: 0 }, // popularity
  ratings: [{
    user:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5 },
    review: String,
    date:   { type: Date, default: Date.now }
  }],
  averageRating:   { type: Number, default: 0 },
  tags:            [String],
  isActive:        { type: Boolean, default: true },
  addedBy:         { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Text search index
bookSchema.index({ title: 'text', authors: 'text', isbn: 'text', description: 'text' });

module.exports = mongoose.model('Book', bookSchema);
