/* ---------- Grown-up accounts and the first-open welcome (Jared, Dec 17 2026) ----------
   Every player starts as a guest. Only a grown-up, behind the parent gate, signs in or makes an account, with an
   email and a password; children never type an email. An account is a locked box around the family key
   (zk_sync.js): the device turns email + password into an auth key (sent) and a box key (never sent), and the
   relay (server/account.js) keeps the family key encrypted with the box key. Signing in on another device opens
   the box, and the family key brings every café, so sync, conflicts and versions are all the family key's.
   The family key is the account's recovery key: shown once at sign-up, it resets a forgotten password.
   What stays on this device: the email (to show "Signed in as …") and a session token, never the password.
   Reset by email only works once Jared adds a mail key to the relay; until then the recovery key is the way. */
const ACC_KEY = 'pocketcafe.account', AC_ITER = 600000, AC_SALT = 'pocket-cafe account v1|', AC_BOX = 'pocket-cafe box v1';
function readAcc() { try { const m = JSON.parse(localStorage.getItem(ACC_KEY)); if (m && typeof m.email === 'string' && typeof m.token === 'string') return m; } catch (e) {} return null; }
const ACC = { meta: readAcc(), summary: null, caps: null, busy: false, mode: 'signin', pend: null };
const saveAcc = () => { try { if (ACC.meta) localStorage.setItem(ACC_KEY, JSON.stringify(ACC.meta)); else localStorage.removeItem(ACC_KEY); } catch (e) {} syncLabelMemo.t = 0; };
// The account needs our relay: not in the pretend-cloud test mode.
const acctOn = () => syncCloudOn() && !SY.cloud.test;
function maskEmail(e) {
  const [u, d] = String(e || '').split('@'); if (!d) return '';
  const dot = d.lastIndexOf('.');
  return u.slice(0, 1) + '•••@' + d.slice(0, 1) + '•••' + (dot > 0 ? d.slice(dot) : '');
}

/* ---- keys ---- */
const cleanEmail = e => { const s = String(e || '').trim().toLowerCase(); return s.length >= 6 && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && !/\.\./.test(s) ? s : null; };
const COMMON_PW = 'password password1 12345678 123456789 1234567890 qwerty123 qwertyuiop iloveyou 11111111 00000000 abc12345 abcd1234 password123 welcome1 sunshine princess football baseball monkey123 letmein1 starwars dragon123 trustno1 superman 87654321 asdfghjk zxcvbnm1 pocketcafe'.split(' ');
function pwProblem(pw, email) {
  if (pw.length < 8) return 'Pick a longer password: 8 letters or more.';
  if (pw.length > 128) return 'That password is too long.';
  if (COMMON_PW.includes(pw.toLowerCase()) || pw.toLowerCase() === email) return 'That password is too easy to guess. Try another.';
  return '';
}
// email + password -> { auth: what the relay checks (hex), bk: the box key, which never leaves this device }
async function acctKeys(email, pw) {
  if (!window.crypto || !crypto.subtle) throw { nocrypto: true };
  const enc = new TextEncoder(), base = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(AC_SALT + email), iterations: AC_ITER }, base, 512));
  return { auth: toHex(bits.subarray(0, 32)), bk: bits.slice(32) };
}
async function boxSeal(bk, key) {
  const k = await crypto.subtle.importKey('raw', bk, 'AES-GCM', false, ['encrypt']), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(AC_BOX) }, k, new TextEncoder().encode(key)));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return toB64(out);
}
async function boxOpen(bk, b64) {
  try {
    const k = await crypto.subtle.importKey('raw', bk, 'AES-GCM', false, ['decrypt']), a = fromB64(b64);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: a.subarray(0, 12), additionalData: new TextEncoder().encode(AC_BOX) }, k, a.subarray(12)));
  } catch (e) { throw { error: 'box' }; }
}

