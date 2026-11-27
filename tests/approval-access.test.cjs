const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
const code=ts.transpileModule(fs.readFileSync('src/hooks/api/useApprovalAccess.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
let user;
const exportsHook={};
vm.runInNewContext(code,{exports:exportsHook,require:()=>({useAuth:()=>({user})})});
const check=exportsHook.useApprovalAccess;
for(const [roles,expected] of [[[],[false,false,false]],[['admin-pengadaan'],[false,false,false]],[['admin-approve'],[true,false,true]],[['superadmin'],[false,true,false]],[['superadmin','admin-approve'],[true,true,true]]]){
 test(`approval actions follow legacy roles: ${roles.join(',')||'regular user'}`,()=>{user={roles:roles.map(name=>({name}))};assert.deepEqual(['asset','pengadaan','borrow'].map(check),expected)});
}
test('authorization remains closed while user data is loading',()=>{user=undefined;assert.equal(check('pengadaan'),false);assert.equal(check('asset'),false);assert.equal(check('borrow'),false)});
