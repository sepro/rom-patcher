import { existsSync } from 'node:fs';

const requiredFiles = [
  'patches/dkl-dixie-release/build_dixie.py',
  'patches/jurassic-park-dx/patch.py'
];

const missingFiles = requiredFiles.filter((file) => !existsSync(file));

if (missingFiles.length > 0) {
  console.error('The ROM hacks are missing:\n  ' + missingFiles.join('\n  '));
  console.error('Fetch them with: git submodule update --init');
  process.exit(1);
}
