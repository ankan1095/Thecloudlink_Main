import fs from 'fs';
import path from 'path';

function findFiles(dir, exts) {
  let files = [];
  fs.readdirSync(dir).forEach(file => {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) {
      files = files.concat(findFiles(full, exts));
    } else if (exts.some(ext => file.endsWith(ext))) {
      files.push(full);
    }
  });
  return files;
}

const srcFiles = findFiles('src', ['.jsx', '.tsx', '.js', '.ts', '.css']);
const results = {};
let totalDarkCount = 0;

srcFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  // Match dark: in class names or strings
  const matches = content.match(/\bdark:[a-zA-Z0-9_\-\/\[\]#.%]+/g);
  if (matches && matches.length > 0) {
    results[file.replace(/\\/g, '/')] = matches.length;
    totalDarkCount += matches.length;
  }
});

console.log('Total dark: occurrences in src/:', totalDarkCount);
console.log('Files with dark: utilities:');
for (const f in results) {
  console.log(`  ${f}: ${results[f]}`);
}

