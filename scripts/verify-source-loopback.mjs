// Astra 6.2. HTTP and module graph acceptance for the built-in loopback server.
import {spawn} from 'node:child_process';
import net from 'node:net';
import assert from 'node:assert/strict';
import {once} from 'node:events';

const port=8787, host='127.0.0.1', root='http://'+host+':'+port;
const free=net.createServer();
await new Promise((ok,bad)=>free.once('error',bad).listen(port,host,ok));
await new Promise(ok=>free.close(ok));
const child=spawn(process.execPath,['scripts/serve.mjs'],{stdio:['ignore','pipe','pipe'],windowsHide:true});
try {
  const ready = new Promise((ok,bad)=>{
    child.stdout.on('data',d=>{if(String(d).includes(root))ok()});
    child.once('error',bad); child.once('exit',()=>bad(Error('Fixture server did not start')));
  });
  let clock;
  try{await Promise.race([ready,new Promise((_,bad)=>{clock=setTimeout(()=>bad(Error('Fixture timed out')),5000)})]);}
  finally{clearTimeout(clock)}
  const site=await fetch(root+'/',{redirect:'error'});
  assert.equal(site.status,200);
  assert.match(site.headers.get('content-security-policy'),/connect-src 'none'/);
  assert.equal(site.headers.get('cache-control'),'no-store');
  const html=await site.text(), pending=['/app.mjs','/intake-ui.mjs'],seen=new Set();
  assert(html.includes('claimSourceWarnings'));
  while(pending.length){
    const name=pending.pop();
    if(seen.has(name))continue;
    seen.add(name);
    const result=await fetch(root+name,{redirect:'error'});
    assert.equal(result.status,200,name);
    assert.match(result.headers.get('content-type'),/javascript/);
    for(const match of (await result.text()).matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+\.mjs)['"]/g)){
      const dep=new URL(match[1],root+name);
      assert.equal(dep.origin,root);
      pending.push(dep.pathname);
    }
  }
  assert(seen.has('/source-boundary.mjs'));
  assert(seen.has('/humanizer.mjs'));
  assert.equal((await fetch(root+'/integration/core-cli.mjs')).status,404);
  assert.equal((await fetch(root+'/',{method:'POST'})).status,405);
  console.log('Loopback only: '+seen.size+' modules, CSP, no internal bridge exposure, and POST rejected.');
} finally {
  const exited = once(child,'exit');
  if(child.exitCode===null){ child.kill(); await exited; }
}
