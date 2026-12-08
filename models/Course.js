const mongoose = require('mongoose');
const { Schema } = mongoose;
const str = () => ({ type: String, trim: true, default: '', maxlength: 5000 });
const arr = () => ({ type: [{ type: String, trim: true, maxlength: 500 }], default: [] });

const courseSchema = new Schema({
  // Unique record identifier. Course NAMES are NOT unique (the source has repeats).
  recordId: { type: String, required: true, unique: true, immutable: true },
  sourceKey: { type: String, enum: ['AFTER10_IMAGE', 'KEA_PDF', 'CSV', 'ADMIN'], required: true, immutable: true },
  isSourceRecord: { type: Boolean, default: false, immutable: true },

  // ---- ORIGINAL SOURCE DATA (immutable: never overwritten) ----
  originalSerialNumber: { type: Number, immutable: true },
  originalName: { type: String, required: true, trim: true, maxlength: 300, immutable: true },
  originalDescription: { type: String, default: '', immutable: true },

  // ---- Display / verified / expanded data (editable) ----
  displayName: str(),
  abbreviation: str(),
  fullName: str(),
  introduction: str(),
  description: str(),
  educationLevel: { type: String, enum: ['After 10th', 'After 12th'], required: true },
  category: { type: String, required: true, trim: true },
  institutionType: str(),            // DEGREE / MEDICAL / PROFESSIONAL / TECHNICAL / PHD (KEA)
  duration: str(),
  eligibility: str(),
  requiredSubjects: arr(),
  entranceExamination: arr(),
  admissionProcess: str(),
  subjectsStudied: arr(),
  skills: arr(),
  higherStudies: arr(),
  careerOptions: arr(),
  jobRoles: arr(),
  furtherSpecialization: arr(),
  officialReferences: arr(),
  sourceDocument: str(),
  academicYear: str(),
  verificationStatus: { type: String, enum: ['source-only', 'pending', 'verified'], default: 'source-only' }
}, { timestamps: true, collection: 'courses' });

courseSchema.pre('validate', function (next) {
  if (!this.displayName) this.displayName = this.originalName;
  next();
});
courseSchema.index({ educationLevel: 1, category: 1 });

module.exports = mongoose.model('Course', courseSchema);