/* ---- the relay: POST /account ---- */
const acctURL = () => onlineURL().replace(/^ws/, 'http') + '/account';
async function acctSend(req) {
  let res, o = {};
  try {
    res = await fetch(acctURL(), { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(req), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });
    o = await res.json();
  } catch (e) { throw { error: 'offline' }; } // no internet, or a relay without accounts yet
  if (res.ok) return o;
  throw { error: o.error || 'offline', mins: o.mins | 0 };
}
const AC_SAY = { nomatch: "That email and password don't match.", taken: 'That email already has an account. Sign in instead.', email: 'Check the email address.',
  offline: "Can't reach the cloud right now. You can play as a guest and sign in later.", code: "That code isn't right, or it's too old.", slow: 'Too many tries. Wait a little and try again.',
  busy: "Can't reach the cloud right now. Try again soon.", signedout: 'Please sign in again.', nomail: "Email codes aren't set up yet. Use your recovery key.", box: "That didn't open your cafés. Check the recovery key.",
  nocrypto: "This browser can't make an account.", bad: 'Something went wrong. Try again.' };
const acSay = e => (e && e.error === 'locked' ? `Too many tries. Try again in ${Math.max(1, e.mins)} minute${e.mins === 1 ? '' : 's'}.` : AC_SAY[(e && (e.error || (e.nocrypto && 'nocrypto'))) || 'bad'] || AC_SAY.bad);

/* ---- signing in: the family key arrives, then every chef syncs ---- */
// The account's other cafés: blank chefs here (never played) take them first, then they arrive as new chefs while
// there's room (4). The rest are left for the grown-up to pick in "Continue my café". No chef with progress is
// written over or merged.
const blankChef = id => { try { const s = JSON.parse(localStorage.getItem(profKey(id)) || 'null'); return !s || (cafeSum(s).stars === 0 && !(s.stats && s.stats.served)); } catch (e) { return false; } };
async function pullInto(id, slot) {
  const acct = SY.meta.acct; let full; try { full = await SY.cloud.pull(acct, slot); } catch (e) { return false; }
  const fresh = id == null; if (fresh) id = Math.max(...PROF.list.map(p => p.id)) + 1;
  const key = profKey(id);
  if (!keptCopy(key, localStorage.getItem(key), 'cloud', id)) return false;
  const next = normalizeSave(full.data); next.settings = save.settings;
  if (!writeVerified(key, next)) return false;
  if (fresh) { const profiles = { cur: PROF.cur, list: [...PROF.list, { id, ...chefLook(full.chef) }] }; if (!saveProfiles(profiles)) return false; PROF = profiles; }
  else { if (id === curChefId()) { save = next; bgCache.clear(); curShop = 'bakery'; } restyleChef(id, full.chef); }
  chefMeta(id).link = { acct: acct.id, slot, base: full.ver, hash: storedHash(key), err: null }; chefMeta(id).at = full.at; saveSyncMeta();
  return true;
}
async function acctSyncAll() {
  const acct = SY.meta.acct; if (!acct) return null;
  persist();
  let list; try { list = await SY.cloud.list(acct); } catch (e) { return { offline: true }; }
  const todo = list.filter(c => chefOfSlot(c.slot) < 0), left = [];
  let added = 0, backed = 0;
  for (const p of [...PROF.list]) { if (!todo.length) break; if (chefLink(p.id) || !blankChef(p.id)) continue; if (await pullInto(p.id, todo[0].slot)) { todo.shift(); added++; } }
  for (const p of PROF.list) if (!chefLink(p.id) && !blankChef(p.id)) { chefMeta(p.id).link = { acct: acct.id, slot: syncSlotId(), base: 0, hash: '', err: null }; backed++; }
  saveSyncMeta();
  for (const p of PROF.list) if (chefLink(p.id)) await syncPush(p.id);
  for (const c of todo) { if (PROF.list.length >= MAX_CHEFS) { left.push(c); continue; } if (await pullInto(null, c.slot)) added++; }
  SY.list = null; useChefLook();
  return { added, backed, left: left.length };
}
// (Jared, Dec 19) a grown-up who makes an account has turned online play on, for this device: every chef that isn't in
// Kids mode, and every chef made later, starts with Online play on (Online Clash and Knockout; the leaderboard stays its
// own choice). A chef's own Settings switch still wins (a grown-up can switch it off), and Kids mode never sees it.
function onlineForFamily() {
  try { localStorage.setItem(FAMILY_ONLINE, '1'); } catch (e) {}
  for (const p of PROF.list) { // the chefs already here (a saved Settings page keeps Online play off until now)
    if (p.kids) continue;
    if (p.id === curChefId()) { S().online = true; persist(); continue; }
    const key = profKey(p.id); let s = null; try { s = JSON.parse(localStorage.getItem(key)); } catch (e) {}
    if (s && typeof s === 'object' && s.settings && s.settings.online === false) { s.settings.online = true; writeVerified(key, s); }
  }
}
async function acctSignedIn(email, token, key, made = false) {
  ACC.meta = { email, token }; saveAcc();
  if (made) onlineForFamily(); // before the first sync, so the backups carry it
  await syncUseKey(key);
  if (made) keyCard('recovery'); // a new account: write the recovery key down now
  ACC.summary = { busy: true };
  const r = await acctSyncAll();
  ACC.summary = r || { offline: true };
}
// The sign-in summary, on the Save & Sync screen.
function acctSummary() {
  const r = ACC.summary; if (!r || r.busy) { if (r) fittedLabel('Syncing every chef…', 500, 166, 760, 22, INK, 700); return; }
  ACC.summary = null;
  if (r.offline) return syncAsk('Signed in', "Can't reach the cloud right now. Every café is saved here, and they'll sync when there's internet.", 'OK', null, null);
  const parts = [];
  if (r.added) parts.push(`${r.added} café${r.added === 1 ? '' : 's'} added from your account.`);
  parts.push(r.backed || r.added ? 'Every chef here syncs to your account.' : 'Every chef here is in your account.');
  if (r.left) return syncAsk('Signed in', parts.join(' ') + ` ${r.left} more ${r.left === 1 ? 'is' : 'are'} in your account, but all 4 chef spots are taken.`, 'Pick cafés', () => openList(), 'Later');
  syncAsk('Signed in', parts.join(' '), 'Great', null, null);
}

