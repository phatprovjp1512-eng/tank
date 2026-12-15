// Compact Worker ESM. Each resource has its own URL for caching and responsive loading.
import fs from 'node:fs';
const mime = {png:'image/png',svg:'image/svg+xml',css:'text/css',js:'application/javascript',woff2:'font/woff2',txt:'text/plain'};
const files = fs.readdirSync('dist').filter(file => file.split('.').pop() in mime);
const assets = Object.fromEntries(files.map(file=>['/'+file,[mime[file.split('.').pop()],fs.readFileSync('dist/'+file).toString('base64')]]));
const src = fs.readFileSync('worker/index.mjs','utf8');
const html = fs.readFileSync('dist/index.html','utf8');
fs.mkdirSync('dist/server',{recursive:true});
fs.mkdirSync('dist/.openai',{recursive:true});
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
fs.writeFileSync('dist/server/index.js',src+'\nconst page='+JSON.stringify(html)+';\nconst assets='+JSON.stringify(assets)+';\n');
