/* Chef usernames: the one filter, shared by the game (built in by src/build.py) and the relay (board.js).
   Jared, Dec 17 2026: letters and numbers only, 3 to 12, no profanity; a grown-up approves a name before it
   shows on the leaderboard. Rules: ^[A-Za-z0-9]{3,12}$, at least 2 letters, at most 4 digits (no phone numbers
   or birthdays). Then the word check:
   - look-alikes and repeats: each letter of a word also matches its look-alikes (0 o, 1 i or l, 3 e, 4 a, 5 s, 7 t,
     8 b, 9 g, v u, and @ $ ! + although they can't be typed), any number of times ("fuuuck"); the name is also checked
     with its digits taken out ("f2u2c2k");
   - inside a name: longer words anywhere; three-letter ones ("ass", "tit") only at the start or end, so they
     don't catch "bassoon" or "constitution";
   - Scunthorpe: innocent words that hold a bad one ("class", "grape", "spoon", "cocktail") are blanked first;
   - names that pretend to be us ("admin", "mod", "pocketcafe").
   Word list: LDNOOBW (List of Dirty, Naughty, Obscene, and Otherwise Bad Words), English, CC BY 4.0
   (github.com/LDNOOBW), single words of 3 to 12 letters, plus a few additions. Stored ROT13 so the words don't
   sit readable in the game's page. */
