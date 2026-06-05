const fs = require('fs');
const path = require('path');

// Minimal valid 1x1 PNG (transparent)
const TRANSPARENT_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64'
);

// Minimal valid 1x1 PNG (green: #00ff41)
const GREEN_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAMAAAAoyzS7AAAABlBMVEUAAAAA/0FhXuQXAAAAAXRSTlMAQObYZgAAAApJREFUCNdjYAACAAAFAAGq1chRAAAAAElFTkSuQmCC',
  'base64'
);

const assets = [
  ['assets/images/icon.png', GREEN_PNG],
  ['assets/images/splash-icon.png', GREEN_PNG],
  ['assets/images/adaptive-icon.png', GREEN_PNG],
  ['assets/images/favicon.png', GREEN_PNG],
];

for (const [filePath, data] of assets) {
  const fullPath = path.join(__dirname, '..', filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  if (!fs.existsSync(fullPath)) {
    fs.writeFileSync(fullPath, data);
    console.log(`Created: ${filePath}`);
  } else {
    console.log(`Exists:  ${filePath}`);
  }
}
console.log('Assets ready.');
