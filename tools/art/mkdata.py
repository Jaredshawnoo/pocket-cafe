import json,base64,os
m=json.load(open('meta.json'))
skip={'taco_old','glass_empty'}
parts=[]
for n,(w,h) in m.items():
  if n in skip: continue
  b=base64.b64encode(open(f'out/{n}.webp','rb').read()).decode()
  parts.append(f'{n}:[{w},{h},"{b}"]')
js='/* Food art made in Figma (cute sticker style), embedded so the game stays offline. name: [w, h, webp base64] */\nconst ART_SRC = {\n'+',\n'.join(parts)+'\n};\n'
open('/home/claude/pocket-cafe/src/o_artdata.js','w').write(js); print(len(js))