const NAMES = (() => {
  const rot = s => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97));
  const SHORT = rot('nff ooj phz snt ubr xxx xlf frk gvg jgs kkk').split(' ');
  const STRONG = rot('nany navyvathf nahf ncrfuvg nefr nefrubyr nffubyr nffzhapu nhgbrebgvp nmmubyr onorynaq onatoebf onatohf ' +
    'oneronpx oneranxrq onfgneq onfgneqb onfgvanqb oqfz ornare ornaref ornfgvnyvgl orfgvnyvgl ovngpu ovzob ovzobf ' +
    'oveqybpx ovgpu ovgpurf oybjwbo oyhzcxva obyybpx obyybpxf obaqntr obare obbo obbof ogpu ohxxnxr ohyyqlxr ' +
    'ohyyfuvg ohatubyr ohfgl ohgg ohggpurrxf ohggubyr pnztvey pnzfyhg pnzjuber pvnyvf pvepyrwrex pyvg pyvgbevf ' +
    'pyhfgreshpx pbpx pbpxf pbba pbbaf pbcebyntavn pbcebcuvyvn pbeaubyr pernzcvr phpx phzzvat phzfubg phzfubgf ' +
    'phaavyvathf phag qnzavg qnexvr qngrencr qrrcguebng qraqebcuvyvn qvpx qvyqb qvatyroreel qbttvrfglyr qbttlfglyr ' +
    'qbyprgg qbzvangvba qbzvangevk qbzzrf qbhpur qhzonff qiqn rppuv rwnphyngvba rebgvp rebgvfz rfpbeg rhahpu snttbg ' +
    'spx sphx srpny srypu sryyngvb srygpu srzqbz svttvat svatreonat svatrevat svfgvat sbbgwbo sebggvat shpx shpxva ' +
    'shpxvat shpxgneqf shqtrcnpxre shx shd shgnanev sipx tnatonat travgnyf tbngpk tbngfr tbxxha tbbqcbbc tbertnfz ' +
    'tebcr theb unaqwbo uneqpber uragnv uvgyre ubzbrebgvp ubaxrl ubbxre ubeal uhzcvat vapry vaprfg vagrepbhefr ' +
    'wnpxnff wnvyonvg wvtnobb wvttnobb wvttreobb wvmm whttf xvxr xvaonxh xvaxfgre xvaxl xaboovat yvirfrk ybyvgn ' +
    'ybirznxvat znfgheongr znfgheongvat znfgheongvba zvys zbyrfg zbat zbgureshpxre zhssqvivat anzoyn anjnfuv anmv ' +
    'arteb arbanmv avttn avttre avzcubznavn avccyr avccyrf afsj ahqr ahqvgl ahggra alzcub alzcubznavn bpgbchffl ' +
    'bzbenfuv betnfz betl cnrqbcuvyr cnxv cnagvrf cnagl crqb crqborne crqbcuvyr crttvat cravf cuhpx cuhx cvxrl cvff ' +
    'cvffvat cvffcvt cynlobl cbalcynl cbbs cbba cbbagnat cbbcpuhgr cbea cbeab cbeabtencul cevpx cgup chorf chanal ' +
    'chffl dhrns dhrrs dhvz enturnq encr encrl encvat encvfg erpghz ergneq evzwbo evzzvat fnqvfz fnagbehz fpng ' +
    'fpuybat fpvffbevat frzra frkpnz frkb frkhny frkhnyvgl frkhnyyl frkl furznyr fuvonev fuvg fuvgoyvzc fuvggl ' +
    'fubgn fuevzcvat fulg fxnax fxrrg fynt fynagrlr fyhg fzhg fangpu fabjonyyvat fbqbzvmr fbqbzl fcnfgvp fcrez fcvp ' +
    'fcybbtr fcbbtr fchax fgsh fgencba fgenccnqb fhpx fhpxf fjnfgvxn fjvatre gubg guerrfbzr guebngvat guhzomvyyn ' +
    'gvgf gvggvrf gvggl gbcyrff gbffre gbjryurnq genaal gevonqvfz ghotvey ghful gjng gjvax gjvaxvr haqerffvat ' +
    'hcfxveg hebcuvyvn intvan ivnten ivoengbe ibenercuvyvn iblrhe iblrhejro iblhre ihyin jnax jnaxre jrgonpx juber ' +
    'jbeyqfrk lnbv lvssl mbbcuvyvn').split(' ');
  // innocent words that contain a blocked one (the Scunthorpe problem); grow this from the test table
  const ALLOW = ('scunthorpe class glass grass brass bass pass mass lass sass compass assassin assist assembl asset assign ' +
    'assume assort assure embassy bassoon massive classic passion cassie cassidy sassy cucumber document cumin cumulus ' +
    'circum accumul incumb title titan tito petit tithe sussex essex sextet sexton shoe hoedown analy analog canal banal ' +
    'janus uranus butter button buttress raccoon racoon cocoon tycoon peacock cockatoo cockatiel cockpit cocktail ' +
    'hancock cockle shuttlecock woodcock dicken dickinson among mongoose mongol spoon harpoon lampoon grape drape ' +
    'scrape trapeze parapet scatter spice spicy despic conspic auspic honeysuck shiitake shitake georgy pakistan ' +
    'twinkl booboo rapp mood charset tilt parse sparse arsenal arsenic prickl torpedo pedometer cuckoo therapist thorny thumping').split(' ');
  // names that pretend to be the game or its grown-ups: anywhere, or as the whole name (digits aside)
  const ANY = ['admin', 'moderator', 'pocketcafe', 'official', 'claude', 'anthropic', 'jared'];
  const WHOLE = ['mod', 'mods', 'dev', 'gm', 'root', 'owner', 'staff', 'system', 'support', 'helpdesk', 'server', 'bot', 'cafe', 'pocket'];
  const LIKE = { a: 'a4@', b: 'b8', e: 'e3', g: 'g9', i: 'i1!', l: 'l1', o: 'o0', u: 'uv', s: 's5$', t: 't7+' };
  const pat = w => [...w].map(c => '[' + (LIKE[c] || c).replace(/[$+!]/g, '\\$&') + ']+').join('');
  const any = L => new RegExp('(?:' + L.map(pat).join('|') + ')');
  const RX = {
    allow: new RegExp('(?:' + ALLOW.map(pat).join('|') + ')', 'g'),
    strong: any([...STRONG, ...ANY]),
    edge: new RegExp('^[_0-9]*(?:' + SHORT.map(pat).join('|') + ')|(?:' + SHORT.map(pat).join('|') + ')[_0-9]*$'),
    whole: new RegExp('^[_0-9]*(?:' + WHOLE.map(pat).join('|') + ')[_0-9]*$')
  };
  const blocked = s => { const t = s.replace(RX.allow, '_'); return RX.strong.test(t) || RX.edge.test(t) || RX.whole.test(t); };
  // -> { ok: true, name } or { ok: false, why: 'rules' | 'mostly' | 'word' }
  function check(raw) {
    const name = String(raw == null ? '' : raw).trim();
    if (!/^[A-Za-z0-9]{3,12}$/.test(name)) return { ok: false, why: 'rules' };
    const letters = name.replace(/[^A-Za-z]/g, '').length;
    if (letters < 2 || name.length - letters > 4) return { ok: false, why: 'mostly' };
    const low = name.toLowerCase(), bare = low.replace(/[0-9]/g, '');
    if (blocked(low) || (bare !== low && blocked(bare))) return { ok: false, why: 'word' };
    return { ok: true, name };
  }
  // the board's uniqueness key: case doesn't count ("Pancake42" and "pancake42" are one name)
  const key = n => String(n).toLowerCase();
  return { check, key };
})();
if (typeof module === 'object' && module && module.exports) module.exports = NAMES;