/* ---- the account card (HTML, so the keyboard and password managers work) ----
   modes: signin, signup, confirm (email code at sign-up), forgot (recovery key), mail and mailcode (reset by email),
   change (password), delete, unlock (refill the box after an email reset) */
const acEl = document.getElementById('acct'), acMsg = document.getElementById('acMsg'), acIn = id => document.getElementById(id);
const AC_MODES = {
  signin: ['Grown-up account', "Sign in to sync every chef across your family's phones and tablets.", 'Sign in', 'Make an account'],
  signup: ['Make an account', 'For grown-ups: your email and a password (8 letters or more). Online play gets switched on (not in Kids mode); Settings can switch it off.', 'Make account', 'I have an account'],
  confirm: ['Check your email', 'We sent a 6-digit code. Type it here to finish making your account.', 'Finish', 'Back'],
  forgot: ['Forgot your password?', 'Type your email, the recovery key you wrote down, and a new password. Your cafés stay as they are.', 'Reset password', 'Back'],
  mail: ['Email me a code', "We'll send a 6-digit code to your email.", 'Send code', 'Back'],
  mailcode: ['Type the code', 'Check your email for the 6-digit code, then pick a new password.', 'Reset password', 'Back'],
  change: ['Change password', 'Your other phones and tablets will need the new password.', 'Change password', 'Cancel'],
  delete: ['Delete account', 'This deletes your account and every café backed up in it. The cafés stay on this device. Type your password to confirm.', 'Delete account', 'Cancel'],
  unlock: ['Unlock your cafés', 'After a reset by email, your cafés in the cloud need your recovery key and password once.', 'Unlock', 'Cancel']
};
function acctCard(mode, msg = '') {
  ACC.mode = mode; ACC.busy = false;
  const [title, why, go, alt] = AC_MODES[mode];
  acIn('acTitle').textContent = title; acIn('acWhy').textContent = why; acIn('acGo').textContent = go; acIn('acAlt').textContent = alt;
  acIn('acGo').classList.toggle('warn', mode === 'delete'); acIn('acGo').classList.toggle('primary', mode !== 'delete');
  acEl.querySelectorAll('[data-m]').forEach(e => e.classList.toggle('hidden', !e.dataset.m.split(' ').includes(mode)));
  acIn('acMail').classList.toggle('hidden', mode !== 'forgot' || !(ACC.caps && ACC.caps.mail));
  acIn('acPassL').textContent = ['signin'].includes(mode) ? 'Password' : 'New password';
  acIn('acPass').autocomplete = mode === 'signin' ? 'current-password' : 'new-password';
  acIn('acOldL').textContent = mode === 'change' ? 'Password now' : 'Password';
  for (const id of ['acPass', 'acPass2', 'acOld', 'acRec', 'acCode']) acIn(id).value = '';
  if (ACC.meta && !acIn('acEmail').value) acIn('acEmail').value = ACC.meta.email;
  acIn('acKeep').classList.add('hidden'); acIn('acMore').setAttribute('aria-expanded', 'false'); acIn('acMore').textContent = 'What we keep';
  acMsg.textContent = msg; acEl.classList.remove('hidden'); acIn('acBody').scrollTop = 0; acMoreBelow();
  if (mode === 'forgot') acCaps(); // only asks the relay when it matters
  const first = acEl.querySelector('.acF:not(.hidden) input'); if (first && !first.value) first.focus();
}
const acClose = () => { acEl.classList.add('hidden'); for (const id of ['acPass', 'acPass2', 'acOld', 'acRec', 'acCode']) acIn(id).value = ''; ACC.pend = null; ACC.busy = false; welcomeDone(); };
// Whether reset by email is set up on the relay (asked once, when a card opens).
async function acCaps() { if (ACC.caps) return; try { ACC.caps = await acctSend({ op: 'caps' }); if (ACC.mode === 'forgot') acIn('acMail').classList.toggle('hidden', !ACC.caps.mail); } catch (e) {} }

