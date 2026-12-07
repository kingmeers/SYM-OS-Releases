import assert from 'node:assert/strict';
import crypto from 'node:crypto';
export const VERSION='0.5.0-beta.93';
export const SOURCE='ae6633263c52f725de9d006fdccbefc1691164b2';
export const MERGE='60c2fd922d46373fb65a492df3b251c538b304ba';
export const EQUIVALENCE='8a2195f3ebb984bce8ea21e057ff4d87e964eeeac1614bcfad1d7955dc540d7e';
export const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
export function checkScopedNative(n,eqBytes){
 assert.equal(sha(eqBytes),EQUIVALENCE,'Frozen dependency equivalence changed');
 const eq=JSON.parse(eqBytes);
 assert(eq.candidate_source===SOURCE&&eq.baseline_source==='282da8b889f54e37a0b73822e36a93b03783d75f');
 assert(Object.keys(eq.files).length===325&&Object.values(eq.files).every(x=>x.baseline===x.candidate&&/^[a-f0-9]{64}$/.test(x.candidate)));
 assert(n.version===VERSION&&n.runtime_source===SOURCE&&n.source_merge===MERGE&&n.ci_source===SOURCE&&n.ci_run===47915843332);
 assert(n.qualificationPhase==='scoped_native_dependency_equivalence'&&n.channelPromotionQualified===false&&n.customerAcceptance===false);
 assert(n.dependencyEquivalenceSha256===EQUIVALENCE&&n.cached_dependency_acceptance.evidenceSha256===eq.cachedEvidence.sha256&&n.cached_dependency_acceptance.fileCount===325);
 const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
 assert.equal(sha(JSON.stringify(canonical(n.cached_dependency_acceptance))),'e74fb2c3d4305193c7de54155146d793a0916482432a02b499d00c24a65e07a9','Cached qualification altered');
 const hosts=['intel','linux','silicon','windows'];assert.deepEqual(Object.keys(n.platform_acceptance).sort(),hosts);
 assert.deepEqual(Object.keys(n.cached_dependency_acceptance.helperBaselines).sort(),hosts);
 const names=['installed-resources','installed-ui','installed-plugin-ui','installed-readable','installed-quick','installed-visibility','installed-design-pick','installed-approval','installed-notices'].sort();
 for(const host of hosts){
  const row=n.platform_acceptance[host];assert(row.ready===true&&row.version===VERSION&&/^[a-f0-9]{64}$/.test(row.archiveSha256));
  assert.deepEqual(row.checks.map(x=>x.name).sort(),names);assert(row.checks.every(x=>x.ok===true));
  assert.deepEqual(Object.keys(row.evidence).sort(),['suite','resources','final','quick','hidden','pass_regressions'].sort());
  for(const ref of Object.values(row.evidence)){assert.deepEqual(Object.keys(ref).sort(),['file','sha256']);assert(/^[a-f0-9]{64}$/.test(ref.sha256)&&!ref.file.includes('/')&&!ref.file.includes('\\'));}
  const h=n.cached_dependency_acceptance.helperBaselines[host];assert(h.ready===true&&h.godModeEnabled===false&&h.comparison==='prior_installed_runtime_not_candidate_acceptance');
 }
 assert(n.ci_jobs.length===3&&n.ci_jobs.every(x=>x.conclusion==='success'));assert.deepEqual(n.ci_jobs.map(x=>x.name).sort(),['policy (ubuntu-latest)','policy (macos-15-intel)','policy (windows-latest)'].sort());
 assert(n.live_arm_acceptance.installed===true&&n.live_arm_acceptance.readOnlyBrowser===true&&n.live_arm_acceptance.accountPreserved===true&&/^[a-f0-9]{64}$/.test(n.live_arm_acceptance.evidenceSha256));
 assert.deepEqual(Object.keys(n.mac_notarization).sort(),['arm64','x64']);for(const r of Object.values(n.mac_notarization))assert(r.trustVerified===true&&r.app.status==='Accepted'&&r.dmg.status==='Accepted');
 const backend=n.backend_parser_acceptance;assert(backend.source==='c9c76287d1e6a6c7bdfcc82f0ef14ebac6df2932'&&backend.ready===true&&backend.target==='production'&&backend.nativeTrafficVerified===true&&backend.credentialGuardsVerified===true);
 return {verified:true,version:VERSION,installedCandidateHelperClaim:false};
}

export async function checkEvidenceFiles(n,read){
 for(const [host,row] of Object.entries(n.platform_acceptance))for(const [kind,ref] of Object.entries(row.evidence)){
  assert.equal(ref.file,`beta93-${host}-${kind}.json`,'Fixed platform evidence filename required');
  const bytes=await read('release-evidence/'+ref.file);assert.equal(sha(bytes),ref.sha256,'Platform evidence digest mismatch');const proof=JSON.parse(bytes);
  assert(proof.kind==='sym.native.platform-evidence'&&proof.version===VERSION&&proof.source===SOURCE&&proof.host===host&&proof.testFamily===kind&&/^[a-f0-9]{64}$/.test(proof.originalPrivateReceiptSha256),'Wrong platform proof provenance');
 }
 return true;
}
