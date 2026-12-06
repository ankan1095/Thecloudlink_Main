import fs from 'fs';

const cssFiles = fs.readdirSync('dist/assets').filter(f => f.endsWith('.css'));
const css = fs.readFileSync('dist/assets/' + cssFiles[0], 'utf8');

console.log('prefers-color-scheme count:', css.split('prefers-color-scheme').length - 1);
console.log('data-scheme count:', css.split('data-scheme').length - 1);
const idx = css.indexOf('data-scheme=dark');
console.log('data-scheme=dark index:', idx);
if (idx !== -1) {
  console.log('Sample:', css.slice(idx - 30, idx + 80));
}
