// Fails the build when the Post-Deploy Checklist tool (web/src/lib/post-deploy-checks.ts)
// drifts from docs/43-post-deploy-checks.md, the source of truth.
//
// Checked: the same check ids in the same order as the docs/43 checklist table, the same
// scope per check, and every tool anchor pointing at an existing docs/43 check heading.
// The lib is read as text (this script runs before the TypeScript build).

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const doc = readFileSync(join(here, '../../docs/43-post-deploy-checks.md'), 'utf8').replace(/\r\n/g, '\n');
const lib = readFileSync(join(here, '../src/lib/post-deploy-checks.ts'), 'utf8').replace(/\r\n/g, '\n');

const errors = [];

// --- docs/43: checklist table and check headings -------------------------------
const tableStart = doc.indexOf('## 4. Checklist');
if (tableStart < 0) errors.push('docs/43: "## 4. Checklist" section not found');
const docRows = [];
for (const line of doc.slice(tableStart).split('\n')) {
  const m = line.match(/^\|\s*([0-9]+[a-z]?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|/);
  if (m) docRows.push({ id: m[1], scope: m[3] });
}

// GitHub-style slug, as the site's markdown renderer produces it.
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/ /g, '-');
const headings = new Map();
for (const m of doc.matchAll(/^#### (\d+)\. (.+)$/gm)) headings.set(m[1], slug(`${m[1]}. ${m[2]}`));

// --- lib: scopes, anchors, checks ------------------------------------------------
const scopeLabels = new Map();
for (const m of lib.matchAll(/\{ id: '(\w+)', label: '([^']+)'/g)) scopeLabels.set(m[1], m[2]);
const anchors = new Map();
const aBlock = lib.match(/const A = \{([\s\S]*?)\} as const;/);
if (!aBlock) errors.push('lib: anchor map "const A" not found');
else for (const m of aBlock[1].matchAll(/(c\d+): '([^']+)'/g)) anchors.set(m[1], m[2]);

const checksBlock = lib.slice(lib.indexOf('export const CHECKS'));
const libChecks = [];
for (const m of checksBlock.matchAll(/id: '([0-9]+[a-z]?)',[\s\S]*?scope: '(\w+)',[\s\S]*?anchor: A\.(c\d+),/g)) {
  libChecks.push({ id: m[1], scope: m[2], anchorKey: m[3] });
}

// --- compare -------------------------------------------------------------------------
const docIds = docRows.map((r) => r.id).join(' ');
const libIds = libChecks.map((c) => c.id).join(' ');
if (docIds !== libIds) errors.push(`check ids differ\n    docs/43: ${docIds}\n    tool:    ${libIds}`);

for (const c of libChecks) {
  const row = docRows.find((r) => r.id === c.id);
  const label = scopeLabels.get(c.scope);
  if (row && label !== row.scope) errors.push(`check ${c.id}: scope "${label}" in the tool, "${row.scope}" in docs/43`);
  const want = headings.get(c.id.replace(/[a-z]$/, ''));
  const have = anchors.get(c.anchorKey);
  if (!want) errors.push(`check ${c.id}: no "#### ${c.id.replace(/[a-z]$/, '')}." heading in docs/43`);
  else if (want !== have) errors.push(`check ${c.id}: anchor "${have}" but the docs/43 heading is "${want}"`);
}

if (errors.length) {
  console.error('check-postdeploy-sync: the Post-Deploy Checklist tool and docs/43 differ:');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`check-postdeploy-sync: ${libChecks.length} checks in sync with docs/43`);
