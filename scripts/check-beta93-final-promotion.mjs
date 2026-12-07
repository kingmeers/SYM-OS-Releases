import assert from 'node:assert/strict';import fs from 'node:fs/promises';import {pathToFileURL} from 'node:url';
import {VERSION,SOURCE,MERGE,EQUIVALENCE,sha,checkScopedNative,checkEvidenceFiles} from './check-beta93-native.mjs';
export const PINS={native:'382b80f2cee921e4d27f853adfac05b938301283c1fe917171aed6c986b710e6',release:'56706dedcbe328897abd6c1be800c3d8685231e6b825d0323c1a693225e52d73',releaseId:472929103,immutable:'a8cc3d92bf9f7174eb253144b44facc37d2bb1b3920d32a1b2820bfd13c89c47',target:'1985f5050538e02bcf4f88431f0077b242c80ce2'};
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export async function checkFinalPromotion({read=p=>fs.readFile(p),recoveryVersion='',catalogue,pins=PINS}={}){
 const c=catalogue||JSON.parse(await read('releases.json'));if(![c.latest?.preview,c.latest?.windows_preview,recoveryVersion].includes(VERSION))return {required:false};
 assert(/^[a-f0-9]{64}$/.test(pins.immutable)&&/^[a-f0-9]{40}$/.test(pins.target),'Final reviewed immutable approval/tag pins required');
 const [normal,immutable,native,scopeBytes,finalBytes,eq]=await Promise.all([read(`release-approvals/${VERSION}.json`),read(`release-approvals/${VERSION}-immutable-assets.json`),read(`release-evidence/${VERSION}-native-platforms.json`),read(`release-evidence/${VERSION}-final-promotion.json`),read(`release-evidence/${VERSION}-final-platforms.json`),read(`release-evidence/${VERSION}-dependency-equivalence.json`)]);
 assert.equal(sha(immutable),pins.immutable,'Frozen immutable approval changed');assert.equal(sha(native),pins.native,'Frozen native evidence changed');assert.equal(sha(normal),sha(immutable),'Reservation bytes changed');assert.equal(sha(finalBytes),sha(native),'Scoped final evidence must preserve truthful native qualification');
 const a=JSON.parse(normal),s=JSON.parse(scopeBytes),n=JSON.parse(native);checkScopedNative(n,eq);await checkEvidenceFiles(n,read);
 assert.equal(sha(JSON.stringify(canonical(a.release))),pins.release,'Frozen thirty-asset release changed');
 assert(a.finalized===true&&a.nativeAcceptance===true&&a.releaseSignoff===true&&a.releaseId===pins.releaseId&&a.revision===pins.target&&a.tag==='v'+VERSION);
 assert(a.approvedAssets.length===30&&new Set(a.approvedAssets.map(x=>x.name)).size===30&&a.release.assets.length===30&&new Set(a.release.assets.map(x=>x.filename)).size===30);
 for(const asset of a.release.assets){const row=a.approvedAssets.find(x=>x.name===asset.filename);assert(row&&row.sha256===asset.sha256&&row.size===asset.size&&Number.isInteger(row.id)&&row.id>0);}
 assert(s.kind==='sym.scoped-native-final-promotion'&&s.version===VERSION&&s.runtimeSource===SOURCE&&s.sourceMerge===MERGE&&s.tagTarget===pins.target&&s.releaseId===pins.releaseId);
 assert(s.immutableApprovalSha256===sha(immutable)&&s.nativeEvidenceSha256===sha(native)&&s.dependencyEquivalenceSha256===EQUIVALENCE&&s.installedCandidateHelperAcceptance===false);
 for(const ref of [...Object.values(n.platform_acceptance).flatMap(x=>Object.values(x.evidence)),{file:`${VERSION}-dependency-equivalence.json`,sha256:EQUIVALENCE},{file:`${VERSION}-native-platforms.json`,sha256:sha(native)}])assert(a.evidence.some(x=>x.file===ref.file&&x.sha256===ref.sha256),'Approval missing evidence binding');
 const entries=c.releases.filter(x=>x.version===VERSION);assert.equal(entries.length,1);const entry=entries[0];assert(entry.published===true&&entry.channel==='preview'&&entry.source_commit===SOURCE&&entry.tag==='v'+VERSION);
 const targets={'linux-x64-deb':'linux-x64.deb','linux-x64-appimage':'linux-x64.AppImage','windows-x64':'windows-x64.exe','macos-x64':'macos-x64.dmg','macos-arm64':'macos-arm64.dmg'};assert.deepEqual(Object.keys(entry.platforms).sort(),Object.keys(targets).sort());
 for(const [key,target]of Object.entries(targets)){const rows=a.release.assets.filter(x=>x.role==='installer'&&x.target===target);assert.equal(rows.length,1);const x=rows[0],v=entry.platforms[key];assert(v.filename===x.filename&&v.sha256===x.sha256&&v.size_bytes===x.size&&v.download_url===x.url&&v.source_commit===SOURCE&&v.runtime_commit===SOURCE);}
 return {required:true,verified:true,version:VERSION,installedCandidateHelperClaim:false,feedPromoted:false};
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)console.log(JSON.stringify(await checkFinalPromotion({recoveryVersion:process.env.RECOVERY_VERSION||''})));
