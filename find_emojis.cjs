const fs = require('fs');
const path = require('path');

const target = process.argv[2];
const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/u;

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      if (file !== 'node_modules' && file !== 'dist') results = results.concat(walk(fullPath));
    } else if (/\.(jsx?|tsx?)$/.test(file)) {
      results.push(fullPath);
    }
  });
  return results;
}

const files = walk('./frontend/src').filter(f => !target || f.toLowerCase().includes(target.toLowerCase()));
let total = 0;
files.forEach(f => {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  const matches = [];
  lines.forEach((l, idx) => {
    if (emojiRegex.test(l)) matches.push({ line: idx + 1, text: l.trim() });
  });
  if (matches.length > 0) {
    console.log(`\n=== ${f} (${matches.length}) ===`);
    matches.forEach(m => console.log(`  L${m.line}: ${m.text}`));
    total += matches.length;
  }
});
console.log(`\nTotal matches: ${total}`);
