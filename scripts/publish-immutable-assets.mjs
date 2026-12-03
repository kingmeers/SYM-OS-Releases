import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const VERSION='0.5.0-beta.90';
export const APPROVAL=`release-approvals/${VERSION}-immutable-assets.json`;
export const NATIVE=`release-evidence/${VERSION}-native-platforms.json`;
export const SCOPE=`release-evidence/${VERSION}-immutable-assets-scope.json`;
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function publishImmutableAssets({approvalRef,operation='publish',approval=APPROVAL,dryRun=true,read=p=>fs.readFile(p),publish}) {
 assert(/^[a-f0-9]{40}$/.test(approvalRef||''),'Exact reviewed approval commit required');
 assert(operation==='publish','Only immutable publish is permitted');
 assert(approval===APPROVAL,'Only the fixed reviewed beta90 approval path is permitted');
 assert(typeof dryRun==='boolean','Explicit boolean dry-run required');
 const catalogueBefore=await read('releases.json');
 assert(!JSON.parse(catalogueBefore).releases.some(r=>r.version===VERSION),'Bootstrap version must remain excluded from catalogue');
 const [approvalBytes,nativeBytes,scopeBytes]=await Promise.all([read(APPROVAL),read(NATIVE),read(SCOPE)]);
 const a=JSON.parse(approvalBytes),n=JSON.parse(nativeBytes),s=JSON.parse(scopeBytes);
 assert(a.finalized===true&&a.nativeAcceptance===true&&a.releaseSignoff===true&&a.release.version===VERSION,'Finalized immutable artifact and native GUI signoff required');
 assert(s.kind==='sym.immutable-assets-bootstrap'&&s.version===VERSION&&s.operation==='publish','Explicit immutable bootstrap scope required');
 assert(s.finalHelperAcceptance===false&&s.channelPromotionApproved===false&&s.nativeGuiAcceptance===true,'Bootstrap cannot authorize promotion or claim helper90 acceptance');
 assert(s.approvalSha256===sha(approvalBytes)&&s.nativeEvidenceSha256===sha(nativeBytes),'Exact reviewed approval/evidence digest required');
 assert(a.evidence.some(e=>e.file===NATIVE.split('/').at(-1)&&e.sha256===sha(nativeBytes)),'Approval must bind actual native evidence');
 assert(n.version===VERSION&&n.qualificationPhase==='immutable_assets_prepublication'&&n.channelPromotionQualified===false,'Wrong native evidence phase');
 assert(/^[a-f0-9]{40}$/.test(n.runtime_source)&&s.runtimeSource===n.runtime_source,'Wrong runtime source');
 const hosts=['intel','linux','silicon','windows'];
 const baselines={intel:'0.5.0-beta.89',linux:'0.5.0-beta.89',silicon:'0.5.0-beta.89',windows:'0.5.0-beta.87'};
 assert.deepEqual(Object.keys(n.installed_privileged_helper_acceptance.platforms).sort(),hosts,'Four helper baseline reports required');
 for(const host of hosts){
  const h=n.installed_privileged_helper_acceptance.platforms[host],gui=n.liveAccountReadback[host],answer=n.ordinary_approval_acceptance[host];
  assert(h.ready===true&&h.godModeEnabled===false&&h.comparison==='prior_installed_runtime_not_candidate_acceptance'&&h.runtime.version===baselines[host],'Only truthful mixed prior helper baselines are permitted');
  assert(/^[a-f0-9]{40}$/.test(h.baselineSource)&&/^[a-f0-9]{64}$/.test(h.runtime.shell_sha256)&&/^[a-f0-9]{64}$/.test(h.receiptSha256),'Actual baseline source, shell and receipt digests required');
  assert(gui.ready===true&&gui.version===VERSION,'Installed beta90 GUI acceptance required');
  assert(answer.ordinaryApprovalNoOsPassword===true&&answer.osConfirmationStubbed===false&&answer.productionRequests===0&&answer.duplicateBlocked===true,'Installed ordinary approval guards required');
 }
 const args=['publish','--approval',APPROVAL,'--evidence','release-evidence','--download',...(dryRun?['--dry-run']:[]),'--receipt',`receipts/${VERSION}-immutable-assets${dryRun?'-dry-run':''}.json`];
 const result=await publish(args);
 assert.equal(sha(await read('releases.json')),sha(catalogueBefore),'Catalogue must remain byte-identical');
 return result;
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 assert(['true','false'].includes(process.env.BOOTSTRAP_DRY_RUN),'Explicit dry-run input required');
 const {main}=await import('../../publisher/scripts/publish.js');await fs.mkdir('receipts',{recursive:true});
 await publishImmutableAssets({approvalRef:process.env.APPROVAL_REF,dryRun:process.env.BOOTSTRAP_DRY_RUN==='true',publish:main});
}
