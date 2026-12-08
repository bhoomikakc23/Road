// SOURCE 1: "After 10th Courses List" - transcribed from the project specification.
// Repeated entries are intentionally preserved. VERIFY against the original image.
const DOC = 'After 10th Courses List (image)';

const CATEGORIES = [
  { key: 'C1', name: 'Class XI – Class XII', items: ['Science', 'Commerce', 'Arts'] },
  { key: 'C2', name: 'Diploma Courses', items: [
    'Diploma in Engineering', 'Diploma in Hotel Management', 'Diploma in Journalism', 'Diploma in Education',
    'Diploma in Photography', 'Diploma in Psychology', 'Diploma in Elementary Education', 'Diploma in Digital Marketing',
    'Diploma in Fine Arts', 'Diploma in English', 'Diploma in Fashion Designing', 'Diploma in Graphic Designing',
    'Diploma in Web Development/Web Designing', 'Diploma in Game Designing', 'Diploma in Bakery & Confectionery',
    'Diploma in Food Technology', 'Diploma in Information Technology', 'Diploma in Makeup and Beauty',
    'Diploma in Event Management', 'Diploma in Business Management', 'Diploma in Marine Engineering', 'Diploma in Animation'] },
  { key: 'C3', name: 'Polytechnic Courses', items: [
    'Diploma in Computer Programming', 'Graduate Certificate in Marketing', 'Diploma in Petroleum Engineering',
    'Diploma in Business Administration', 'Diploma in Animation, Art & Design', 'Diploma in Accounting',
    'Diploma in Hospitality Management', 'Diploma of Early Childhood Education & Care'] },
  { key: 'C4', name: 'Paramedical Courses', items: [
    'Diploma in Hospital Assistance', 'Diploma in Rural Healthcare', 'Diploma in Paramedic Nursing', 'Pathology Lab Technician',
    'Diploma in ECG Technology', 'Diploma in Petroleum Engineering', 'Diploma of Early Childhood Education',
    'Certificate of Nursing Assistants', 'Diploma in Radiolog', 'Diploma in Physiotherapy', 'Diploma in Accounting',
    'Diploma in X-Ray Technology', 'Diploma in Animation, Art & Design', 'Diploma in Radiolog',
    'Diploma in Business Administration', 'Diploma in Petroleum Engineering', 'Diploma in Hospitality Management',
    'Education & Care', 'Diploma in Dental Mechanics', 'Diploma in Pharmacy'] },
  { key: 'C5', name: 'ITI Courses', items: [
    'Electrician', 'Radiology Technician', 'Insurance Agent', 'Digital Photographer', 'Fashion Design & Technology',
    'Sewing Technology', 'Tool and Die Making', 'Computer Operator and Programming Artists'] },
  { key: 'C6', name: 'Vocational Courses', items: [
    'Accountancy and Taxation', 'Auto Shop Repair and Practice', 'Business Operations and Administration',
    'Capital Market Operations', 'Civil Engineering Technician', 'Food Nutrition and Dietetics', 'Food Production',
    'Hospitality Management', 'Music Production', 'Textile Designing', 'Web Applications'] }
];

// Obvious spelling fixes go in displayName only; originalName is never changed.
const DISPLAY = { 'Diploma in Radiolog': 'Diploma in Radiology' };

function build() {
  const out = [];
  CATEGORIES.forEach(c => c.items.forEach((name, i) => out.push({
    recordId: `A10-${c.key}-${String(i + 1).padStart(2, '0')}`,
    sourceKey: 'AFTER10_IMAGE',
    isSourceRecord: true,
    originalSerialNumber: i + 1,          // position inside its category, as listed
    originalName: name,
    displayName: DISPLAY[name] || name,
    educationLevel: 'After 10th',
    category: c.name,
    institutionType: '',
    sourceDocument: DOC,
    verificationStatus: 'source-only'
  })));
  return out;
}
module.exports = { build, CATEGORIES, DOC };
