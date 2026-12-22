const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'www');
fs.mkdirSync(output, { recursive: true });

for (const filename of ['index.html', 'question-banks.js', 'cbt-logo.png']) {
    fs.copyFileSync(path.join(root, filename), path.join(output, filename));
}