async function acGo() {
  if (ACC.busy) return;
  const mode = ACC.mode, email = cleanEmail(acIn('acEmail').value), pw = acIn('acPass').value, pw2 = acIn('acPass2').value;
  const needEmail = ['signin', 'signup', 'forgot', 'mail', 'mailcode'].includes(mode), newPw = ['signup', 'forgot', 'mailcode', 'change'].includes(mode);
  if (needEmail && !email) { acMsg.textContent = AC_SAY.email; return; }
  if (mode === 'signin' && !pw) { acMsg.textContent = 'Type your password.'; return; }
  if (newPw) { const bad = pwProblem(pw, mode === 'change' ? ACC.meta.email : email); if (bad) { acMsg.textContent = bad; return; } if (pw !== pw2) { acMsg.textContent = "The two passwords don't match."; return; } }
  let rec = null;
  if (mode === 'forgot' || mode === 'unlock') { const r = readFamilyKey(acIn('acRec').value); if (r.err) { acMsg.textContent = r.err; return; } rec = r.key; }
  ACC.busy = true; acMsg.textContent = mode === 'mail' ? 'Sending…' : 'Just a moment…';
  try {
    if (mode === 'signin') {
      const k = await acctKeys(email, pw), r = await acctSend({ op: 'signin', email, auth: k.auth });
      if (r.box) return acFinish(email, r.token, await boxOpen(k.bk, r.box));
      // the box was cleared by a reset email: a device that still holds the family key refills it
      ACC.meta = { email, token: r.token }; saveAcc();
      if (SY.meta.acct) { await acctSend({ op: 'rebox', token: r.token, rec: SY.meta.acct.lid, box: await boxSeal(k.bk, SY.meta.acct.key) }); return acFinish(email, r.token, SY.meta.acct.key); }
      return acctCard('unlock', 'Signed in. To open your cafés in the cloud, type your recovery key once.');
    }
    if (mode === 'signup' || mode === 'confirm') {
      if (mode === 'signup') {
        const key = SY.meta.acct ? SY.meta.acct.key : makeFamilyKey(), k = await acctKeys(email, pw), parts = await familyKeyParts(key);
        ACC.pend = { email, key, req: { op: 'signup', email, auth: k.auth, rec: parts.lid, box: await boxSeal(k.bk, key) } };
      }
      const P = ACC.pend; if (!P) return acctCard('signup');
      const r = await acctSend(mode === 'confirm' ? { ...P.req, code: acIn('acCode').value.trim() } : P.req);
      if (r.confirm) { ACC.busy = false; return acctCard('confirm'); }
      ACC.pend = null;
      return acFinish(P.email, r.token, P.key, true);
    }
    if (mode === 'forgot') {
      const k = await acctKeys(email, pw), parts = await familyKeyParts(rec);
      const r = await acctSend({ op: 'recover', email, rec: parts.lid, newAuth: k.auth, newBox: await boxSeal(k.bk, rec) });
      return acFinish(email, r.token, rec);
    }
    if (mode === 'mail') { await acctSend({ op: 'resetStart', email }); const e = acIn('acEmail').value; acctCard('mailcode', 'If that email has an account, a code is on its way.'); acIn('acEmail').value = e; return; }
    if (mode === 'mailcode') {
      const k = await acctKeys(email, pw), r = await acctSend({ op: 'resetFinish', email, code: acIn('acCode').value.trim(), newAuth: k.auth });
      ACC.meta = { email, token: r.token }; saveAcc();
      if (SY.meta.acct) { await acctSend({ op: 'rebox', token: r.token, rec: SY.meta.acct.lid, box: await boxSeal(k.bk, SY.meta.acct.key) }); return acFinish(email, r.token, SY.meta.acct.key); }
      return acctCard('unlock', 'New password set. To open your cafés in the cloud, type your recovery key once.');
    }
    const m = ACC.meta; if (!m) return acctCard('signin');
    if (mode === 'unlock') {
      const k = await acctKeys(m.email, acIn('acOld').value), parts = await familyKeyParts(rec);
      await acctSend({ op: 'rebox', token: m.token, rec: parts.lid, box: await boxSeal(k.bk, rec) });
      return acFinish(m.email, m.token, rec);
    }
    if (mode === 'change') {
      const key = SY.meta.acct && SY.meta.acct.key; if (!key) return acctCard('unlock');
      const old = await acctKeys(m.email, acIn('acOld').value), k = await acctKeys(m.email, pw);
      await acctSend({ op: 'password', token: m.token, auth: old.auth, newAuth: k.auth, newBox: await boxSeal(k.bk, key) });
      acClose(); syncNote('Password changed. Other devices will ask for it.'); return;
    }
    if (mode === 'delete') {
      const k = await acctKeys(m.email, acIn('acOld').value);
      await acctSend({ op: 'delete', token: m.token, auth: k.auth, lid: SY.meta.acct ? SY.meta.acct.lid : undefined });
      const acct = SY.meta.acct;
      if (acct) for (const c of Object.values(SY.meta.chefs)) if (c.link && c.link.acct === acct.id) delete c.link;
      syncForget(); ACC.meta = null; saveAcc(); acClose(); SY.page = 'main';
      const listed = PROF.list.filter(p => p.boardKey && !p.removing);
      if (listed.length) syncAsk('Account deleted', 'Every café is still on this device. Also take your chefs off the leaderboard?', 'Take them off', () => listed.forEach(p => removeBoard(p)), 'Keep them');
      else syncNote('Account deleted. Every café is still on this device.');
      return;
    }
  } catch (e) {
    ACC.busy = false;
    if (e && e.error === 'signedout') { ACC.meta = null; saveAcc(); return acctCard('signin', AC_SAY.signedout); }
    acMsg.textContent = acSay(e); return;
  }
}
// Signed in (or the account was just made): this device takes the family key and every chef syncs.
async function acFinish(email, token, key, made = false) {
  const old = SY.meta.acct;
  acEl.classList.add('hidden'); ACC.busy = false;
  try { localStorage.setItem(WELCOMED, '1'); } catch (e) {}
  for (const id of ['acPass', 'acPass2', 'acOld', 'acRec', 'acCode']) acIn(id).value = '';
  // carry on on Save & Sync (its enter() clears any question, so wait until it's there)
  if (screenName !== 'sync' || trans) { if (!trans) { SY.from = 'title'; go('sync'); } await new Promise(r => { const t = () => (screenName === 'sync' && !trans ? r() : setTimeout(t, 50)); t(); }); }
  const finish = () => acctSignedIn(email, token, key, made);
  if (old && old.key !== key) // this device's cafés are backed up with another family key
    syncAsk('Move these cafés?', "This device's cafés are backed up with a different family key. Move them into your account? The old backup stays until it's deleted or unused for 12 months.",
      'Move them', finish, 'Not now', () => { acctSend({ op: 'signout', token }).catch(() => {}); ACC.meta = null; saveAcc(); syncNote('Not signed in. Nothing changed.'); });
  else { ACC.meta = { email, token }; saveAcc(); finish(); }
}
acIn('acGo').addEventListener('click', acGo);
acIn('acAlt').addEventListener('click', () => {
  const m = ACC.mode;
  if (m === 'signin') acctCard('signup'); else if (m === 'signup') acctCard('signin');
  else if (['confirm', 'forgot', 'mail', 'mailcode'].includes(m)) acctCard(m === 'confirm' ? 'signup' : 'signin');
  else acClose();
});
acIn('acForgot').addEventListener('click', () => acctCard('forgot'));
// "More below": shown while the middle of the card has more under it, so nothing is hidden by surprise
function acMoreBelow() { const b = acIn('acBody'); acIn('acMoreBelow').classList.toggle('hidden', b.scrollHeight - b.clientHeight - b.scrollTop < 8); }
acIn('acBody').addEventListener('scroll', acMoreBelow); window.addEventListener('resize', acMoreBelow);
// the privacy note: one line, and the whole list behind "What we keep"
acIn('acMore').addEventListener('click', () => { const open = acIn('acKeep').classList.toggle('hidden') === false; acIn('acMore').setAttribute('aria-expanded', String(open)); acIn('acMore').textContent = open ? 'Show less' : 'What we keep'; acMoreBelow(); });
// a message (an error, "Just a moment…") is always scrolled into view, next to the buttons
new MutationObserver(() => { if (acMsg.textContent) acMsg.scrollIntoView({ block: 'nearest' }); }).observe(acMsg, { childList: true, characterData: true, subtree: true });
acIn('acMail').addEventListener('click', () => acctCard('mail'));
acIn('acClose').addEventListener('click', acClose);
acEl.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); acGo(); } });

