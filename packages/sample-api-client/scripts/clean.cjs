const { rmSync } = require('node:fs');
const { join } = require('node:path');

for (const folder of ['dist', 'src/generated']) {
  rmSync(join(__dirname, '..', folder), { recursive: true, force: true });
}
