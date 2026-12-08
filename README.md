# PathFinder – Your Education Roadmap

Node.js + Express + EJS + MongoDB Atlas (Mongoose) + Bootstrap 5.

## 1. Run it
```bash
npm install
cp .env.example .env        # then edit .env (Atlas URI, JWT_SECRET, admin email/password)
npm run import              # loads source records into EducationRoadmapDB + writes reports/
npm run create-admin        # creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD (then delete the password from .env)
npm start                   # http://localhost:3000   (admin: /admin/login)
```
Generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
In Atlas: Network Access → allow your IP; Database Access → create a user. Never commit `.env`.

## 2. IMPORTANT – verify the data first
The two source files (After 10th image, KEA PDF) were not attached to the chat, so `data/after10.js` and `data/kea.js` were
transcribed from the project specification text. Before going live:

1. **After 10th count mismatch.** The category lists in the spec add up to **72** (3+22+8+20+8+11), not 70.
   `npm run import` therefore reports NOT SUCCESSFUL (spec says 70). Check the image. Either fix `data/after10.js`
   or set `EXPECTED_AFTER10=72` in `.env` and re-run.
2. **KEA serial numbers** follow the order typed in the spec (1–199). Compare each against the PDF (pages 1–5)
   and fix `data/kea.js` if the PDF numbering/type differs. `originalDescription` is blank for all KEA rows: fill from the PDF.
3. After 10th "serial numbers" are positions within each category.
4. Spelling fixes appear only in `displayName` (Radiolog, Engieering, HYGENIST, OPTHOLMOLOGY); `originalName` is never changed.

Re-running `npm run import` is safe: records are upserted by `recordId` with `$setOnInsert`, so nothing is duplicated and
admin edits are never overwritten. Duplicate course names are kept (unique key = `recordId`, e.g. `A10-C4-09`, `KEA-045`).
Total reported = 70 + 199 = 269 only when the data matches the spec.

## 3. Source vs verified data
`originalSerialNumber`, `originalName`, `originalDescription`, `recordId` are `immutable` in the Mongoose schema.
For source records, level/category/institution type are locked in the admin UI. All expanded info (duration, eligibility…)
goes into separate editable fields with a `verificationStatus` (source-only / pending / verified).
Empty fields show "Information not yet available." on the site.

## 4. Structure
config/db.js · models/ (Admin, User, Course, Category, Roadmap, SourceDocument, CareerOption) · controllers/ · routes/ ·
middleware/ · views/ (+ admin/, partials/) · public/ · scripts/ (importCourses, createAdmin, smokeTest) · data/ · uploads/ · reports/

Notes: `bcryptjs` (pure JS) is used instead of native `bcrypt` to avoid build problems on Windows; same hashing algorithm.
Admin cookie is httpOnly + SameSite=Strict (CSRF mitigation), login is rate-limited, uploads are type/size-limited,
random-named, and served only to logged-in admins.

## 5. Testing
Automated: `npm start` in one terminal, `npm run smoke` in another (pages, counts, search, filter, details, compare, admin protection, bad login).
`npm run validate` re-checks the database against the source lists without writing and refreshes `reports/validation-report.md`.

Manual checklist:
- Home nav links, both big cards.
- After 10th: 6 category sections; counts add up to the import report; repeated entries appear separately.
- After 12th: 5 sections (Degree, Medical, PhD, Professional, Technical) totalling 199; live filter box.
- Click a course → all 17 fields, missing ones say "Information not yet available."; roadmap shows.
- /courses: search "BBA", "nursing", filter chips (Diploma, ITI, PhD …), pagination.
- Tick 2–6 "Compare" boxes → Compare selected; only fields with data appear.
- /admin → redirected to login; wrong password rejected; correct password → dashboard stats.
- Admin: add / edit / delete course; verify original fields can't be edited; CSV import (sample header in Import page); roadmap edit; document upload.
- Resize the browser to phone width / use device toolbar.
