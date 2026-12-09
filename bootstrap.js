const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execSync } = require('child_process');
const ROOT = __dirname;
const REPO = 'raufzen/rauf-lucifer-md-bot';
const TARBALL = 'https://codeload.github.com/' + REPO + '/tar.gz/refs/heads/main';
const MARK = path.join(ROOT, '.deploy_ok');
const PKG = path.join(ROOT, 'package.json');
const PKGBAK = path.join(ROOT, 'package.json.bak');

function shellExtract() {
  try {
    execSync('curl -fsSL -o /tmp/bot.tgz "' + TARBALL + '" && rm -rf /tmp/botext && mkdir -p /tmp/botext && tar -xzf /tmp/bot.tgz -C /tmp/botext --strip-components=1 && cp -a /tmp/botext/. "' + ROOT + '/" && echo "[deploy] shell extract ok"', { stdio: 'inherit', shell: '/bin/sh' });
    return true;
  } catch (e) { console.log('[deploy] shell extract failed:', e.message); return false; }
}

function nodeExtract(buf) {
  const data = zlib.gunzipSync(buf);
  let off = 0, count = 0, longName = null;
  while (off + 512 <= data.length) {
    const h = data.subarray(off, off + 512);
    if (h.every(b => b === 0)) break;
    const name = h.subarray(0, 100).toString('utf8').replace(/\0.*$/, '');
    const prefix = h.subarray(345, 500).toString('utf8').replace(/\0.*$/, '');
    const size = parseInt(h.subarray(124, 136).toString('utf8').replace(/\0.*$/, '').trim(), 8) || 0;
    const type = String.fromCharCode(h[156] || 48);
    const start = off + 512, body = data.subarray(start, start + size);
    let full = (prefix ? prefix + '/' : '') + name;
    if (type === 'x') { const m = /path=([^\n]+)/.exec(body.toString('utf8')); if (m) longName = m[1]; }
    else if (type === 'g') { }
    else {
      if (longName) { full = longName; longName = null; }
      const rel = full.replace(/^[^\/]+\//, '');
      if (rel && !rel.startsWith('/')) {
        const dest = path.join(ROOT, rel);
        if (type === '5') fs.mkdirSync(dest, { recursive: true });
        else if (type === '0' || type === '\0' || type === '7') { fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, body); count++; }
      }
    }
    off = start + Math.ceil(size / 512) * 512;
  }
  console.log('[deploy] node extract ok, files:', count);
}

(async () => {
  if (!fs.existsSync(MARK)) {
    console.log('[deploy] fetching repo tarball...');
    if (!shellExtract()) {
      const r = await fetch(TARBALL);
      if (!r.ok) throw new Error('tarball ' + r.status);
      nodeExtract(Buffer.from(await r.arrayBuffer()));
    }
    fs.writeFileSync(MARK, 'ok');
  }
  // egg auto-install is skipped by having no package.json at container boot
  if (!fs.existsSync(PKG) && fs.existsSync(PKGBAK)) fs.copyFileSync(PKGBAK, PKG);
  const env = Object.assign({}, process.env, { NODE_OPTIONS: '--max-old-space-size=256' });
  if (!fs.existsSync(path.join(ROOT, 'node_modules', 'dotenv'))) {
    console.log('[deploy] npm install start');
    try {
      execSync('rm -rf node_modules /tmp/npmcache && npm install --legacy-peer-deps --no-audit --no-fund --omit=dev --ignore-scripts --cache /tmp/npmcache', { stdio: 'inherit', cwd: ROOT, env });
    } catch (e) {
      console.log('[deploy] install attempt 1 failed, retrying...');
      execSync('npm install --legacy-peer-deps --no-audit --no-fund --omit=dev --ignore-scripts --cache /tmp/npmcache', { stdio: 'inherit', cwd: ROOT, env });
    }
    console.log('[deploy] npm install done, dotenv:', fs.existsSync(path.join(ROOT, 'node_modules', 'dotenv')));
    try {
      if (fs.existsSync(path.join(ROOT, 'node_modules', 'ffmpeg-static', 'install.js'))) {
        execSync('node install.js', { stdio: 'inherit', cwd: path.join(ROOT, 'node_modules', 'ffmpeg-static'), env });
      }
    } catch (e) { console.log('[deploy] ffmpeg binary optional, skipped:', e.message); }
  }
  console.log('[deploy] starting bot...');
  require(path.join(ROOT, 'index.js'));
})().catch(e => { console.error('[deploy] FAILED: ' + (e && e.message || e)); process.exit(1); });
