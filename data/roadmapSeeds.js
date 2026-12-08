// Generic (structural) roadmaps only. They contain NO admission facts; admins can edit them.
const after12 = cat => ['Class 12 (PUC)', `Eligibility / Entrance (see course page)`, `${cat} Course`, 'Higher Studies', 'Career Opportunities'];
module.exports = [
  { category: 'Class XI – Class XII', title: 'Class XI – XII Pathway', steps: ['Class 10 (SSLC)', 'Choose Stream: Science / Commerce / Arts', 'Class 12 (PUC)', 'Eligibility / Entrance Examination', 'Degree / Professional / Technical Courses', 'Higher Studies', 'Career Opportunities'] },
  { category: 'Diploma Courses', title: 'Diploma Pathway', steps: ['Class 10 (SSLC)', 'Diploma Course', 'Higher Studies (see course page)', 'Career Opportunities'] },
  { category: 'Polytechnic Courses', title: 'Polytechnic Pathway', steps: ['Class 10 (SSLC)', 'Polytechnic Course', 'Higher Studies (see course page)', 'Career Opportunities'] },
  { category: 'Paramedical Courses', title: 'Paramedical Pathway', steps: ['Class 10 (SSLC)', 'Paramedical Course', 'Higher Studies (see course page)', 'Career Opportunities'] },
  { category: 'ITI Courses', title: 'ITI Pathway', steps: ['Class 10 (SSLC)', 'ITI Course', 'Higher Studies (see course page)', 'Career Opportunities'] },
  { category: 'Vocational Courses', title: 'Vocational Pathway', steps: ['Class 10 (SSLC)', 'Vocational Course', 'Higher Studies (see course page)', 'Career Opportunities'] },
  ...['Degree', 'Medical', 'Professional', 'Technical', 'PhD'].map(c => ({ category: c, title: `${c} Pathway`, steps: after12(c) }))
];
