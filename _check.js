const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('js/main.js', 'utf8');
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const used = [...js.matchAll(/\$\("#([A-Za-z0-9_-]+)"/g)].map(m => m[1]);
const missing = [...new Set(used)].filter(i => !ids.has(i));
console.log('IDs no HTML:', ids.size);
console.log('IDs usados no JS:', new Set(used).size);
console.log('FALTANDO:', missing);

// admin
const ahtml = fs.readFileSync('admin.html', 'utf8');
const ajs = fs.readFileSync('js/admin.js', 'utf8');
const aids = new Set([...ahtml.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const aused = [...ajs.matchAll(/\$\("#([A-Za-z0-9_-]+)"/g)].map(m => m[1]);
console.log('ADMIN faltando:', [...new Set(aused)].filter(i => !aids.has(i)));
