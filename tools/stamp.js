// Writes the list of files and a version into sw.js, so installed copies pick up every change.
// Run before each push: node tools/stamp.js   (add --check to only report whether it is up to date)
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..');
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(d + '/' + f.name) : [d + '/' + f.name]);
const files = ['index.html', ...['js', 'media', 'fonts', 'icons'].flatMap(walk)].filter(f => !/LICENSE|\/\./.test(f)).sort();
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), blank = sw.replace(/const VERSION = .*/, '').replace(/const SHELL = .*/, ''), h = crypto.createHash('sha256').update(blank);
for (const f of files) h.update(f).update(fs.readFileSync(path.join(root, f)));
const out = sw.replace(/const VERSION = .*/, `const VERSION = 'whatgoes-${h.digest('hex').slice(0, 10)}';`).replace(/const SHELL = .*/, `const SHELL = ${JSON.stringify(['./', ...files])};`);
if (process.argv.includes('--check')) { console.log(out === sw ? 'sw.js is up to date' : 'sw.js is out of date: run node tools/stamp.js'); process.exit(out === sw ? 0 : 1); }
fs.writeFileSync(path.join(root, 'sw.js'), out); console.log(`${files.length} files, ${out.match(/const VERSION = '(.*)'/)[1]}`);
