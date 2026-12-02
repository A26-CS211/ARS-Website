const fs = require('fs');
const path = require('path');

const PROFILES_DIR = path.join(__dirname, '../profiles');

function flattenArrayValues(obj) {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    if (Array.isArray(value)) {
      // Take first element if array
      result[key] = value[0];
    } else {
      result[key] = value;
    }
  }
  return result;
}

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  let count = 0;

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      count += processDirectory(filePath);
    } else if (file.endsWith('.json')) {
      const content = fs.readFileSync(filePath, 'utf8');
      const config = JSON.parse(content);
      const flattened = flattenArrayValues(config);
      fs.writeFileSync(filePath, JSON.stringify(flattened, null, 2));
      console.log(`✓ Flattened ${path.relative(PROFILES_DIR, filePath)}`);
      count++;
    }
  }

  return count;
}

console.log('Flattening array values in profiles...\n');
const total = processDirectory(PROFILES_DIR);
console.log(`\n✓ Total profiles flattened: ${total}`);
