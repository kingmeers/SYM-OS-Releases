import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';
const script=new URL('../scripts/check-release-event.py',import.meta.url);
const workflow=fs.readFileSync(new URL('../.github/workflows/publish-downloads.yml',import.meta.url),'utf8');
function run(eventName,tag,catalog={latest:{preview:'0.5.0-beta.82',windows_preview:'0.5.0-beta.81'}}){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sym-selected-release-'));
 try{
  fs.writeFileSync(path.join(dir,'event.json'),JSON.stringify({release:{tag_name:tag}}));
  fs.writeFileSync(path.join(dir,'releases.json'),JSON.stringify(catalog));
  const output=path.join(dir,'output');
  const r=spawnSync('python3',[script.pathname],{cwd:dir,env:{...process.env,GITHUB_EVENT_NAME:eventName,GITHUB_EVENT_PATH:path.join(dir,'event.json'),GITHUB_OUTPUT:output},encoding:'utf8'});
  return {...r,output:fs.existsSync(output)?fs.readFileSync(output,'utf8'):''};
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
test('an unselected published release explicitly skips old-catalogue publication',()=>{
 const r=run('release','v0.5.0-beta.83');assert.equal(r.status,0,r.stderr);assert.equal(r.output,'publish=false\nreason=unselected_release_event\n');assert.match(r.stdout,/No publication attempted/);
});
test('either selected native target retains the full publication path',()=>{
 for(const tag of ['v0.5.0-beta.82','v0.5.0-beta.81','0.5.0-beta.82']){const r=run('release',tag);assert.equal(r.status,0,r.stderr);assert.equal(r.output,'publish=true\nreason=selected_release_event\n');}
});
test('similarly named, plugin and case-varied plugin release events never trigger native publication',()=>{
 for(const tag of ['v0.5.0-beta.82-notices.1','plugins-1.4.8','PLUGINS-1.4.8']){const r=run('release',tag);assert.equal(r.status,0,r.stderr);assert.match(r.output,/^publish=false\n/);}
});
test('push, schedule and manual dispatch preserve reconciliation regardless of release metadata or catalogue',()=>{
 for(const name of ['push','schedule','workflow_dispatch']){const r=run(name,'plugins-1.4.8',null);assert.equal(r.status,0,r.stderr);assert.equal(r.output,'publish=true\nreason=reconciliation_event\n');}
});
test('a corrupt native release selection fails closed without a publish output',()=>{
 const r=run('release','v0.5.0-beta.82',{});assert.notEqual(r.status,0);assert.equal(r.output,'');
});
test('actual workflow guard runs before private checkout and gates every expensive/publication step',()=>{
 assert(workflow.indexOf('id: release_event')<workflow.indexOf('name: Checkout reviewed private publisher'));
 const blocks=workflow.split(/^      - /m);
 for(const marker of ['name: Checkout reviewed private publisher','uses: actions/setup-node@','name: Validate selected preview aliases','name: Verify publisher from clean dependencies','name: Diagnose one frozen public alias','name: Publish approved inventory','name: Keep sanitized operation receipts']){
  const block=blocks.find(b=>b.startsWith(marker));assert(block,marker);
  const expr=/^        if: \$\{\{ (.+) \}\}$/m.exec(block)?.[1];assert(expr,marker);
  for(const publish of ['false','true']){
   const inputs={plugin_version:'',publish_only_version:'',diagnose_alias:marker.includes('Diagnose')?'macos-x64.dmg':'',diagnose_expected_sha256:''};
   const result=vm.runInNewContext(expr,{steps:{release_event:{outputs:{publish}}},inputs,always:()=>true},{timeout:100});assert.equal(Boolean(result),publish==='true',marker+':'+publish);
  }
 }
 assert.match(workflow,/concurrency:\n  group: sym-downloads-preview\n  cancel-in-progress: false/);
 assert.match(workflow,/run: npm ci --ignore-scripts && node scripts\/bundle-serving.js --check && npm test/);
 assert.match(workflow,/node \.\.\/publisher\/scripts\/sync-approved.js/);
});
