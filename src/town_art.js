// Town sprites use the same rounded shapes and warm outlines as Food Street.
// Draw once in a 100-unit design box. Preserve each sprite's aspect ratio
// so the same drawing fits tickets, shelves, appliances and finished plates.
function paintTownSprite(n){
  const ink='#542b21',wood='#814222',steel='#544042',cream='#fff2ca';
  function soft(c){
    const g=ctx.createRadialGradient(34,25,3,48,44,63);
    g.addColorStop(0,shade(c,.41));g.addColorStop(.53,c);g.addColorStop(1,shade(c,-.32));
    return g;
  }
  const oval=(x,y,w,h,c,e=ink,b=4)=>ell(x,y,w,h,c,b,e);
  const dot=(x,y,r,c,e=ink,b=4)=>circ(x,y,r,c,b,e);
  function box(x,y,w,h,r,c,e=ink,b=4){rr(x,y,w,h,r);fs(c,b,e);}
  function path(d,c,e=ink,b=4){
    const p=new Path2D(d);
    if(c){ctx.fillStyle=c;ctx.fill(p);}
    if(b){ctx.strokeStyle=e;ctx.lineWidth=b;ctx.stroke(p);}
  }
  function stamp(i,x,y,w,h){
    ctx.save();ctx.translate(x,y);ctx.scale(w/100,h/100);paintTownSprite(i);ctx.restore();
  }
  function coin(x,y,r,c,e){
    dot(x,y,r,glow(x,y,r,c),e);gloss(x-r*.38,y-r*.43,r*.24,r*.13);
  }
  function slice(x,y,w,h,c,e){
    oval(x,y+8,w,h,shade(c,-.21),e);oval(x,y,w,h,soft(c),e);
  }
  function ridge(d,c,e,width=13){
    path(d,null,e,width+5);path(d,null,c,width);
  }
  const leaf='#38622a',red='#962335',gold='#894419';
  ctx.lineJoin=ctx.lineCap='round';
  switch(n){
    case 0: case 24:
      path('M5 68 Q1 53 13 46 Q8 31 24 29 Q27 13 42 16 Q51 2 66 15 Q84 12 84 31 Q98 36 92 51 Q103 69 86 79 Q74 96 50 91 Q19 96 5 68Z',soft('#fff9eb'),'#a97c52');
      for(const [x,y] of [[29,38],[51,25],[66,42],[20,62],[47,59],[71,69],[41,78]])
        oval(x,y,7,5,'#fffcf1','#dfc4a3',2);
      break;
    case 1:
      box(3,5,94,90,8,soft('#426452'),'#273932',5);
      for(let j=0;j<3;j++)line(18+j*15,20,12+j*15,40,5,'#79a278');
      break;
    case 2:
      path('M4 64Q16 15 44 9Q69 4 94 28L96 62Q67 55 34 91Q16 89 4 78Z',soft('#ff9366'),'#a1432d');
      for(let j=0;j<3;j++)path('M'+(18+j*18)+' '+(42-j*10)+'q14 -4 30 19',null,'#ffe6be',6);
      break;
    case 3:
      path('M5 53Q46 66 72 13Q84 2 94 24Q104 71 52 91Q12 98 5 53Z','#80bd4d',leaf,5);
      path('M7 52Q44 54 70 10Q94 2 87 34Q70 78 32 79Q9 77 7 52Z','#e0ee76',leaf,3);
      break;
    case 4: case 38:
      ridge('M25 54 C17 7 83 1 81 48Q84 81 53 80','#ff9a72','#a34529',26);
      for(const [x,y,a,b] of [[20,29,34,42],[46,11,48,32],[72,20,62,34],[91,50,71,50],[75,80,62,64]])line(x,y,a,b,5,'#fff2cf');
      path('M56 76 Q23 53 14 68 Q5 82 31 81 Q10 99 34 96 Q47 94 56 76Z','#ff7255','#a34529');
      break;
    case 34:
      for(let j=0;j<34;j++){
        const a=j*2.4,r=Math.sqrt(j/34)*40,x=50+r*Math.cos(a),y=50+r*Math.sin(a);
        const u=5*Math.cos(j),v=7*Math.sin(j);
        line(x-u,y-v,x+u,y+v,11,['#f8526b','#ffb91c','#42a1e8','#93d851','#b67bdf'][j%5]);
      }
      break;
    case 5: case 35:
      for(let row=0;row<3;row++)for(let j=0;j<row+3;j++){
        const x=50+(j-(row+2)/2)*18,y=22+row*25+7*(j%2);
        if(n===35)path('M'+(x-9)+' '+y+'q0 -8 9 -18 q12 13 9 23 q-10 10 -18 -5Z','#804333','#4e2b26',3);
        else oval(x,y,8,11,'#ffe08a',gold,3);
      }
      break;
    case 6: case 49:
      path('M4 17 L96 17 L54 94Q50 99 46 94Z',soft('#f9bd56'),gold,5);
      for(let j=0;j<3;j++){
        line(19+j*9,37+j*16,64+j*7,23+j*13,3,'#c87d37');
        line(81-j*9,37+j*16,36-j*7,23+j*13,3,'#c87d37');
      }
      oval(50,17,46,13,'#ffe6a4',gold);oval(50,17,36,8,'#cc8042',gold,0);break;
    case 7: case 8: case 9:{
      const c=['#fff0cb','#ff92a6','#98e1b5'][n-7],e=shade(c,-.71);
      path('M10 62C7 -12 91 -12 90 62Q105 82 83 84 Q75 98 59 90Q43 101 31 91Q9 93 11 83 Q-4 77 10 62Z',glow(50,46,55,c),e,5);
      gloss(32,26,10,6);
      if(n===9)for(const [x,y] of [[48,54],[72,39],[29,68],[65,77]])dot(x,y,4,'#674335',ink,0);
      break;}
    case 10: case 17: case 18:{
      const c=n===10?'#9b5140':n===17?'#f5a326':'#fffbee';
      if(n===17)oval(77,44,19,21,'#fff2d4aa',wood,6);
      path(n===17?'M28 16H63Q58 36 75 50Q94 91 62 95H22Q-4 91 16 53Q32 32 28 16Z':'M28 20H72V31Q93 39 93 51V88Q93 97 79 97H21Q7 97 7 88V51Q7 39 28 31Z',soft(c),ink,5);
      if(n===10)path('M34 21L45 5H55L67 21Z','#ff7a64',ink);
      box(n===17?22:19,n===10?18:5,n===17?46:62,13,5,n===18?'#6dbee7':'#e8874d',ink);
      if(n!==17){box(9,53,82,28,4,n===18?'#9fddfa':'#ffe3a1',ink,0);dot(50,67,10,c,ink,2);}
      gloss(25,44,6,4);line(19,57,19,74,5,'#ffffff88');break;}
    case 11:
      path('M25 62Q44 36 46 11Q73 29 72 61',null,leaf,6);
      path('M46 11Q80 0 89 30Q56 35 46 11Z','#8acc53',leaf);
      coin(28,69,24,'#fa4956',red);coin(72,69,24,'#ff5661',red);break;
    case 12: case 13: case 50: case 51:{
      const waffle=n===13||n===51, stack=n>=50;
      for(let j=stack?2:0;j>=0;j--){
        const y=stack?30+j*16:45;
        oval(50,y+10,46,stack?23:36,'#ffd988',gold,4);
        oval(50,y,46,stack?23:36,soft('#ffaf42'),gold,4);
        if(waffle&&!j){
          ctx.save();ctx.clip();ctx.translate(50,y);ctx.scale(1,stack?.56:.86);
          for(let a=-30;a<=30;a+=20){
            line(-44,a,44,a,5,'#cc7125');line(a,-44,a,44,5,'#cc7125');
            line(-44,a-3,44,a-3,2,'#ffe49b');line(a-3,-44,a-3,44,2,'#ffe49b');
          }ctx.restore();
        }else if(!j)gloss(32,y-10,10,4);
      }break;}
    case 14:
      path('M10 36Q9 12 34 15Q54 -4 73 20Q105 27 91 58Q99 87 68 86Q42 101 27 83Q-9 74 10 36Z','#fffdf1',wood);
      coin(50,46,22,'#ffbe20','#db8022');break;
    case 15:
      for(const y of [37,78]){
        const d='M16 '+y+'q18 -23 37 -10t31 -8';
        ridge(d,'#ff795d','#a74034',24);path(d,null,'#ffd4a3',6);
      }break;
    case 16: case 20: case 28: case 43: case 44:{
      const c=({16:'#ffe35b',20:'#ffa921',28:'#fff0c7',43:'#ed9648',44:'#ff5547'})[n],edge=shade(c,-.61);
      const cube=(x,y,w)=>{
        const r=w*.21;
        box(x,y+w*.17,w,w*.78,r,shade(c,-.22),edge,4);
        box(x,y,w,w*.73,r,glow(x+w*.5,y+w*.3,w*.63,c),edge,4);
        gloss(x+w*.26,y+w*.19,w*.14,w*.06);
      };
      if(n===20||n===28){cube(26,7,50);cube(4,40,48);cube(48,47,48);line(11,76,39,76,3,edge);line(58,83,84,83,3,edge);}
      else{cube(6,7,88);if(n===43)for(let j=0;j<3;j++)line(30+j*20,21,20+j*20,52,6,'#ac4e25');}
      break;}
    case 46:
      path('M8 61 Q9 54 48 8Q55 3 61 10L94 56L89 80Q56 102 10 82Z',soft('#ffb821'),gold);
      path('M8 61L48 8Q54 1 61 10L94 56Q51 80 8 61Z',soft('#ffdf43'),gold);
      gloss(42,36,8,4);break;
    case 19:
      path('M10 38C12 10 88 10 90 38Q91 68 51 95Q12 70 10 38Z',glow(47,42,59,'#ff6164'),red,5);
      path('M49 27Q17 25 20 10L42 14Q53 -8 61 15L82 11Q81 33 57 27L49 38Z','#88ce57',leaf,4);
      for(const [x,y] of [[30,46],[48,53],[65,42],[39,67],[61,64]])oval(x,y,3,5,'#fff5ad',ink,0);
      break;
    case 21: case 47:
      slice(50,46,45,39,n===21?'#99d74a':'#79b544',leaf);
      oval(50,46,36,31,n===21?'#b3ec57':'#e3f5a9',ink,0);
      oval(50,46,14,12,'#fff7c4',ink,0);
      for(let j=0;j<10;j++)dot(50+22*Math.cos(j*.628),46+18*Math.sin(j*.628),3,n===21?'#644432':'#b2d274',ink,0);break;
    case 22: case 26: case 40:
      for(const [x,y] of [[35,35],[66,58]]){slice(x,y,29,26,n===22?'#ffea98':'#ff9538',gold);dot(x,y,12,n===22?'#ffe07a':'#ffb748',ink,0);}
      break;
    case 23:
      for(const [x,y] of [[50,32],[29,66],[71,66]]){coin(x,y,24,'#757ed2','#423378');dot(x+4,y-6,7,'#494587',ink,0);}
      break;
    case 25:
      for(let i=0;i<5;i++)ridge('M'+(16+Math.abs(i-2)*4)+' '+(27+i*13)+'q12 -22 32 -7t31 -4','#ffcd56','#ab5f21',10);
      break;
    case 27:
      path('M21 42L80 42L60 92H40Z','#95c955',leaf,5);
      for(const [x,y] of [[28,46],[73,46],[50,29],[50,52]])coin(x,y,22,'#69c84b',leaf);break;
    case 29:
      for(const j of [0,1,2])ridge('M'+(11+j*14)+' '+(51+j*17)+'q34 5 49 -36','#ff5941',red,12);
      break;
    case 30: case 55: case 60: case 61: case 62:{
      const icing=({60:'#ff8caa',61:'#93513c',62:'#ffdf59'})[n];
      // Two concentric paths keep the hole clear even on a coloured plate.
      function ring(y,color,edge){
        ctx.beginPath();ctx.ellipse(50,y,46,36,0,0,TAU);
        ctx.moveTo(64,y);ctx.ellipse(50,y,14,11,0,0,TAU,true);fs(color,4,edge);
      }
      ring(57,'#e88c33',gold);ring(44,soft(icing||'#ffb84a'),icing?shade(icing,-.5):gold);
      gloss(28,25,10,5);break;}
    case 31: case 32: case 33:{
      const c=['#905343','#ff92b6','#ffdd4b'][n-31],e=shade(c,-.51);
      path('M8 69Q0 54 24 47Q16 31 41 25Q55 20 46 6Q76 11 75 36Q92 42 82 55C127 91 21 110 8 69Z',glow(43,49,62,c),e,5);
      path('M24 47Q34 60 63 47M82 55Q74 74 25 70',null,e,4);gloss(40,37,8,4);break;}
    case 36: case 58:
      for(let j=n===36?5:0;j>=0;j--)slice(50,(n===36?26:44)+j*9,46,n===36?22:39,'#fff1c9','#b67c50');
      break;
    case 37:
      for(const a of [-.65,.65,0]){
        ctx.save();ctx.translate(50,77);ctx.rotate(a);
        path('M-14 6Q-27 -21 -22 -47Q-24 -70 -8 -65Q2 -79 13 -65Q31 -65 20 -36L15 7Z',glow(-4,-38,38,'#9bdb57'),leaf,4);
        path('M-8 8L0 -48L8 8Z','#f7f5b5',leaf,1);
        for(const j of [-1,1])line(0,-20,j*13,-37,4,'#edffbd');
        ctx.restore();
      }break;
    case 39: case 42:
      for(let j=0;j<4;j++){
        const x=10+j*9,y=56+j*10;
        line(x,y,x+50,y-45,14,n===42?wood:leaf);
        line(x,y,x+50,y-45,8,n===42?'#ffdc92':'#9adb56');
      }break;
    case 41:
      box(33,48,35,46,12,cream,wood);
      path('M5 51C7 -10 90 -10 95 51Q95 73 50 63Q4 74 5 51Z',glow(44,33,55,'#c78350'),ink,5);
      gloss(31,25,10,6);break;
    case 45:
      path('M8 29L88 8Q108 76 39 92Q13 85 8 29Z',soft('#e08bca'),'#8d3772',5);
      path('M24 27Q33 71 61 76M40 24Q52 58 73 64M58 20Q63 43 85 45',null,'#fff1fe',6);break;
    case 48:
      path('M5 25H95V73C95 102 5 102 5 73Z',soft('#35544d'),'#24312d',4);
      oval(50,27,45,22,'#fffdf2','#273d36',5);
      for(const [x,y] of [[25,26],[38,15],[69,17],[76,32],[45,37]])oval(x,y,5,3,'#eed9b8',ink,0);
      line(16,51,16,72,4,'#6e9284');break;
    case 52:
      path('M5 40L16 93Q50 103 84 93L95 40Z','#ffd1da','#854952');
      path('M5 40Q13 9 50 16Q87 10 95 40Z','#fff5f3','#8f6065',3);
      ridge('M48 32L72 6','#ff718c','#92444b',6);
      box(4,37,92,7,3,'#fff5ee','#a46556',3);gloss(24,29,6,3);break;
    case 53: case 54:
      oval(50,90,20,6,'#c64b36',ink,3);
      oval(50,46,46,21,'#fff1ca',ink,4);
      oval(50,43,40,18,n===53?'#ffd889':'#fff4d8',ink,0);stamp(n===53?25:24,6,0,88,70);
      path('M4 45C19 71 81 71 96 45Q86 93 50 91Q13 93 4 45Z',soft('#f86b52'),ink,4);
      path('M9 56Q48 85 91 56',null,'#fff1b1',3);gloss(24,71,5,3);break;
    case 56: case 72:{
      const bamboo=n===56;
      path('M4 34Q6 74 17 82Q50 108 83 82Q94 74 96 34Z',soft(bamboo?'#fbc46d':'#d38c43'),ink,3);
      oval(50,34,46,29,'#f9ba64',ink,3);
      oval(50,34,39,23,vgrad(11,55,'#723219','#db9046'),wood,2);
      if(bamboo){
        for(let i=0;i<3;i++)line(21,24+10*i,79,24+10*i,5,'#e3a659');
        path('M9 64Q50 98 91 64',null,wood,3);
        box(45,64,10,13,2,'#ffe19a',wood,2);
      }else{
        for(let j=0;j<7;j++)line(15+j*11,53+9*Math.sin(j*.52),21+j*10,80+9*Math.sin(j*.52),3,wood);
        path('M8 58Q50 99 92 58 M13 72Q50 104 87 72',null,'#ffca78',3);
        oval(50,34,44,26,null,'#ffce7c',4);
      }break;}
    case 57:
      path('M4 77Q7 58 14 50Q14 31 28 31Q30 11 43 17Q53 1 64 18Q80 17 82 35Q94 37 96 74Q89 94 44 90Q3 97 4 77Z',soft('#ffebbd'),'#985729',4);
      path('M15 48L30 64M28 31L39 54M43 17L49 48M64 18L61 47M82 35L72 55',null,'#d29454',4);
      gloss(39,70,13,5);break;
    case 59:
      line(5,74,95,24,7,wood);
      [43,44,47,45].forEach((i,j)=>stamp(i,9+j*20,40-j*9,23,47));break;
    case 63:
      oval(50,58,48,39,'#d5e2ea','#79899a',3);oval(50,45,48,41,'#fffef9','#79899a',3);
      oval(50,45,39,30,'#f6f4f1','#c8d4df',2);break;
    case 64:
      for(let j=0;j<8;j++){
        const y=5+j*11;
        box(4,y,92,12,4,vgrad(y,y+12,'#ffdb8b','#cc7b34'),wood,2);
        line(9,y+3,86,y+3,1.8,'#ffebbe');
      }
      for(const x of [20,80])line(x,6,x,93,4,'#fff1b9');break;
    case 65: case 66: case 67: case 68: case 69: case 70: case 71:{
      const body=['#fb92ac','#bfc4cf','#68c5b5','#fa7660','#fa91ad','#fa735c','#f67257'][n-65];
      const wide=n===66||n===71,side=wide?6:n===68?9:11,w=n===68?69:100-2*side;
      for(const x of [side+8,side+w-18])box(x,86,10,11,3,'#71636a',ink,2);
      box(side,wide?37:60,w,wide?52:32,7,soft(body),steel,2.5);
      if(n===65){
        path('M8 58C10 -4 90 -4 92 58Z','#fff3f2',steel,2.6);
        box(32,5,36,12,5,'#fb92ac',steel,2.5);
        box(45,33,10,24,3,'#ebbb94',wood,2);
        box(5,54,90,11,4,'#ffdbe2',steel,2.5);gloss(29,28,4,7);
      }else if(wide){
        path('M4 42L12 10Q13 6 18 6H82Q87 6 88 10L96 42V52H4Z','#d6d6dc',steel,2.8);
        path('M10 41L17 13H83L90 41Z',n===71?'#593739':'#847882',steel,2.4);
        if(n===71)for(let j=0;j<4;j++)line(17,17+j*7,83,17+j*7,3,'#e8a868');
        line(6,46,94,46,2,'#fffaf8');
      }else if(n===67){
        box(60,22,33,28,10,'#dbeafa',steel,3);box(66,27,20,18,5,'#ffffff',steel,2);
        path('M6 16H83L75 61H20Z','#dcf4fa',steel,3);
        line(22,22,29,51,5,'#ffffff');box(8,10,77,9,4,body,steel,3);box(36,4,22,8,3,body,steel,2);
      }else if(n===68){
        ridge('M66 33L92 12','#f36648',ink,9);
        path('M4 30H83Q77 62 44 62Q11 60 4 30Z',soft('#716474'),'#4e3d48',3);
        oval(43,31,40,17,'#8c7982','#4e3d48',3);
        path('M14 39Q44 54 71 39',null,'#ddcbd3',2);
      }else if(n===69){
        box(19,18,62,43,6,'#865758',steel,3);
        box(6,8,88,31,10,soft(body),steel,3);
        box(16,26,68,10,5,'#ffdb8d',wood,2);
        for(const x of [31,50,69])box(x-4,35,8,10,3,'#eee9ef',steel,2);
        box(10,51,80,14,5,'#ddd3de',steel,2.5);
        box(16,54,68,8,3,'#847882',steel,1);
      }else{
        box(10,23,80,39,9,soft('#ffc46b'),wood,3);
        line(11,43,89,43,3,wood);
        for(const j of [18,28,72,82])line(j,34,j,56,2,'#ce803a');
        box(40,5,20,10,5,'#cb853d',wood,3);
        oval(50,23,41,13,'#ffdb86',wood,3);
        oval(50,23,31,8,null,'#da8a40',2);
        for(const y of [31,47])box(44,y,12,9,2,'#ec9944',wood,2);
      }
      for(const x of wide?[26,50,74]:[side+w/2]){
        const y=wide?70:76;
        const rx=wide?5:9,ry=wide?8:7;
        oval(x,y,rx,ry,glow(x,y,9,'#ffce39'),ink,2);
        line(x,y-4,x,y+2,1.6,ink);
      }
      line(side+7,wide?56:65,side+w-7,wide?56:65,1.8,'#ffffff77');
      if(!wide)for(const j of [-1,1])dot(side+w/2+j*23,76,3,j===1?'#fff1a0':'#80d881',ink,1.5);
      break;}
    case 73:
      path('M3 32C7 117 93 117 97 32Z',glow(44,54,50,'#fff8ec'),'#594038',3.7);
      oval(50,34,47,29,'#fffcf6','#60483e',3.6);
      oval(50,34,42,24,vgrad(10,57,'#b48e6b','#fff4d8'),'#c1997b',2);path('M12 62Q16 75 25 78',null,'#ffffff',4);
      break;
    case 74:
      box(6,41,88,57,8,vgrad(67,98,'#e5dfe2','#887a80'),steel,3);
      path('M3 57L11 7H89L97 57Q99 66 91 66H9Q1 66 3 57Z',soft('#e6e5e9'),steel,3.5);
      path('M9 56L15 15H85L91 56Z','#857c82',steel,2);
      line(11,71,89,71,4,'#fff9fa');line(14,80,14,86,3,'#dedddd');break;
    case 75:
      box(3,16,94,80,19,soft('#c78047'),wood,3);
      box(3,5,94,71,20,soft('#f2b967'),wood,3);
      line(23,65,70,65,3,'#ffe7ac');line(28,84,57,84,2,'#f9ac60');break;
  }
}

