import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const VERSION='0.5.0-beta.92';
const SOURCE='282da8b889f54e37a0b73822e36a93b03783d75f';
const MERGE='213e676cef06b31582616f19055cf6c825da8328';
const TARGET='5939af392586bf05b56fd53d255a0564a93ef101';
const SHELL='fa29964949514bfb81b192b8d3943cbbaa0f2aad96acf2e316ffaa6f51eb736a';
const IMMUTABLE='8cc6db8b23c6f54a0bc89a9986c16626e0dbbc6ecce4910f0de325f214610364';
const NATIVE='fe8da1f184713e41bea605a5f48128d155bd313981b633c4b605a2ece91ddbd3';
const IDS={linux:'d3d642d8f22a65c5ac7283e886799ab9326aa19769399217152e73f435d021a5',windows:'7269a5f6e3bb5191c9b0be0a16c07a38206df697bbcfc0a2e65953c321d919e6',intel:'fc8a9548811b77e84a95d256122d228b6396fde08e7c5e5e46110179e786a141',silicon:'80b6a1c7b08ddff822108eb209b06adffadde4f5caea68f5891d60aa1fd3c481'};
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function checkFinalPromotion({read=p=>fs.readFile(p),recoveryVersion='',catalogue}={}){
 const c=catalogue||JSON.parse(await read('releases.json'));
 if(![c.latest?.preview,c.latest?.windows_preview,recoveryVersion].includes(VERSION))return {required:false};
 const [normal,immutable,native,scopeBytes,evidenceBytes,rawBytes]=await Promise.all([
  read(`release-approvals/${VERSION}.json`),read(`release-approvals/${VERSION}-immutable-assets.json`),read(`release-evidence/${VERSION}-native-platforms.json`),read(`release-evidence/${VERSION}-final-promotion.json`),read(`release-evidence/${VERSION}-final-platforms.json`),read(`release-evidence/${VERSION}-final-helper-readbacks.json`)]);
 assert.equal(sha(immutable),IMMUTABLE,'Frozen immutable approval changed');assert.equal(sha(native),NATIVE,'Frozen native evidence changed');
 assert.equal(sha(normal),sha(immutable),'Normal approval must preserve immutable reservation bytes');
 const a=JSON.parse(normal),s=JSON.parse(scopeBytes),e=JSON.parse(evidenceBytes),raw=JSON.parse(rawBytes);
 assert.deepEqual(Object.keys(raw).sort(),['kind','version','apiSpec','platforms'].sort(),'Only sanitized proof metadata permitted');
 assert(a.finalized&&a.nativeAcceptance&&a.releaseSignoff&&a.releaseId===470704167&&a.revision===TARGET&&a.tag==='v'+VERSION,'Wrong published release');
 assert(s.kind==='sym.final-promotion'&&s.version===VERSION&&s.runtimeSource===SOURCE&&s.sourceMerge===MERGE&&s.tagTarget===TARGET&&s.releaseId===a.releaseId&&s.apiSpec===113&&s.shellSha256===SHELL,'Wrong final promotion source');
 assert(s.immutableApprovalSha256===sha(immutable)&&s.immutableNativeSha256===sha(native)&&s.finalEvidenceSha256===sha(evidenceBytes)&&s.rawReadbacksSha256===sha(rawBytes),'Final proof digest mismatch');
 assert(e.version===VERSION&&e.runtime_source===SOURCE&&e.source_merge===MERGE&&e.qualificationPhase==='final','Final evidence required');
 assert(raw.kind==='sym.sanitized-helper-final-proof'&&raw.version===VERSION&&raw.apiSpec===113&&e.installed_privileged_helper_acceptance.apiSpec===113,'Wrong native API proof');
 assert.deepEqual(Object.keys(raw.platforms).sort(),Object.keys(IDS).sort());assert.deepEqual(Object.keys(e.installed_privileged_helper_acceptance.platforms).sort(),Object.keys(IDS).sort());
 for(const [host,id]of Object.entries(IDS)){
  const v=raw.platforms[host],n=e.installed_privileged_helper_acceptance.platforms[host];
  assert.deepEqual(Object.keys(v).sort(),['deviceSha256','status','httpStatus','helperReady','attestation','godModeEnabled','applyState','revision','appliedRevision','runtime','originalReceiptSha256'].sort(),'Only sanitized proof fields permitted');
  assert(v.status==='succeeded'&&v.httpStatus===200&&v.deviceSha256===id,'Wrong native device receipt');
  assert(v.helperReady===true&&v.attestation==='native_reported'&&v.godModeEnabled===false&&v.applyState==='applied'&&Number.isInteger(v.revision)&&v.revision>0&&v.appliedRevision===v.revision,'Native helper not ready, OFF and applied');
  assert.deepEqual(v.runtime,{version:VERSION,shell_sha256:SHELL},'Wrong helper runtime');
  assert(n.ready===true&&n.godModeEnabled===false&&n.comparison==='matching','Final helper acceptance missing');
  assert.deepEqual(n.runtime,v.runtime);assert(/^[a-f0-9]{64}$/.test(v.originalReceiptSha256)&&n.receiptSha256===v.originalReceiptSha256,'Original private receipt digest mismatch');
 }
 const entry=c.releases.filter(r=>r.version===VERSION);assert.equal(entry.length,1,'Unique catalogue entry required');
 assert(entry[0].published===true&&entry[0].channel==='preview'&&entry[0].source_commit===SOURCE&&entry[0].tag==='v'+VERSION,'Wrong catalogue source');
 const targets={'linux-x64-deb':'linux-x64.deb','linux-x64-appimage':'linux-x64.AppImage','windows-x64':'windows-x64.exe','macos-x64':'macos-x64.dmg','macos-arm64':'macos-arm64.dmg'};
 assert.deepEqual(Object.keys(entry[0].platforms).sort(),Object.keys(targets).sort());
 for(const [key,target]of Object.entries(targets)){
  const rows=a.release.assets.filter(x=>x.role==='installer'&&x.target===target);assert.equal(rows.length,1);const x=rows[0],v=entry[0].platforms[key];
  assert(v.filename===x.filename&&v.sha256===x.sha256&&v.size_bytes===x.size&&v.download_url===x.url&&v.source_commit===SOURCE&&v.runtime_commit===SOURCE,'Catalogue installer differs from frozen asset');
 }
 return {required:true,verified:true,version:VERSION,feedPromoted:false};
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)console.log(JSON.stringify(await checkFinalPromotion({recoveryVersion:process.env.RECOVERY_VERSION||''})));
