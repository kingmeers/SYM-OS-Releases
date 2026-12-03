import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {checkFinalPromotion,VERSION} from '../scripts/check-beta89-final-promotion.mjs';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canonical=x=>JSON.stringify(x&&typeof x==='object'?Array.isArray(x)?x.map(v=>JSON.parse(canonical(v))):Object.fromEntries(Object.keys(x).sort().map(k=>[k,JSON.parse(canonical(x[k]))])):x);
async function fixture(){
 const files=new Map(), put=(p,v)=>files.set(p,Buffer.from(JSON.stringify(v)));
 const ib=await fs.readFile(`release-approvals/${VERSION}-immutable-assets.json`),nb=await fs.readFile(`release-evidence/${VERSION}-native-platforms.json`),a=JSON.parse(ib),n=JSON.parse(nb);
 files.set(`release-approvals/${VERSION}.json`,ib);files.set(`release-approvals/${VERSION}-immutable-assets.json`,ib);files.set(`release-evidence/${VERSION}-native-platforms.json`,nb);
 const ids={linux:'d3d642d8f22a65c5ac7283e886799ab9326aa19769399217152e73f435d021a5',windows:'7269a5f6e3bb5191c9b0be0a16c07a38206df697bbcfc0a2e65953c321d919e6',intel:'fc8a9548811b77e84a95d256122d228b6396fde08e7c5e5e46110179e786a141',silicon:'80b6a1c7b08ddff822108eb209b06adffadde4f5caea68f5891d60aa1fd3c481'};
 const raw={version:VERSION,apiSpec:110,platforms:{}},e={...n,qualificationPhase:'final',installed_privileged_helper_acceptance:{apiSpec:110,platforms:{}}};
 for(const [h,id]of Object.entries(ids)){
  const runtime={version:VERSION,shell_sha256:'fa29964949514bfb81b192b8d3943cbbaa0f2aad96acf2e316ffaa6f51eb736a'},r={status:'succeeded',http_status:200,output:{device_id:id,result:{device_id:id,helper_ready:true,helper_attestation:'native_reported',effective:{'god_mode.enabled':false},apply_state:'applied',revision:42,applied_revision:42,helper_runtime:runtime}}};raw.platforms[h]=r;e.installed_privileged_helper_acceptance.platforms[h]={ready:true,godModeEnabled:false,comparison:'matching',runtime,receiptSha256:sha(canonical(r))};
 }
 const s={kind:'sym.final-promotion',version:VERSION,runtimeSource:n.runtime_source,sourceMerge:n.source_merge,tagTarget:a.revision,releaseId:a.releaseId,apiSpec:110,shellSha256:raw.platforms.linux.output.result.helper_runtime.shell_sha256,immutableApprovalSha256:sha(ib),immutableNativeSha256:sha(nb)};
 const platforms={},keys={'linux-x64.deb':'linux-x64-deb','linux-x64.AppImage':'linux-x64-appimage','windows-x64.exe':'windows-x64','macos-x64.dmg':'macos-x64','macos-arm64.dmg':'macos-arm64'};
 for(const x of a.release.assets)if(x.role==='installer'&&keys[x.target])platforms[keys[x.target]]={filename:x.filename,download_url:x.url,sha256:x.sha256,size_bytes:x.size,source_commit:n.runtime_source,runtime_commit:n.runtime_source};
 const c={latest:{preview:VERSION},releases:[{version:VERSION,published:true,channel:'preview',tag:'v'+VERSION,source_commit:n.runtime_source,platforms}]};
 const refresh=()=>{put(`release-evidence/${VERSION}-final-platforms.json`,e);const sanitized={kind:'sym.sanitized-helper-final-proof',version:raw.version,apiSpec:raw.apiSpec,platforms:{}};for(const [h,r]of Object.entries(raw.platforms)){const v=r.output.result;sanitized.platforms[h]={deviceSha256:v.device_id,status:r.status,httpStatus:r.http_status,helperReady:v.helper_ready,attestation:v.helper_attestation,godModeEnabled:v.effective['god_mode.enabled'],applyState:v.apply_state,revision:v.revision,appliedRevision:v.applied_revision,runtime:v.helper_runtime,originalReceiptSha256:sha(canonical(r))};}put(`release-evidence/${VERSION}-final-helper-readbacks.json`,sanitized);s.finalEvidenceSha256=sha(files.get(`release-evidence/${VERSION}-final-platforms.json`));s.rawReadbacksSha256=sha(files.get(`release-evidence/${VERSION}-final-helper-readbacks.json`));put(`release-evidence/${VERSION}-final-promotion.json`,s);};refresh();
 return {files,e,raw,c,refresh,run:()=>checkFinalPromotion({catalogue:c,read:async p=>{assert(files.has(p),'missing proof');return files.get(p);}})};
}
test('unselected version needs no proof',async()=>assert.deepEqual(await checkFinalPromotion({catalogue:{latest:{preview:'0.5.0-beta.86'}},read:()=>{throw Error('unexpected')}}),{required:false}));
test('recovery89 requires proof',async()=>await assert.rejects(checkFinalPromotion({catalogue:{latest:{}},recoveryVersion:VERSION,read:async()=>{throw Error('missing')}})));
test('synthetic final receipts with exact frozen assets pass',async()=>assert.equal((await(await fixture()).run()).verified,true));
for(const [name,change]of [
 ['old helper',f=>{f.raw.platforms.windows.output.result.helper_runtime.version='0.5.0-beta.87';}],
 ['unapplied',f=>{f.raw.platforms.linux.output.result.applied_revision=41;}],
 ['enabled',f=>{f.raw.platforms.intel.output.result.effective['god_mode.enabled']=true;}],
 ['wrong device',f=>{f.raw.platforms.silicon.output.result.device_id='other';}],
 ['claimed',f=>{f.raw.platforms.silicon.output.result.helper_attestation='claimed';}],
 ['wrong shell',f=>{f.raw.platforms.silicon.output.result.helper_runtime.shell_sha256='0'.repeat(64);}],
 ['baseline only',f=>{f.e.qualificationPhase='immutable_assets_prepublication';}],
 ['wrong source',f=>{f.e.runtime_source='a'.repeat(40);}],
 ['missing host',f=>{delete f.raw.platforms.windows;}],
 ['old asset',f=>{f.c.releases[0].platforms['windows-x64'].sha256='0'.repeat(64);}],
 ['changed approval',f=>{f.files.set(`release-approvals/${VERSION}.json`,Buffer.from('{}'));}]
])test(name+' rejected',async()=>{const f=await fixture();change(f);f.refresh();await assert.rejects(f.run());});
test('missing proof rejected',async()=>{const f=await fixture();f.files.delete(`release-evidence/${VERSION}-final-promotion.json`);await assert.rejects(f.run());});
test('guard precedes recovery and sync',async()=>{const s=await fs.readFile('.github/workflows/publish-downloads.yml','utf8'),p=s.indexOf('node scripts/check-beta89-final-promotion.mjs');assert(p>0&&p<s.indexOf('if [ -n "$RECOVERY_VERSION$RECOVERY_EXPECTED" ]')&&p<s.indexOf('node ../publisher/scripts/sync-approved.js'));});
