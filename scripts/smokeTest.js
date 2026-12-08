// Run with the server up:  npm start   (another terminal)   npm run smoke
const base = process.env.BASE_URL || 'http://localhost:3000';
const checks = [];
const ok = (name, pass, extra = '') => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name} ${extra}`); };
(async () => {
  for (const p of ['/', '/after-10th', '/after-12th', '/courses', '/compare', '/about', '/contact', '/admin/login'])
    { const r = await fetch(base + p); ok(`GET ${p}`, r.status === 200, r.status); }
  const all = await (await fetch(`${base}/api/courses?limit=200&page=1`)).json();
  const a10 = await (await fetch(`${base}/api/courses?level=After%2010th&limit=1`)).json();
  const a12 = await (await fetch(`${base}/api/courses?level=After%2012th&limit=1`)).json();
  ok('After 10th count in DB', a10.total >= 70, a10.total);
  ok('KEA count in DB = 199', a12.total >= 199, a12.total);
  const s = await (await fetch(`${base}/api/courses?q=MBBS`)).json(); ok('Search MBBS', s.total >= 1, s.total);
  const f = await (await fetch(`${base}/api/courses?category=Technical`)).json(); ok('Filter Technical = 12', f.total >= 12, f.total);
  const first = all.data[0]; const d = await fetch(`${base}/courses/${first._id}`); ok('Course details page', d.status === 200);
  const c = await fetch(`${base}/compare?ids=${all.data[0]._id},${all.data[1]._id}`); ok('Compare page', c.status === 200);
  const a = await fetch(`${base}/admin`, { redirect: 'manual' }); ok('Admin protected (redirects)', a.status === 302);
  const bad = await fetch(`${base}/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'email=x@y.z&password=wrong' });
  ok('Bad login rejected', bad.status === 401 || bad.status === 429, bad.status);
  console.log(checks.every(Boolean) ? '\nALL SMOKE CHECKS PASSED' : '\nSOME CHECKS FAILED'); process.exit(checks.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e.message); process.exit(1); });
