const fs = require('fs');
const path = process.argv[2];
if (!path) { console.error('Usage: node .check_balance.js <file>'); process.exit(2); }
const s = fs.readFileSync(path, 'utf8');
function count(re) { return (s.match(re) || []).length; }
console.log('counts:', {
  openCurly: count(/\{/g), closeCurly: count(/\}/g),
  openParen: count(/\(/g), closeParen: count(/\)/g),
  openBrack: count(/\[/g), closeBrack: count(/\]/g),
  backtick: count(/`/g), singleQuote: count(/'/g), doubleQuote: count(/"/g)
});
// show last 40 lines for context
const lines = s.split(/\r?\n/);
console.log('--- last 60 lines ---');
console.log(lines.slice(-60).map((l,i)=>`${lines.length-60+i+1}: ${l}`).join('\n'));
