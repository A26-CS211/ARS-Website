const AdmZip = require('adm-zip');
const path = require('path');

const a1File = path.join(__dirname, 'valid_A1_PLA.3mf');
const zip = new AdmZip(a1File);

console.log('=== Entries in valid_A1_PLA.3mf ===');
zip.getEntries().forEach(entry => {
  if (entry.entryName.startsWith('Metadata/')) {
    console.log(entry.entryName);
  }
});

const configEntry = zip.getEntry('Metadata/project_settings.config');
if (configEntry) {
  const content = configEntry.getData().toString('utf8');
  console.log('\n=== First 2000 chars of project_settings.config ===');
  console.log(content.substring(0, 2000));
} else {
  console.log('\nproject_settings.config NOT FOUND');
}
