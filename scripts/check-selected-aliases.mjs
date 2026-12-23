import {continuity} from './check-plugin-continuity.mjs';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

export async function checkSelectedAliases(root='.'){
 const read=async path=>JSON.parse(await readFile(resolve(root,path),'utf8'));
 const catalogue=await read('releases.json');
 const versions=[...new Set([catalogue.latest?.preview,catalogue.latest?.windows_preview].filter(Boolean))];
 assert(versions.length,'Missing preview selection');
 for(const version of versions){
  assert(/^[0-9]+\.[0-9]+\.[0-9]+(?:-[A-Za-z0-9.-]+)?$/.test(version),'Invalid preview version');
  const approval=await read(`release-approvals/${version}.json`);
  const aliases=await read(`release-approvals/${version}.aliases.json`);
  assert(aliases&&typeof aliases==='object'&&!Array.isArray(aliases)&&Object.keys(aliases).length,'Missing alias mapping');
  const files=new Set(approval.release.assets.map(asset=>asset.filename));
  for(const [alias,file] of Object.entries(aliases)){
   assert(/^[A-Za-z0-9._-]+$/.test(alias),'Invalid alias name');
   assert(typeof file==='string'&&files.has(file),`Alias ${alias} names an unapproved asset`);
  }
 }
 await continuity(root,catalogue);
 return versions;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 await checkSelectedAliases();console.log('Selected preview alias files match approved inventory.');
}