// Normalized dimensions keep tall bottles upright and flat trays wide.
const townSpriteSizes=[
  [156,126],[156,148],[156,100],[156,124],[156,139],[156,90],[115,156],[156,137],
  [156,135],[156,131],[89,156],[156,153],[156,115],[156,140],[156,117],[156,131],
  [156,133],[129,156],[90,156],[133,156],[156,133],[156,146],[156,113],[156,130],
  [156,123],[156,130],[156,127],[156,139],[156,126],[156,115],[156,135],[156,123],
  [156,122],[156,129],[156,106],[156,107],[156,119],[156,148],[156,145],[156,114],
  [156,115],[156,140],[156,131],[156,138],[156,138],[156,139],[156,136],[156,136],
  [189,220],[171,255],[244,220],[248,211],[180,288],[263,222],[259,222],[257,222],
  [271,247],[284,164],[261,213],[288,137],[257,212],[260,214],[259,214],[288,155],
  [288,172],[265,288],[288,192],[213,288],[288,253],[288,277],[228,288],[288,191],
  [288,205],[288,197],[288,135],[288,144]
];
townSpriteSizes.forEach(([w,h],n)=>{
  const im=document.createElement('canvas');
  im.width=w;im.height=h;
  const g=im.getContext('2d');
  g.scale(w/100,h/100);
  withCtx(g,()=>paintTownSprite(n));
  // Apply the same soft upper-left light to each isolated drawing once.
  // Source-atop keeps clear pixels transparent, including the donut hole.
  g.save();g.globalCompositeOperation='source-atop';
  const light=g.createLinearGradient(21,1,63,93);
  light.addColorStop(0,'#fffbe737');light.addColorStop(.42,'#fff0db00');
  light.addColorStop(.74,'#8b3a1307');light.addColorStop(1,'#4a170e38');
  g.fillStyle=light;g.fillRect(0,0,100,100);g.restore();
  // Darken the outer contour independently of the internal lines. The
  // one-unit edge survives the final reduction to a small order ticket.
  if(n<64||n>=72){
    const outline=document.createElement('canvas');
    outline.width=w;outline.height=h;
    const pen=outline.getContext('2d');
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])
      pen.drawImage(im,dx*w*.009,dy*h*.009);
    pen.globalCompositeOperation='source-in';pen.fillStyle='#50281bd9';
    pen.fillRect(0,0,w,h);
    g.save();g.globalCompositeOperation='destination-over';g.drawImage(outline,0,0,100,100);g.restore();
  }
  // Cache small copies so ticket icons don't lose their outlines when
  // a phone reduces a full-size food drawing to a few dozen pixels.
  const sizes=[im];
  while(sizes.at(-1).width>42){
    const large=sizes.at(-1),small=document.createElement('canvas');
    small.width=Math.ceil(large.width/2);small.height=Math.ceil(large.height/2);
    small.getContext('2d').drawImage(large,0,0,small.width,small.height);
    sizes.push(small);
  }
  ART['market'+n]={im,w,h,sizes};
});
