import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {checkSelectedAliases} from '../scripts/check-selected-aliases.mjs';
test('current release selections have aliases before any transfer',async()=>{await checkSelectedAliases();});
test('missing files and unapproved targets fail preflight',async t=>{
 const root=await mkdtemp(join(tmpdir(),'sym-alias-test-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await mkdir(join(root,'release-approvals'));
 await writeFile(join(root,'releases.json'),JSON.stringify({latest:{preview:'0.5.0-beta.100'},releases:[{version:'0.5.0-beta.100',platforms:{'windows-x64':{}}}]}));
 await writeFile(join(root,'release-approvals/0.5.0-beta.100.json'),JSON.stringify({release:{assets:[{filename:'proof.txt'}]}}));
 await assert.rejects(checkSelectedAliases(root),{code:'ENOENT'});
 const aliases=join(root,'release-approvals/0.5.0-beta.100.aliases.json');
 await writeFile(aliases,JSON.stringify({'proof.txt':'missing.txt'}));await assert.rejects(checkSelectedAliases(root),/unapproved asset/);
 await writeFile(aliases,JSON.stringify({'proof.txt':'proof.txt'}));assert.deepEqual(await checkSelectedAliases(root),['0.5.0-beta.100']);
});
test('workflow checks aliases before the publication step',async()=>{
 const workflow=await readFile('.github/workflows/publish-downloads.yml','utf8');
 assert(workflow.indexOf('node scripts/check-selected-aliases.mjs')<workflow.indexOf('node ../publisher/scripts/sync-approved.js'));
 assert(workflow.includes('node scripts/check-selected-aliases.mjs'));
});
