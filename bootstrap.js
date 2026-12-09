const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const ROOT=__dirname;
const REPO='raufzen/rauf-lucifer-md-bot';
const MANIFEST=JSON.parse(fs.readFileSync(path.join(ROOT,'manifest.json'),'utf8'));
const SOURCES=[
  p=>'https://cdn.jsdelivr.net/gh/'+REPO+'@main/'+p.split('/').map(encodeURIComponent).join('/'),
  p=>'https://raw.githubusercontent.com/'+REPO+'/main/'+p.split('/').map(encodeURIComponent).join('/')
];
async function get(url){const r=await fetch(url);if(!r.ok)throw new Error(r.status+' '+url);return Buffer.from(await r.arrayBuffer())}
(async()=>{
  if(!fs.existsSync(path.join(ROOT,'index.js'))){
    console.log('[deploy] downloading '+MANIFEST.length+' files...');
    let ok=0;const fail=[];
    for(const p of MANIFEST){
      const dest=path.join(ROOT,p);
      if(fs.existsSync(dest)){ok++;continue}
      fs.mkdirSync(path.dirname(dest),{recursive:true});
      let done=false;
      for(const src of SOURCES){try{fs.writeFileSync(dest,await get(src(p)));done=true;break}catch(e){}}
      if(done)ok++;else fail.push(p);
    }
    console.log('[deploy] files ok='+ok+' failed='+fail.length);
    if(fail.length)console.log('[deploy] failed: '+fail.slice(0,10).join(', '));
  }
  if(!fs.existsSync(path.join(ROOT,'node_modules'))){
    console.log('[deploy] npm install (can take a few minutes)...');
    execSync('npm install --legacy-peer-deps --no-audit --no-fund',{stdio:'inherit',cwd:ROOT,env:process.env});
  }
  console.log('[deploy] starting bot...');
  require(path.join(ROOT,'index.js'));
})().catch(e=>{console.error('[deploy] FAILED: '+(e&&e.message||e));process.exit(1)});
