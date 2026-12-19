import os,glob,subprocess,sys as _sys
# the character pictures (src/art/characters) become o_charpics.js; regenerated when a picture is newer (needs Pillow)
_pics=glob.glob('art/characters/*.webp')
if _pics and (not os.path.exists('o_charpics.js') or max(os.path.getmtime(f) for f in _pics+['../tools/charpics.py'])>os.path.getmtime('o_charpics.js')):
  subprocess.run([_sys.executable,'../tools/charpics.py'],check=True)
# the wardrobe pieces drawn for each animal (src/art/wear/*.svg) become o_wear.js (tools/wear.py)
_wear=glob.glob('art/wear/*.svg')
if not os.path.exists('o_wear.js') or (_wear and max(os.path.getmtime(f) for f in _wear+['../tools/wear.py'])>os.path.getmtime('o_wear.js')):
  subprocess.run([_sys.executable,'../tools/wear.py'],check=True)
# the painted wardrobe (src/art/wear/paint, paint.json) becomes o_paint.js (tools/paint.py)
_paint=glob.glob('art/wear/paint/*.webp')+['../tools/paint.py','../tools/charpics.py']+_pics
if not os.path.exists('o_paint.js') or max(os.path.getmtime(f) for f in _paint)>os.path.getmtime('o_paint.js'):
  subprocess.run([_sys.executable,'../tools/paint.py'],check=True)
h=open('a_head.html').read()
i=h.rindex('<script>')
js='\n'.join(open(f).read() for f in ['b_core.js','c_art.js','c2_art.js','d_game.js','f_shops.js','g_sides.js','p_items.js','o_artdata.js','o_charpics.js','o_wear.js','o_paint.js','town_food.js','town_supplies.js','town_dishes.js','town_loaded.js','q_art.js','town_art.js','r_ui.js','h_challenge.js','e_screens.js','n_snack.js','j_family.js','k_kids.js','l_battle.js','m_online.js','s_extras.js','../server/names.js','t_board.js','u_studio.js','v_boutique.js','w_town.js','town_kitchen.js','town_menu.js','z_district.js','za_album.js','zb_friends.js','zc_show.js','zd_results.js','ze_equal.js','zf_beat.js','zg_daily.js','zh_advent.js','zh_newyear.js','zi_knockout.js','zj_teamcook.js','zj_stars.js','zk_playups.js','zk_nav.js','zk_sync.js','zp_account.js','zl_mycafe.js','zm_luxe.js','zn_modelocks.js','zo_layout.js','zp_icons.js','zp_levels.js','zq_goals.js','zt_studio.js','zr_chars.js','zs_wardrobe.js','zu_koonline.js','zv_mastery.js','zw_decor.js','zx_trophies.js','zy_fronts.js','zz_story.js', 'zz_scenes.js', 'zz_tutorial.js'])
import json as _json
_pc=_json.load(open('art/wear/paint.json'))
# Catch stale packed art even on a clean checkout with identical file timestamps.
import re
_embedded=_json.loads(re.search(r'^const PAINT_SRC = (.*);$', js, re.M)[1])
# The new chef art is stored as individual WebPs. Guest poses keep their own
# hats and landmarks. Embed the entire wardrobe for first-launch offline play.
import base64
_studio=_json.load(open('art/wear/studio.json'))
_sys.path.insert(0,os.path.abspath('../tools'))
from scan_heads import profiles
_profiles=profiles(_studio,_pc)
_studio['heads']=_profiles['heads']
_studio['hems']=_profiles['hems']
_art={}
for name, size in _studio.pop('sizes').items():
  with open('art/wear/studio/'+name+'.webp','rb') as src:
    _art[name]=size+[base64.b64encode(src.read()).decode('ascii')]
js=js.replace('/*STUDIO*/','const STUDIO = '+_json.dumps(_studio,separators=(',',':'))+';\nconst STUDIO_SRC = '+_json.dumps(_art,separators=(',',':'))+';',1)
_missing=set(_pc['items']) - set(_embedded) - set(_art)
if _missing:
  raise SystemExit('Missing wardrobe art: '+', '.join(sorted(_missing))+'. Run tools/paint.py and rebuild.')
js=js.replace('/*PAINT*/', 'const PAINT = '+_json.dumps({k:v for k,v in _pc.items() if not k.startswith('_')},separators=(',',':'))+';',1)
# Two top-level functions with the same name: the later one silently replaces the first everywhere.
import re,collections,sys
dup=[n for n,c in collections.Counter(re.findall(r'(?m)^function ([A-Za-z_$][\w$]*)',js)).items() if c>1]
if dup: sys.exit('Duplicate top-level functions: '+', '.join(dup))
out=h[:i]+"<script>\n'use strict';\n"+js+"</script>\n</body>\n</html>\n"
open('pocket-cafe.html','w').write(out); print(len(out))
