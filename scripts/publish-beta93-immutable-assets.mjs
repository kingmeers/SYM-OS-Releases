import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {checkScopedNative,checkEvidenceFiles} from './check-beta93-native.mjs';
export const VERSION='0.5.0-beta.93';
export const APPROVAL=`release-approvals/${VERSION}-immutable-assets.json`;
export const NATIVE=`release-evidence/${VERSION}-native-platforms.json`;
export const SCOPE=`release-evidence/${VERSION}-immutable-assets-scope.json`;
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function publishImmutableAssets({approvalRef,operation='publish',approval=APPROVAL,dryRun=true,read=p=>fs.readFile(p),publish}) {
 assert(/^[a-f0-9]{40}$/.test(approvalRef||''),'Exact reviewed approval commit required');
 assert(operation==='publish','Only immutable publish is permitted');
 assert(approval===APPROVAL,'Only the fixed reviewed beta93 approval path is permitted');
 assert(typeof dryRun==='boolean','Explicit boolean dry-run required');
 const catalogueBefore=await read('releases.json');
 assert(!JSON.parse(catalogueBefore).releases.some(r=>r.version===VERSION),'Bootstrap version must remain excluded from catalogue');
 const [approvalBytes,nativeBytes,scopeBytes]=await Promise.all([read(APPROVAL),read(NATIVE),read(SCOPE)]);
 const a=JSON.parse(approvalBytes),n=JSON.parse(nativeBytes),s=JSON.parse(scopeBytes);
 assert(a.finalized===true&&a.nativeAcceptance===true&&a.releaseSignoff===true&&a.release.version===VERSION,'Finalized immutable artifact and native GUI signoff required');
 assert(s.kind==='sym.immutable-assets-bootstrap'&&s.version===VERSION&&s.operation==='publish','Explicit immutable bootstrap scope required');
 assert(s.finalHelperAcceptance===false&&s.channelPromotionApproved===false&&s.nativeGuiAcceptance===true,'Bootstrap cannot authorize promotion or claim installed candidate-helper acceptance');
 assert(s.approvalSha256===sha(approvalBytes)&&s.nativeEvidenceSha256===sha(nativeBytes),'Exact reviewed approval/evidence digest required');
 assert(a.evidence.some(e=>e.file===NATIVE.split('/').at(-1)&&e.sha256===sha(nativeBytes)),'Approval must bind actual native evidence');
 const eqBytes=await read('release-evidence/0.5.0-beta.93-dependency-equivalence.json');checkScopedNative(n,eqBytes);await checkEvidenceFiles(n,read);
 for(const ref of [...Object.values(n.platform_acceptance).flatMap(x=>Object.values(x.evidence)),{file:'0.5.0-beta.93-dependency-equivalence.json',sha256:n.dependencyEquivalenceSha256}])assert(a.evidence.some(x=>x.file===ref.file&&x.sha256===ref.sha256),'Approval must bind every platform/dependency proof');
 assert(s.runtimeSource===n.runtime_source,'Wrong runtime source');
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
