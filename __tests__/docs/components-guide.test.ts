import { readFileSync } from 'fs';
import { join } from 'path';
import * as components from '@/components';

const guide = readFileSync(join(__dirname, '../../docs/COMPONENTS.md'), 'utf8');
const documented = [...guide.matchAll(/^### `(\w+)`$/gm)].map(([, name]) => name).sort();

describe('docs/COMPONENTS.md', () => {
  it('has exactly one entry for every component exported from @/components', () => {
    expect(documented).toEqual(Object.keys(components).sort());
  });
});
