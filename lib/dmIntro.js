'use strict';
// First-contact private DM intro: "WELCOME TO <name of the user who connected this bot>" … "BY RAUF EXCLUSIVE".
const fs = require('fs');
const path = require('path');

const bold = s => String(s).replace(/[A-Za-z0-9]/g, ch => {
  const c = ch.charCodeAt(0);
  if (c >= 65 && c <= 90) return String.fromCodePoint(0x1D400 + c - 65);
  if (c >= 97 && c <= 122) return String.fromCodePoint(0x1D41A + c - 97);
  return String.fromCodePoint(0x1D7CE + c - 48);
});
function ownerName(sock) {
  const u = sock?.user || {};
  const n = String(u.name || u.verifiedName || '').trim();
  if (n) return n;
  const num = String(sock?.__ownerNumber || u.id || '').split(':')[0].split('@')[0].replace(/\D/g, '');
  return num ? '+' + num : 'MY';
}
function caption(sock) {
  const name = ownerName(sock);
  return '╭━━〔 𝐏𝐄𝐑𝐒𝐎𝐍𝐀𝐋 𝐂𝐎𝐍𝐍𝐄𝐂𝐓𝐈𝐎𝐍 〕━━╮\n\n' +
    `𝐖𝐄𝐋𝐂𝐎𝐌𝐄 𝐓𝐎 ${bold(name.toUpperCase())}\n\n` +
    require('./greeting').greeting() + `! You are connected with *${name}*. Your message has reached this inbox. Please leave your message or type *.menu* to explore the bot.\n\n` +
    '╰━━〔 𝐁𝐘 𝐑𝐀𝐔𝐅 𝐄𝐗𝐂𝐋𝐔𝐒𝐈𝐕𝐄 〕━━╯';
}
/** per-session version (Telegram / website paired bots). The main bot keeps its own block in index.js. */
async function maybeSend(sock, chatUpdate, mek) {
  const jid = mek?.key?.remoteJid;
  if (chatUpdate?.type !== 'notify' || mek.key.fromMe || !jid || !(jid.endsWith('@s.whatsapp.net') || jid.endsWith('@lid'))) return;
  const key = String(sock.__sessionKey || sock.__ownerNumber || 'main');
  const file = path.join(process.cwd(), 'data', 'dm-intros', key + '.json');
  let state = { dms: [] };
  try { state = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) {}
  if (!Array.isArray(state.dms)) state.dms = [];
  if (state.dms.includes(jid)) return;
  const text = caption(sock);
  let img = null; try { const p = require('./sessionContext').assetPath('rauf-header.jpg'); if (p && fs.existsSync(p)) img = fs.readFileSync(p); } catch (_) {}
  if (img) await sock.sendMessage(jid, { image: img, caption: text }); else await sock.sendMessage(jid, { text });
  state.dms.push(jid);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(state));
}
module.exports = { caption, maybeSend, ownerName };
