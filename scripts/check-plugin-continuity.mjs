import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const digest = data => createHash('sha256').update(data).digest('hex');
const versionPattern = /^\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?$/;

// The catalogue is newest first. Historical rollback targets predate this gate.
export function selection(catalogue) {
  const version = catalogue.latest.windows_preview || catalogue.latest.preview;
  const windows = catalogue.releases.filter(r => r.platforms?.['windows-x64']);
  const index = windows.findIndex(r => r.version === version);
  const baseline = windows.findIndex(r => r.version === '0.5.0-beta.100');
  assert(index >= 0 && baseline >= 0, 'Missing Windows selection or continuity baseline');
  if (index >= baseline) return null;
  const previous = windows[index + 1].version;
  assert(versionPattern.test(version) && versionPattern.test(previous) && version !== previous);
  return {version, previous};
}

// Run privately against the complete release registry. Never print private rows.
export function coverage(rows, {version, previous}) {
  assert(Array.isArray(rows));
  const checked = new Map();
  for (const root of rows) {
    if (root.platform !== 'win32' || root.arch !== 'x64' || !root.enabled) continue;
    for (const [lane, entry] of [['stable', root], ['beta', root.beta]]) {
      if (!entry?.enabled || !entry.compatibleReleases) continue;
      const pick = v => {
        const matches = entry.compatibleReleases.filter(r => r.companionVersions.includes(v));
        assert(matches.length <= 1, 'Ambiguous host mapping');
        return matches[0] ?? (entry.compatibleFallback === 'root' ? entry : undefined);
      };
      const before = pick(previous);
      if (!before?.enabled) continue;
      const after = pick(version);
      assert(after?.enabled, 'Existing plugin lane missing from candidate registry');
      assert(after.id === root.id && after.platform === root.platform && after.arch === root.arch);
      assert(/^[0-9a-f]{64}$/.test(after.sha256) && after.generation >= before.generation);
      const key = root.id + '/' + lane;
      assert(!checked.has(key));
      checked.set(key, [before.sha256, after.sha256]);
    }
  }
  assert(checked.size > 0, 'No previous compatibility lanes verified');
  return digest(JSON.stringify([...checked].sort()));
}

export async function continuity(root, catalogue, rows) {
  const target = selection(catalogue);
  if (!target) return;
  const raw = await readFile(resolve(root, 'release-approvals', target.version + '.json'));
  assert.equal(JSON.parse(raw).release.version, target.version);
  const expected = {schema: 1, ...target, approval_sha256: digest(raw)};
  if (rows) return {...expected, coverage_sha256: coverage(rows, target)};
  const proof = JSON.parse(await readFile(resolve(root, 'release-evidence', target.version + '-plugin-continuity.json')));
  const {coverage_sha256, ...actual} = proof;
  assert.deepEqual(actual, expected, 'Stale plugin continuity evidence');
  assert.match(coverage_sha256, /^[0-9a-f]{64}$/);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let input = '';
  for await (const part of process.stdin.setEncoding('utf8')) input += part;
  const proof = await continuity('.', JSON.parse(await readFile('releases.json')), JSON.parse(input));
  assert(proof, 'No new Windows selection');
  console.log(JSON.stringify(proof, null, 2));
}