/* ---- the Account page on Save & Sync (signed in) ---- */
// (layout audit) one column 460 wide: the pair under the two big buttons shares their edges (2 x 222, SP.m apart),
// the first button SP.l under the text, rows 104 apart (tap areas SP.m apart)
const ACC_Y = KEY_Y[0];
const ACC_BTNS = () => [
  ['Change password', '#3b8fd0', () => acctCard('change'), 500, ACC_Y, 460],
  SY.meta.acct ? ['Show recovery key', '#c96a5a', () => keyCard('recovery'), 500, ACC_Y + 104, 460] : ['Unlock with recovery key', '#c96a5a', () => acctCard('unlock'), 500, ACC_Y + 104, 460],
  ['Sign out', '#9a8070', () => acctSignOut(), 500 - 119, ACC_Y + 208, 222],
  ['Delete account', '#c0504a', () => acctCard('delete'), 500 + 119, ACC_Y + 208, 222]];
screens.sync.drawAccount = function () {
  if (!ACC.meta) { SY.page = 'main'; return; }
  fittedLabel('Grown-up account', 500, 172, 760, 26, '#923853', 700);
  fittedLabel('Every chef on this device syncs to your account.', 500, 204, 760, TY.min, '#8a5a4a', 600);
  ACC_BTNS().forEach(([label, col, , x, y, w], i) => { const k = bS('syK' + i).v; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); cafeButton(0, 0, w, label, col, 68); ctx.restore(); });
  fittedLabel('Signing out keeps every café on this device.', 500, 548, 800, TY.min, '#8a5a4a', 600);
};
function acctDown(s) {
  const bs = ACC_BTNS();
  for (let i = 0; i < bs.length; i++) if (inBox(s, bs[i][3], bs[i][4], bs[i][5], 88)) { pressBtn('syK' + i); bs[i][2](); return true; }
  return false;
}
function acctSignOut() {
  syncAsk('Sign out here?', 'Every café stays on this device, but it stops syncing until a grown-up signs in again. Your account and its cafés stay in the cloud.', 'Sign out', () => {
    const m = ACC.meta; if (m) acctSend({ op: 'signout', token: m.token }).catch(() => {});
    ACC.meta = null; saveAcc(); syncForget(); SY.page = 'main'; syncNote('Signed out. Every café is still on this device.');
  });
}
// Signed in elsewhere since (a password change or recovery signs other devices out): stop quietly, keep the cafés.
setTimeout(() => { const m = ACC.meta; if (m && acctOn()) acctSend({ op: 'me', token: m.token }).catch(e => { if (e && e.error === 'signedout' && ACC.meta === m) { ACC.meta = null; saveAcc(); syncForget(); } }); }, 2500);

