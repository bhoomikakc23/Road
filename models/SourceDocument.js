const mongoose = require('mongoose');
const sourceDocumentSchema = new mongoose.Schema({
  key: { type: String, unique: true, sparse: true },   // AFTER10_IMAGE, KEA_PDF
  title: { type: String, required: true },
  type: { type: String, default: 'other' },
  expectedRecords: { type: Number, default: 0 },
  fileName: { type: String, default: '' },
  originalFileName: { type: String, default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true, collection: 'sourceDocuments' });
module.exports = mongoose.model('SourceDocument', sourceDocumentSchema);
