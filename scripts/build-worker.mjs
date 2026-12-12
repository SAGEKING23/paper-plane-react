import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const page = readFileSync('paper-plane-react.html', 'utf8');
const worker = readFileSync('worker/index.js', 'utf8');
mkdirSync('dist/server', { recursive: true });
writeFileSync('dist/server/index.js', 'const page = ' + JSON.stringify(page) + ';\n' + worker);