/* ---- first open: a guest by default, nothing blocks play ----
   Only on a brand-new install (FRESH_START, b_core.js), never in Kids mode, and once. Automated test browsers
   skip it (navigator.webdriver) unless they ask for it with localStorage['pocketcafe.welcometest'] = '1', so the
   other tests still start on the title. */
const WELCOMED = 'pocketcafe.welcomed';
function welcomeDone() { try { localStorage.setItem(WELCOMED, '1'); } catch (e) {} if (screenName === 'welcome') go('title'); }
// Two buttons the same size (600 x 76, taps 88 tall). The guest note sits SP.s under its own button; the grown-ups'
// button starts SP.m under the note (STYLE-GUIDE 4.1).
const WEL_W = 600, WEL_Y = 372, WEL_NOTE = WEL_Y + 44 + SP.s + TY.min / 2, WEL = { play: [500, WEL_Y, WEL_W], adult: [500, WEL_NOTE + TY.min / 2 + SP.m + 44, WEL_W] };
screens.welcome = {
  enter() { Snd.setMood('menu'); },
  update(dt) { bS('wel0').update(dt); bS('wel1').update(dt); },
  draw() {
    drawMapBg(false);
    menuTitle('Welcome to Pocket Café!');
    const pr = PROF.list[PROF.cur];
    dressedChef(pr, 500, 214, 52);
    [['Play as a guest', '#32996e', WEL.play, 'wel0'], ['Grown-ups: sign in or make an account', '#8a62b8', WEL.adult, 'wel1']].forEach(([label, col, [x, y, w], id], i) => {
      const k = bS(id).v; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); cafeButton(0, 0, w, label, col, 76); ctx.restore();
    });
    fittedLabel('Your café saves on this device. No account needed.', 500, WEL_NOTE, WEL_W, TY.min, '#8a5a4a', 600);
    drawParts();
  },
  down({ s }) {
    if (inBox(s, ...WEL.play.slice(0, 2), WEL.play[2] + 12, 88)) { pressBtn('wel0'); sfx.pop(); welcomeDone(); return true; }
    if (inBox(s, ...WEL.adult.slice(0, 2), WEL.adult[2] + 12, 88)) { pressBtn('wel1'); sfx.pop(); openGate(() => acctCard('signin')); return true; }
    return true;
  }
};
{ const hud = hudButtons; hudButtons = function () { return screenName === 'welcome' ? [] : hud(); }; }
{ let show = false;
  try { show = FRESH_START && !localStorage.getItem(WELCOMED) && !isKids() && (!navigator.webdriver || localStorage.getItem('pocketcafe.welcometest') === '1'); } catch (e) {}
  if (show) { screenName = 'welcome'; screens.welcome.enter(); } }
