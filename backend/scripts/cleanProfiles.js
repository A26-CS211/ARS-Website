const fs = require('fs');
const path = require('path');

// Clean profiles: remove inherits and compatible_printers to make them standalone
const profilesDir = path.join(__dirname, '../profiles');

function cleanProfile(filePath) {
  const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  // Remove inheritance and compatibility checks
  delete content.inherits;
  delete content.compatible_printers;
  delete content.compatible_printers_condition;
  delete content.compatible_prints;
  delete content.compatible_prints_condition;

  // Ensure type and from are set
  if (!content.from) content.from = "User";

  fs.writeFileSync(filePath, JSON.stringify(content, null, '\t'));
  console.log(`Cleaned: ${path.basename(filePath)}`);
}

// Clean all profiles
['machine', 'filament', 'process'].forEach(type => {
  const dir = path.join(profilesDir, type);
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

  files.forEach(file => {
    cleanProfile(path.join(dir, file));
  });
});

console.log('All profiles cleaned - removed inherits and compatible_* fields');
