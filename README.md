# RAUF × LUCIFER MD BOT 👑
**Powerful • Multi Device • Fast** — WhatsApp bot (Baileys) by *RAUF × LUCIFER*.

## ⚡ New in 2.0.0 — LuciferX pack (`commands/luciferx.js`)
Type `.luciferx` in WhatsApp to see everything. All features are offline (no API key).
- `.lucifer` / `.about` — brand card with the header photo
- `.rank` `.top` — levels, XP, group leaderboard (earn XP by chatting)
- `.daily` `.wallet` `.slots <bet>` `.give @user <n>` `.richlist` — coin economy
- `.mathquiz` — first correct answer wins coins + XP
- `.afk <reason>` — auto-reply when you are tagged
- `.todo add|done|del|clear` — personal to-do list
- `.rate <text>` `.vibe [@user]` — fun commands
Data is stored in `data/luciferx.json`.

## Telegram force-join + connect message
- Telegram pairing bot: a new user must join **@Next_DYS** and tap **Verify**; the bot then starts by itself and shows *Pair a Number*.
  The bot MUST be an **admin of the channel** (otherwise it cannot check members and lets everyone in, with a warning in the console).
  Env (optional): `TELEGRAM_REQUIRED_CHANNEL=@Next_DYS`, `TELEGRAM_FORCE_JOIN=false` to switch off. Verified users are stored in `data/tg-verified.json`.
- Everyone who links the bot (website, `.pair`, Telegram) gets a "connected" DM with the header photo and, underneath, the Telegram + YouTube links (`lib/connectNotice.js`).
- Owners: `settings.ownerNumber` + `settings.ownerNumber2`; `.owner` shows both.

## Start on a Node.js hosting panel
1. Upload and extract this ZIP into the application root (where `index.js` is located).
2. Install dependencies with `npm install --legacy-peer-deps --no-audit --no-fund`.
3. Set `OWNER_NUMBER` to your WhatsApp number including country code, digits only (example: `919XXXXXXXXX`).
4. Set `GROUP_LINK` only if you have an official group invite.
5. Start with `npm start`. The pairing code is printed in the panel console.

## Checks
- `npm test` runs JavaScript syntax checks and a basic startup-module smoke test.

## Added extra tools (this build)
The `commands/extra-tools.js` module adds a second command layer while preserving existing native handlers. New group/admin tools include `.groupstats`, `.membercount`, `.members`, `.adminlist`, `.userinfo`, `.groupreport`, `.lockgroup`, `.unlockgroup`, `.slowmode`, `.antispam`, `.antiflood`, `.antimention`, `.antisticker`, `.antimedia`, `.antiforward`, `.antilinkmode`, `.allowlink`, `.blocklink`, `.badword`, `.securityreport`, `.setwelcome`, `.setgoodbye`, `.rules`, `.setrules`, `.grouplink`, `.revokeinvite`, `.approve`, `.reject`, `.resetwarn`, `.warncount`, and `.poll`.

Personal/owner utilities include `.note`, `.notes`, `.calc`, `.calcpercent`, `.qr`, `.shorturl`, `.define`, `.summarize`, `.spellcheck`, `.password`, `.uuid`, `.base64`, `.jsonformat`, `.remind`, `.reminderlist`, `.cancelreminder`, `.uptime`, `.botstats`, `.health`, `.commandstats`, `.disablecmd`, `.enablecmd`, `.disabledcmd`, `.maintenance`, `.backupconfig`, `.restoreconfig`, `.exportstats`, `.serverinfo`, `.id`, `.whoami`, `.time`, `.date`, `.wordcount`, `.reverse`, `.case`, `.hash`, `.random`, `.choose`, `.coinflip`, `.roll`, `.helpsearch`, `.permissions`, `.admincheck`, `.groupmode`, `.groupconfig`, `.tempcheck`, and `.clean-temp`.

### Important limitations
- Existing commands in the original bot were retained; duplicate ideas reuse the original implementation instead of adding duplicate handlers.
- `.antibot` explains that WhatsApp does not provide a reliable signal to identify bot accounts. Use anti-flood/anti-spam rules instead.
- `.spellcheck`, `.define`, and `.shorturl` depend on third-party services and may fail during outages/rate limits.
- `.remind` timers are in-memory and do not survive a bot restart.
- `.restoreconfig` restores the extra-tools JSON settings from a backup document; it does not restore JavaScript source files.
- `.prefix` reports that the prefix is fixed (`.`); changing it requires a project-wide parser change.
- `.password`, personal notes, and configuration backup/restore/export are restricted to private chat to avoid exposing private data in groups.
- Group moderation enforcement requires the bot to be an admin to delete messages. WhatsApp/Baileys capabilities and permissions vary by version.
- Further suggestions not yet implemented are in `NEW-COMMAND-IDEAS.md`.


## Pairing configuration
Set `PAIRING_NUMBER=919103902586` in `.env` to use this as the default WhatsApp pairing target. `TELEGRAM_BOT_TOKEN` and `TELEGRAM_ALLOWED_USERS` remain supported by the existing Telegram pairing module. `TELEGRAM_BOT_ID` is informational; Telegram identifies the bot through its token. The supplied archive did not contain a populated `.env`, so the included `.env` is a blank template and does not include private credentials.
