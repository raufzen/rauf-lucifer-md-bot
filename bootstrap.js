const fs=require('fs'),path=require('path'),zlib=require('zlib'),{execSync}=require('child_process');
const ROOT=__dirname;
const MARK=path.join(ROOT,'.deploy_ok');
const REPO='raufzen/rauf-lucifer-md-bot';
const TARBALL='https://codeload.github.com/'+REPO+'/tar.gz/refs/heads/main';

function shellExtract(){
  try{
    execSync('curl -fsSL -o /tmp/bot.tgz "'+TARBALL+'" && rm -rf /tmp/botext && mkdir -p /tmp/botext && tar -xzf /tmp/bot.tgz -C /tmp/botext --strip-components=1 && cp -a /tmp/botext/. "'+ROOT+'/" && echo "[deploy] shell extract ok"',{stdio:'inherit',shell:'/bin/sh'});
    return true;
  }catch(e){console.log('[deploy] shell extract failed:', e.message); return false;}
}
function nodeExtract(buf){
  const data=zlib.gunzipSync(buf);
  let off=0,count=0,longName=null;
  while(off+512<=data.length){
    const h=data.subarray(off,off+512);
    if(h.every(b=>b===0)) break;
    const name=h.subarray(0,100).toString('utf8').replace(/\0.*$/,'');
    const prefix=h.subarray(345,500).toString('utf8').replace(/\0.*$/,'');
    const size=parseInt(h.subarray(124,136).toString('utf8').replace(/\0.*$/,'').trim(),8)||0;
    const type=String.fromCharCode(h[156]||48);
    const start=off+512, body=data.subarray(start,start+size);
    let full=(prefix?prefix+'/':'')+name;
    if(type==='x'){const m=/path=([^\n]+)/.exec(body.toString('utf8')); if(m) longName=m[1];}
    else if(type==='g'){}
    else{
      if(longName){full=longName;longName=null;}
      const rel=full.replace(/^[^\/]+\//,'');
      if(rel && !rel.startsWith('/')){
        const dest=path.join(ROOT,rel);
        if(type==='5') fs.mkdirSync(dest,{recursive:true});
        else if(type==='0'||type==='\0'||type==='7'){fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,body);count++;}
      }
    }
    off=start+Math.ceil(size/512)*512;
  }
  console.log('[deploy] node extract ok, files:',count);
}
(async()=>{
  if(!fs.existsSync(MARK)){
    console.log('[deploy] fetching repo tarball...');
    if(!shellExtract()){
      const r=await fetch(TARBALL);
      if(!r.ok) throw new Error('tarball '+r.status);
      nodeExtract(Buffer.from(await r.arrayBuffer()));
    }
    fs.writeFileSync(MARK,'ok');
  }
  if(!fs.existsSync(path.join(ROOT,'node_modules'))){
    console.log('[deploy] npm install (can take a few minutes)...');
    execSync('npm install --legacy-peer-deps --no-audit --no-fund',{stdio:'inherit',cwd:ROOT});
  }
  console.log('[deploy] starting bot...');
  require(path.join(ROOT,'index.js'));
})().catch(e=>{console.error('[deploy] FAILED: '+(e&&e.message||e));process.exit(1)});
