const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(
  __dirname,
  '..',
  'node_modules',
  '@expo',
  'metro-file-map',
  'build',
  'crawlers',
  'node',
  'index.js'
);

if (fs.existsSync(targetFile)) {
  let content = fs.readFileSync(targetFile, 'utf8');
  const targetPattern = 'const isSymbolicLink = entry.isSymbolicLink();';
  const fixedPattern =
    'const isSymbolicLink = entry.isSymbolicLink() && (fs.lstatSync ? !fs.lstatSync(file).isFile() : true);';

  if (content.includes(targetPattern)) {
    content = content.replace(targetPattern, fixedPattern);
    fs.writeFileSync(targetFile, content, 'utf8');
    console.log('[Cars Morales] Metro OneDrive/ReparsePoint fix applied.');
  }
}
