/**
 * Import After 10th (image) + KEA (PDF) source records into MongoDB.
 *   npm run import     -> import + report
 *   npm run validate   -> verify only (no writes)
 * Safe to re-run: records are upserted by recordId with $setOnInsert, so existing
 * records (and any admin edits) are never overwritten and nothing is duplicated.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Course = require('../models/Course');
const Category = require('../models/Category');
const Roadmap = require('../models/Roadmap');
const SourceDocument = require('../models/SourceDocument');
const after10 = require('../data/after10');
const kea = require('../data/kea');
const roadmapSeeds = require('../data/roadmapSeeds');

const VERIFY_ONLY = process.argv.includes('--verify');
const EXPECT = { after10: +process.env.EXPECTED_AFTER10 || 70, kea: +process.env.EXPECTED_KEA || 199 };
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

(async () => {
  const records = [...after10.build(), ...kea.build()];
  const report = { runAt: new Date().toISOString(), mode: VERIFY_ONLY ? 'verify' : 'import',
    expected: { after10: EXPECT.after10, kea: EXPECT.kea, total: EXPECT.after10 + EXPECT.kea },
    inFiles: { after10: 0, kea: 0 }, inserted: 0, alreadyPresent: 0, failed: [], missing: [], inDb: {}, categoryCounts: {}, warnings: [] };
  report.inFiles.after10 = records.filter(r => r.sourceKey === 'AFTER10_IMAGE').length;
  report.inFiles.kea = records.filter(r => r.sourceKey === 'KEA_PDF').length;
  report.inFiles.total = records.length;

  await connectDB();

  if (!VERIFY_ONLY) {
    // 1. validate with Mongoose before writing
    const valid = [];
    for (const r of records) {
      const err = new Course(r).validateSync();
      if (err) report.failed.push({ recordId: r.recordId, serial: r.originalSerialNumber, category: r.category, error: err.message });
      else valid.push(r);
    }
    // 2. idempotent upsert
    const ops = valid.map(r => ({ updateOne: { filter: { recordId: r.recordId }, update: { $setOnInsert: r }, upsert: true } }));
    const res = await Course.bulkWrite(ops, { ordered: false });
    report.inserted = res.upsertedCount; report.alreadyPresent = res.matchedCount;

    // 3. supporting collections (also insert-only)
    const cats = [...after10.CATEGORIES.map(c => ({ name: c.name, educationLevel: 'After 10th' })),
                  ...kea.GROUPS.map(g => ({ name: g.category, educationLevel: 'After 12th' }))];
    await Category.bulkWrite(cats.map((c, i) => ({ updateOne: { filter: { slug: slug(c.educationLevel + '-' + c.name) },
      update: { $setOnInsert: { ...c, slug: slug(c.educationLevel + '-' + c.name), order: i } }, upsert: true } })));
    await SourceDocument.bulkWrite([
      { key: 'AFTER10_IMAGE', title: after10.DOC, type: 'image', expectedRecords: EXPECT.after10 },
      { key: 'KEA_PDF', title: kea.DOC, type: 'pdf', expectedRecords: EXPECT.kea }
    ].map(d => ({ updateOne: { filter: { key: d.key }, update: { $setOnInsert: d }, upsert: true } })));
    for (const s of roadmapSeeds) {
      if (!(await Roadmap.exists({ category: s.category, course: null })))
        await Roadmap.create({ title: s.title, category: s.category, course: null, isGeneric: true, steps: s.steps.map(label => ({ label })) });
    }
  }

  // 4. verify against the database: every expected recordId must exist
  const present = new Set((await Course.find({ isSourceRecord: true }).select('recordId').lean()).map(d => d.recordId));
  report.missing = records.filter(r => !present.has(r.recordId))
    .map(r => ({ recordId: r.recordId, category: r.category, originalSerialNumber: r.originalSerialNumber, name: r.originalName }));
  report.inDb.after10 = await Course.countDocuments({ sourceKey: 'AFTER10_IMAGE' });
  report.inDb.kea = await Course.countDocuments({ sourceKey: 'KEA_PDF' });
  report.inDb.total = report.inDb.after10 + report.inDb.kea;
  (await Course.aggregate([{ $match: { isSourceRecord: true } }, { $group: { _id: { l: '$educationLevel', c: '$category' }, n: { $sum: 1 } } }, { $sort: { '_id.l': 1, '_id.c': 1 } }]))
    .forEach(g => { report.categoryCounts[`${g._id.l} / ${g._id.c}`] = g.n; });

  if (report.inFiles.after10 !== EXPECT.after10)
    report.warnings.push(`After 10th data file has ${report.inFiles.after10} entries but the spec says ${EXPECT.after10}. The category lists typed in the spec add up to 72 (3+22+8+20+8+11). Check the image, then either fix data/after10.js or set EXPECTED_AFTER10 in .env.`);
  if (report.inFiles.kea !== EXPECT.kea)
    report.warnings.push(`KEA data file has ${report.inFiles.kea} entries but the spec says ${EXPECT.kea}.`);

  report.success = report.failed.length === 0 && report.missing.length === 0 && report.warnings.length === 0 &&
    report.inDb.after10 === EXPECT.after10 && report.inDb.kea === EXPECT.kea && report.inDb.total === report.expected.total;

  fs.mkdirSync(path.join(__dirname, '../reports'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '../reports/import-report.json'), JSON.stringify(report, null, 2));
  const md = [`# Data Validation Report`, `Run: ${report.runAt} (${report.mode})`, '',
    `| Source | Expected | In data file | In database |`, `|---|---|---|---|`,
    `| After 10th | ${EXPECT.after10} | ${report.inFiles.after10} | ${report.inDb.after10} |`,
    `| KEA PDF | ${EXPECT.kea} | ${report.inFiles.kea} | ${report.inDb.kea} |`,
    `| Total | ${report.expected.total} | ${report.inFiles.total} | ${report.inDb.total} |`, '',
    `Inserted: ${report.inserted} | Already present: ${report.alreadyPresent} | Failed: ${report.failed.length} | Missing: ${report.missing.length}`, '',
    `## Per category`, ...Object.entries(report.categoryCounts).map(([k, v]) => `- ${k}: ${v}`), '',
    `## Warnings`, ...(report.warnings.length ? report.warnings.map(w => `- ${w}`) : ['- none']), '',
    `## Failed`, ...(report.failed.length ? report.failed.map(f => `- ${f.recordId} (${f.category} #${f.serial}): ${f.error}`) : ['- none']), '',
    `## Missing`, ...(report.missing.length ? report.missing.map(m => `- ${m.recordId} (${m.category} #${m.originalSerialNumber}) ${m.name}`) : ['- none']), '',
    `## RESULT: ${report.success ? 'SUCCESS - all source records accounted for' : 'NOT SUCCESSFUL - see warnings/failed/missing'}`].join('\n');
  fs.writeFileSync(path.join(__dirname, '../reports/validation-report.md'), md);
  console.log(md);
  await mongoose.disconnect();
  process.exit(report.success ? 0 : 1);
})().catch(e => { console.error('Import error:', e.message); process.exit(1); });
