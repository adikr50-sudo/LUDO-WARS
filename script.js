"use strict";
var S={en:{home:"Home",pause:"Pause",paused:"Game paused",resume:"Resume",tag:"Classic Ludo, premium style",players:"Players",opp:"Mode",ai:"vs Computer",local:"Pass & Play",play:"Play",cont:"Continue game",settings:"Settings",close:"Close",sound:"Sound",on:"On",off:"Off",reset:"Reset progress",lang:"Language",install:"Install app",played:"Played",wonl:"Won",lostl:"Lost",turn:"{n}: your turn",pick:"{n}: tap a glowing token",roll:"{n}: roll the dice",nomove:"No move possible",cap:"Captured! Roll again",won:"{n} wins!",six:"Three 6s in a row, turn lost",youwin:"You win!",lose:"You lose! {n} wins",again:"Play Again"},
hi:{home:"होम",pause:"रोकें",paused:"गेम रुका हुआ है",resume:"जारी रखें",tag:"क्लासिक लूडो, प्रीमियम अंदाज़",players:"खिलाड़ी",opp:"मोड",ai:"कंप्यूटर के साथ",local:"बारी-बारी (एक फ़ोन)",play:"खेलें",cont:"गेम जारी रखें",settings:"सेटिंग्स",close:"बंद करें",sound:"आवाज़",on:"चालू",off:"बंद",reset:"प्रोग्रेस रीसेट",lang:"भाषा",install:"ऐप इंस्टॉल करें",played:"खेले",wonl:"जीते",lostl:"हारे",turn:"{n}: आपकी बारी",pick:"{n}: चमकती गोटी चुनें",roll:"{n}: पासा फेंकें",nomove:"कोई चाल संभव नहीं",cap:"गोटी कटी! फिर फेंकें",won:"{n} जीता!",six:"लगातार तीन 6, बारी गई",youwin:"आप जीते!",lose:"आप हारे! {n} जीता",again:"फिर खेलें"}};
var L="en";try{L=localStorage.getItem("lw")||"en"}catch(e){}
var CN={en:["Red","Green","Blue","Yellow"],hi:["लाल","हरा","नीला","पीला"]};
var COL=["#E53935","#27AE60","#2878E5","#F5C542"];
function t(k,c){return S[L][k].replace("{n}",CN[L][c==null?cur:c])}
function $(i){return document.getElementById(i)}
var cv=$("cv"),cx=cv.getContext("2d"),bw=$("bw"),die=$("die"),msg=$("msg"),dicebar=$("dicebar");

/* board geometry (15x15 grid, [row,col]) */
var T=[];function seg(r,c,dr,dc,n){for(var i=0;i<n;i++)T.push([r+dr*i,c+dc*i])}
seg(6,1,0,1,5);seg(5,6,-1,0,6);seg(0,7,0,1,2);seg(1,8,1,0,5);seg(6,9,0,1,6);seg(7,14,1,0,2);
seg(8,13,0,-1,5);seg(9,8,1,0,6);seg(14,7,0,-1,2);seg(13,6,-1,0,5);seg(8,5,0,-1,6);seg(7,0,-1,0,2);
var HC=[[],[],[],[]];for(var i=0;i<5;i++){HC[0].push([7,1+i]);HC[1].push([1+i,7]);HC[2].push([7,13-i]);HC[3].push([13-i,7])}
var START=[0,13,26,39],SAFE=[0,8,13,21,26,34,39,47],YARD=[[0,0],[9,0],[9,9],[0,9]];
var PIPS=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
for(i=0;i<9;i++)die.appendChild(document.createElement("i"));
function setDie(v){if(v&&typeof sfx==="function")sfx("tick");var p=PIPS[v]||[];for(var k=0;k<9;k++)die.children[k].style.background=p.indexOf(k)>=0?"#18263B":"transparent";if(dicebar)dicebar.querySelectorAll("button").forEach(function(b){var c=+b.dataset.player;if(c===cur)b.querySelector(".pip").textContent=v||"⚄"})}

/* state */
var N=4,MODE="ai",act=[0,1,2,3],tk=[],cur=0,phase="over",dv=0,sixes=0,busy=false,note="",opToken=0;
function human(c){return MODE==="local"||c===0}
function sl(ms){return new Promise(function(r){setTimeout(r,ms)})}
function next(){sixes=0;cur=act[(act.indexOf(cur)+1)%act.length];begin()}
function ui(){$("ind").style.background=COL[cur];
  msg.textContent=note||(phase==="move"&&human(cur)?t("pick"):t(phase==="roll"&&human(cur)?"roll":"turn"));
  die.style.opacity=phase==="roll"&&human(cur)?1:.55;
  if(dicebar)dicebar.querySelectorAll("button").forEach(function(b){var c=+b.dataset.player;b.hidden=act.indexOf(c)<0;b.disabled=!(c===cur&&phase==="roll"&&human(cur)&&!busy&&!paused);b.classList.toggle("active",c===cur);b.style.borderColor=COL[c];b.style.color=COL[c]})}
function flash(s){note=s;ui();setTimeout(function(){note="";ui()},1400)}
function opts(c,d){return LudoRules.legalMoves(tk[c],d)}
function hits(c,np){return LudoRules.captureCandidates(tk,START,act,c,np,SAFE).length>0}
function pick(m){var best=m[0],bs=-1;for(var k=0;k<m.length;k++){var i=m[k],p=tk[cur][i],np=p<0?0:p+dv,s=np+Math.random();
  if(np===56)s+=100;else if(np>50)s+=30;if(p<0)s+=50;if(np<=50&&SAFE.indexOf((START[cur]+np)%52)>=0)s+=15;if(np<=50&&hits(cur,np))s+=80;
  if(s>bs){bs=s;best=i}}return best}
async function roll(){
  if(phase!=="roll"||busy||paused)return;var op=opToken;busy=true;
  for(var k=0;k<7;k++){setDie(1+Math.floor(Math.random()*6));await sl(70)}
  if(op!==opToken)return;
  dv=1+Math.floor(Math.random()*6);setDie(dv);
  if(dv===6)sixes++;else sixes=0;
  if(sixes===3){busy=false;flash(t("six"));await sl(1200);if(op!==opToken)return;return next()}
  var m=opts(cur,dv);busy=false;
  if(!m.length){flash(t("nomove"));await sl(1000);if(op!==opToken)return;return dv===6?begin():next()}
  phase="move";ui();
  if(m.length===1||!human(cur)){await sl(450);if(op!==opToken)return;move(m.length===1?m[0]:pick(m))}
}
async function move(i){
  var op=opToken,moveState=tk,moveStart=tk[cur][i];phase="anim";busy=true;var c=cur,cap=false;activeMove={op:op,state:moveState,player:c,token:i,start:moveStart};
  if(tk[c][i]<0){tk[c][i]=0;await sl(250);if(op!==opToken)return}else{for(var k=0;k<dv;k++){tk[c][i]++;sfx("step");await sl(130);if(op!==opToken)return}}
  activeMove=null;var p=tk[c][i];
  if(p<=50){LudoRules.captureCandidates(tk,START,act,c,p,SAFE).forEach(function(v){var q=tk[v.player][v.token],victim=posOf(v.player,q,v.token);captureFX={c:v.player,x:victim[0],y:victim[1],started:Date.now(),until:Date.now()+1750};var attacker=posOf(c,p,i);attackFX={c:c,token:i,x:attacker[0],y:attacker[1],started:Date.now(),until:Date.now()+620};tk[v.player][v.token]=-1;cap=true;sfx(c===0?"spear":c===1?"sword":c===2?"blaster":"arrow");setTimeout(function(){sfx("laugh")},260);setTimeout(function(){sfx("home")},900)})}
  busy=false;
  if(cap){knockoutText=L==="hi"?"😂 धड़ाम!":"😂 BONK!";knockoutUntil=Date.now()+1750;}
  if(tk[c].every(function(x){return x===56})){win(c);return}
  if(dv===6||cap||p===56){if(cap)flash(t("cap"));begin()}else next()
}

/* drawing */
function posOf(c,p,i){
  if(p<0){var o=YARD[c];return[o[0]+(i%2?4:2),o[1]+(i>1?4:2)]}
  if(p<=50){var q=T[(START[c]+p)%52];return[q[1]+.5,q[0]+.5]}
  if(p<=55){var h=HC[c][p-51];return[h[1]+.5,h[0]+.5]}
  var d=[[-1,0],[0,-1],[1,0],[0,1]][c],f=(i-1.5)*.2;return[7.5+d[0]*.85+(d[1]?f:0),7.5+d[1]*.85+(d[0]?f:0)]}
function draw(){if(!gameOn){requestAnimationFrame(draw);return}
  var s=cv.width/15,x=cx;x.fillStyle="#FFFFFF";x.fillRect(0,0,cv.width,cv.width);
  YARD.forEach(function(o,k){var on=act.indexOf(k)>=0;x.globalAlpha=on?1:.25;x.fillStyle=COL[k];x.fillRect(o[0]*s,o[1]*s,6*s,6*s);
    x.fillStyle="#fff";x.fillRect((o[0]+1)*s,(o[1]+1)*s,4*s,4*s);
    for(var i=0;i<4;i++){x.beginPath();x.arc((o[0]+(i%2?4:2))*s,(o[1]+(i>1?4:2))*s,s*.4,0,7);x.strokeStyle=COL[k];x.lineWidth=2;x.stroke()}
    if(on&&k===cur&&phase!=="over"){x.strokeStyle="#E7AD35";x.lineWidth=s*.22;x.strokeRect(o[0]*s+s*.11,o[1]*s+s*.11,6*s-s*.22,6*s-s*.22)}
    x.globalAlpha=1});
  x.lineWidth=1;x.strokeStyle="#18263B";x.font="bold "+(s*.55)+"px sans-serif";x.textAlign="center";x.textBaseline="middle";
  T.forEach(function(q,k){var si=START.indexOf(k);x.fillStyle=si>=0?COL[si]:"#fff";x.fillRect(q[1]*s,q[0]*s,s,s);x.strokeRect(q[1]*s,q[0]*s,s,s);
    if(SAFE.indexOf(k)>=0){x.fillStyle=si>=0?"#fff":"#E7AD35";x.fillText("★",(q[1]+.5)*s,(q[0]+.55)*s)}});
  HC.forEach(function(a,k){a.forEach(function(q){x.fillStyle=COL[k];x.fillRect(q[1]*s,q[0]*s,s,s);x.strokeRect(q[1]*s,q[0]*s,s,s)})});
  [[[6,6],[6,9]],[[6,6],[9,6]],[[9,6],[9,9]],[[6,9],[9,9]]].forEach(function(e,k){x.fillStyle=COL[k];x.beginPath();x.moveTo(e[0][0]*s,e[0][1]*s);x.lineTo(e[1][0]*s,e[1][1]*s);x.lineTo(7.5*s,7.5*s);x.fill();x.stroke()});
  var mv=phase==="move"&&human(cur)?opts(cur,dv):[],g={},list=[];
  act.forEach(function(c){for(var i=0;i<4;i++){var p=tk[c][i],q=posOf(c,p,i),key=q[0]+","+q[1];g[key]=(g[key]||0)+1;list.push({c:c,i:i,q:q,key:key,m:c===cur&&mv.indexOf(i)>=0})}});
  var seen={},pulse=.42+.04*Math.sin(Date.now()/150);
  if(captureFX&&Date.now()<captureFX.until){var elapsed=Date.now()-captureFX.started,left=(captureFX.until-Date.now())/1750,progress=1-left,ang=progress*Math.PI*6,bounce=Math.sin(progress*Math.PI*5)*s*.16;x.save();x.translate(captureFX.x*s,captureFX.y*s-bounce);x.rotate(ang);x.globalAlpha=Math.min(1,left*2);x.scale(Math.max(.18,1-progress*.72),Math.max(.18,1-progress*.72));drawWarrior(x,0,0,s*.9,captureFX.c,false);x.restore()}
  list.forEach(function(e){if(attackFX&&Date.now()<attackFX.until&&e.c===attackFX.c&&e.i===attackFX.token)return;var n=g[e.key],k=seen[e.key]=(seen[e.key]||0)+1,px=e.q[0]+(n>1?(k-1-(n-1)/2)*.28:0),py=e.q[1],r=n>1?.27:.34;
    if(e.m){x.beginPath();x.arc(px*s,py*s,s*pulse,0,7);x.strokeStyle="#E7AD35";x.lineWidth=s*.12;x.stroke()}
    drawWarrior(x,px*s,py*s,s*.78,e.c,e.m);
  });
  if(attackFX&&Date.now()<attackFX.until){var ap=attackFX,progress=(Date.now()-ap.started)/620,dir=ap.c===0?1:ap.c===1?-1:ap.c===2?1:-1;x.save();x.translate(ap.x*s+Math.sin(progress*Math.PI)*dir*s*.42,ap.y*s-Math.sin(progress*Math.PI)*s*.10);x.rotate((1-progress)*dir*.16);drawWarrior(x,0,0,s*.78,ap.c,true);x.restore()}
  if(Date.now()<knockoutUntil){var u=(knockoutUntil-Date.now())/1500;x.save();x.globalAlpha=Math.min(1,u*2);x.fillStyle="rgba(255,255,255,.94)";x.fillRect(cv.width*.10,cv.height*.36,cv.width*.80,cv.height*.25);x.fillStyle="#173F80";x.textAlign="center";x.font="bold "+(s*(.82+.16*Math.sin(Date.now()/65)))+"px sans-serif";x.fillText(knockoutText,cv.width/2,cv.height*.51);x.font="bold "+(s*.34)+"px sans-serif";x.fillText("OUCH! 😂 BOING!",cv.width/2,cv.height*.57);x.restore()}
  requestAnimationFrame(draw)}
function drawWarrior(x,cx0,cy0,z,c,active){
  /* The user's first reference is the canonical pawn design for every team:
     angry chibi boy, short spiky dark hair, folded arms, plain charcoal T-shirt,
     dark brown trousers and black shoes. Team identity is shown by the base ring,
     never by changing the character's face, hair or clothes. */
  var skin=c===2?"#C98762":c===3?"#F0BE91":"#E9AE83",hair=c===1?"#241B18":c===2?"#17191E":c===3?"#38251F":"#30211D",shirt="#34312E",pants="#3A2922",shoe="#171615";
  x.save();x.translate(cx0,cy0);
  /* Soft ground shadow and team-colour base */
  x.fillStyle="rgba(25,20,18,.18)";x.beginPath();x.ellipse(0,z*.47,z*.27,z*.065,0,0,Math.PI*2);x.fill();
  x.fillStyle=COL[c];x.globalAlpha=.92;x.beginPath();x.ellipse(0,z*.445,z*.255,z*.055,0,0,Math.PI*2);x.fill();x.globalAlpha=1;
  /* Legs: dark brown trousers */
  x.fillStyle=pants;x.beginPath();
  x.moveTo(-z*.18,z*.12);x.lineTo(z*.18,z*.12);x.lineTo(z*.17,z*.39);
  x.quadraticCurveTo(z*.15,z*.44,z*.08,z*.43);x.lineTo(z*.015,z*.42);
  x.lineTo(-z*.015,z*.42);x.lineTo(-z*.08,z*.43);
  x.quadraticCurveTo(-z*.16,z*.44,-z*.17,z*.39);x.closePath();x.fill();
  x.strokeStyle="#241914";x.lineWidth=z*.012;x.beginPath();x.moveTo(0,z*.18);x.lineTo(0,z*.40);x.stroke();
  /* Black shoes */
  x.fillStyle=shoe;x.beginPath();x.ellipse(-z*.12,z*.435,z*.105,z*.052,-.06,0,Math.PI*2);x.ellipse(z*.12,z*.435,z*.105,z*.052,.06,0,Math.PI*2);x.fill();
  x.fillStyle="#49413B";x.beginPath();x.ellipse(-z*.12,z*.416,z*.073,z*.012,0,0,Math.PI*2);x.ellipse(z*.12,z*.416,z*.073,z*.012,0,0,Math.PI*2);x.fill();
  /* Neck */
  x.fillStyle=skin;x.fillRect(-z*.055,-z*.235,z*.11,z*.12);
  /* Head and ears: same round, oversized chibi proportions */
  x.fillStyle=skin;x.beginPath();x.ellipse(-z*.178,-z*.13,z*.055,z*.09,-.08,0,Math.PI*2);x.ellipse(z*.178,-z*.13,z*.055,z*.09,.08,0,Math.PI*2);x.fill();
  x.beginPath();x.ellipse(0,-z*.205,z*.205,z*.245,0,0,Math.PI*2);x.fill();
  /* Four distinct hair silhouettes; red keeps the first-reference spiky cut. */
  x.fillStyle=hair;x.beginPath();
  if(c===0){
    x.moveTo(-z*.195,-z*.19);x.lineTo(-z*.205,-z*.31);x.lineTo(-z*.16,-z*.265);x.lineTo(-z*.13,-z*.36);
    x.lineTo(-z*.075,-z*.30);x.lineTo(-z*.015,-z*.385);x.lineTo(z*.015,-z*.315);x.lineTo(z*.095,-z*.365);
    x.lineTo(z*.105,-z*.30);x.lineTo(z*.18,-z*.33);x.lineTo(z*.205,-z*.20);
  }else if(c===1){
    x.moveTo(-z*.20,-z*.18);x.quadraticCurveTo(-z*.25,-z*.37,-z*.08,-z*.34);
    x.quadraticCurveTo(z*.02,-z*.43,z*.12,-z*.32);x.quadraticCurveTo(z*.25,-z*.34,z*.20,-z*.14);
    x.quadraticCurveTo(z*.08,-z*.28,-z*.02,-z*.25);x.quadraticCurveTo(-z*.12,-z*.20,-z*.20,-z*.18);
  }else if(c===2){
    x.moveTo(-z*.20,-z*.18);x.lineTo(-z*.22,-z*.32);x.lineTo(-z*.15,-z*.30);x.lineTo(-z*.12,-z*.40);
    x.lineTo(-z*.04,-z*.32);x.lineTo(z*.02,-z*.43);x.lineTo(z*.07,-z*.31);x.lineTo(z*.16,-z*.39);
    x.lineTo(z*.19,-z*.27);x.lineTo(z*.21,-z*.17);x.quadraticCurveTo(0,-z*.30,-z*.20,-z*.18);
  }else{
    x.moveTo(-z*.20,-z*.18);x.quadraticCurveTo(-z*.22,-z*.36,-z*.06,-z*.34);
    x.quadraticCurveTo(z*.12,-z*.39,z*.19,-z*.24);x.quadraticCurveTo(z*.10,-z*.28,0,-z*.27);
    x.quadraticCurveTo(-z*.12,-z*.25,-z*.20,-z*.18);
  }
  x.closePath();x.fill();
  if(c===1){x.strokeStyle="#3B8D63";x.lineWidth=z*.035;x.beginPath();x.moveTo(-z*.19,-z*.285);x.quadraticCurveTo(0,-z*.34,z*.19,-z*.27);x.stroke()}
  if(c===2){x.fillStyle="#8EDBFF";x.strokeStyle="#26384B";x.lineWidth=z*.018;x.beginPath();x.roundRect(-z*.14,-z*.30,z*.28,z*.07,z*.025);x.fill();x.stroke();x.fillStyle="#172B43";x.fillRect(-z*.075,-z*.285,z*.05,z*.035);x.fillRect(z*.025,-z*.285,z*.05,z*.035)}
  if(c===3){x.fillStyle=hair;x.beginPath();x.ellipse(z*.22,-z*.22,z*.09,z*.13,.3,0,Math.PI*2);x.fill();x.strokeStyle="#D7A83C";x.lineWidth=z*.025;x.beginPath();x.arc(z*.13,-z*.29,z*.045,0,Math.PI*2);x.stroke()}
  /* Thick inward-slanting angry eyebrows */
  x.strokeStyle="#241915";x.lineWidth=z*.035;x.lineCap="round";x.beginPath();
  x.moveTo(-z*.145,-z*.225);x.lineTo(-z*.045,-z*.195);
  x.moveTo(z*.145,-z*.225);x.lineTo(z*.045,-z*.195);x.stroke();
  /* Large eyes, dark pupils and tiny highlights */
  x.fillStyle="#FFF7EA";x.beginPath();x.ellipse(-z*.082,-z*.155,z*.064,z*.075,-.12,0,Math.PI*2);x.ellipse(z*.082,-z*.155,z*.064,z*.075,.12,0,Math.PI*2);x.fill();
  x.fillStyle="#4A2B20";x.beginPath();x.ellipse(-z*.073,-z*.15,z*.043,z*.055,0,0,Math.PI*2);x.ellipse(z*.073,-z*.15,z*.043,z*.055,0,0,Math.PI*2);x.fill();
  x.fillStyle="#111";x.beginPath();x.arc(-z*.07,-z*.15,z*.028,0,Math.PI*2);x.arc(z*.07,-z*.15,z*.028,0,Math.PI*2);x.fill();
  x.fillStyle="#fff";x.beginPath();x.arc(-z*.085,-z*.17,z*.012,0,Math.PI*2);x.arc(z*.055,-z*.17,z*.012,0,Math.PI*2);x.fill();
  /* Small nose and unmistakable grumpy frown */
  x.fillStyle="#D98D6D";x.beginPath();x.ellipse(0,-z*.075,z*.043,z*.028,0,0,Math.PI*2);x.fill();
  x.strokeStyle="#713E32";x.lineWidth=z*.012;x.beginPath();x.moveTo(-z*.075,-z*.005);x.quadraticCurveTo(0,-z*.075,z*.075,-z*.005);x.stroke();
  /* Plain charcoal T-shirt torso */
  x.fillStyle=shirt;x.beginPath();x.moveTo(-z*.16,-z*.015);
  x.quadraticCurveTo(-z*.24,z*.015,-z*.245,z*.13);x.lineTo(-z*.22,z*.34);
  x.quadraticCurveTo(0,z*.38,z*.22,z*.34);x.lineTo(z*.245,z*.13);
  x.quadraticCurveTo(z*.24,z*.015,z*.16,-z*.015);
  x.quadraticCurveTo(0,z*.025,-z*.16,-z*.015);x.closePath();x.fill();
  /* Short sleeves */
  x.fillStyle="#292725";x.beginPath();x.moveTo(-z*.16,0);x.lineTo(-z*.245,z*.055);x.lineTo(-z*.22,z*.17);x.lineTo(-z*.13,z*.15);x.closePath();x.fill();
  x.beginPath();x.moveTo(z*.16,0);x.lineTo(z*.245,z*.055);x.lineTo(z*.22,z*.17);x.lineTo(z*.13,z*.15);x.closePath();x.fill();
  /* Arms crossed over chest, matching the first reference pose */
  x.strokeStyle=skin;x.lineWidth=z*.105;x.lineCap="round";x.beginPath();
  x.moveTo(-z*.16,z*.095);x.quadraticCurveTo(-z*.12,z*.18,z*.045,z*.205);
  x.moveTo(z*.16,z*.095);x.quadraticCurveTo(z*.12,z*.18,-z*.045,z*.205);x.stroke();
  x.strokeStyle="#D99570";x.lineWidth=z*.012;x.beginPath();
  x.moveTo(-z*.08,z*.165);x.quadraticCurveTo(0,z*.19,z*.08,z*.165);x.stroke();
  /* Team weapons: same first-reference boy; only a small cartoon prop differs by team. */
  x.save();x.lineCap="round";x.lineJoin="round";
  if(c===0){
    /* Red: short wooden spear with a bright, blunt fantasy tip */
    x.strokeStyle="#69452B";x.lineWidth=z*.035;x.beginPath();x.moveTo(z*.205,z*.20);x.lineTo(z*.34,-z*.37);x.stroke();
    x.fillStyle="#D9DDE2";x.strokeStyle="#8C929B";x.lineWidth=z*.012;x.beginPath();x.moveTo(z*.34,-z*.43);x.lineTo(z*.285,-z*.32);x.lineTo(z*.395,-z*.34);x.closePath();x.fill();x.stroke();
    x.fillStyle="#B98542";x.beginPath();x.arc(z*.205,z*.20,z*.045,0,Math.PI*2);x.fill();
  }else if(c===1){
    /* Green: short rounded fantasy sword */
    x.strokeStyle="#6D472C";x.lineWidth=z*.045;x.beginPath();x.moveTo(z*.22,z*.17);x.lineTo(z*.31,z*.06);x.stroke();
    x.strokeStyle="#D9E7EE";x.lineWidth=z*.055;x.beginPath();x.moveTo(z*.31,z*.06);x.lineTo(z*.39,-z*.30);x.stroke();
    x.strokeStyle="#FFFFFF";x.lineWidth=z*.012;x.beginPath();x.moveTo(z*.32,z*.015);x.lineTo(z*.38,-z*.25);x.stroke();
    x.strokeStyle="#C99A4B";x.lineWidth=z*.035;x.beginPath();x.moveTo(z*.255,z*.105);x.lineTo(z*.36,z*.15);x.stroke();
  }else if(c===3){
    /* Yellow: detailed realistic-style traditional recurve bow and nocked arrow,
       kept small and stylised to fit the unchanged chibi character. */
    x.strokeStyle="#5B3923";x.lineWidth=z*.043;x.lineCap="round";x.beginPath();
    x.moveTo(z*.29,-z*.31);x.quadraticCurveTo(z*.47,-z*.20,z*.465,-z*.055);
    x.quadraticCurveTo(z*.47,z*.105,z*.29,z*.205);x.stroke();
    x.strokeStyle="#A97843";x.lineWidth=z*.018;x.beginPath();
    x.moveTo(z*.29,-z*.31);x.quadraticCurveTo(z*.405,-z*.19,z*.405,-z*.055);
    x.quadraticCurveTo(z*.405,z*.10,z*.29,z*.205);x.stroke();
    /* Bowstring */
    x.strokeStyle="#E8DCC6";x.lineWidth=z*.009;x.beginPath();
    x.moveTo(z*.29,-z*.31);x.lineTo(z*.29,z*.205);x.stroke();
    /* Wrapped grip */
    x.strokeStyle="#C49A62";x.lineWidth=z*.052;x.beginPath();
    x.moveTo(z*.29,-z*.075);x.lineTo(z*.29,z*.015);x.stroke();
    x.strokeStyle="#65452D";x.lineWidth=z*.009;x.beginPath();
    for(var wi=0;wi<4;wi++){var wy=-z*.07+wi*z*.022;x.moveTo(z*.265,wy);x.lineTo(z*.315,wy+z*.012)}x.stroke();
    /* Arrow shaft, nocked on the string, with metal point and feather fletching */
    x.strokeStyle="#9B7043";x.lineWidth=z*.014;x.beginPath();
    x.moveTo(z*.275,-z*.055);x.lineTo(z*.49,-z*.055);x.stroke();
    x.fillStyle="#BFC7CE";x.strokeStyle="#737D87";x.lineWidth=z*.008;
    x.beginPath();x.moveTo(z*.515,-z*.055);x.lineTo(z*.475,-z*.078);x.lineTo(z*.475,-z*.032);x.closePath();x.fill();x.stroke();
    x.fillStyle="#F0E7D8";x.beginPath();
    x.moveTo(z*.285,-z*.055);x.lineTo(z*.235,-z*.09);x.lineTo(z*.25,-z*.045);
    x.lineTo(z*.235,-z*.02);x.closePath();x.fill();
    x.strokeStyle="#D8C7A8";x.lineWidth=z*.008;x.beginPath();
    x.moveTo(z*.275,-z*.055);x.lineTo(z*.29,-z*.055);x.stroke();
  }else if(c===2){
    /* Blue: clearly fictional toy blaster, no realistic firearm details */
    x.fillStyle="#344A63";x.strokeStyle="#172B43";x.lineWidth=z*.012;
    x.beginPath();x.roundRect(z*.20,-z*.015,z*.22,z*.105,z*.025);x.fill();x.stroke();
    x.fillStyle="#6EC5FF";x.fillRect(z*.34,-z*.045,z*.10,z*.045);
    x.fillStyle="#2878E5";x.beginPath();x.moveTo(z*.25,z*.075);x.lineTo(z*.32,z*.075);x.lineTo(z*.30,z*.18);x.lineTo(z*.25,z*.18);x.closePath();x.fill();
    x.fillStyle="#E9D36B";x.beginPath();x.arc(z*.405,z*.035,z*.018,0,Math.PI*2);x.fill();
  }
  x.restore();
  /* Team colour remains a subtle ground marker only */
  if(active){x.shadowColor=COL[c];x.shadowBlur=z*.20;x.strokeStyle=COL[c];x.lineWidth=z*.025;x.beginPath();x.arc(0,z*.445,z*.29,0,Math.PI*2);x.stroke()}
  x.restore();
}
function rs(){var z=Math.max(80,Math.floor(Math.min(bw.clientWidth,bw.clientHeight))),d=window.devicePixelRatio||1;
  cv.style.width=cv.style.height=z+"px";cv.width=cv.height=Math.floor((z-8)*d)}
cv.addEventListener("pointerdown",function(ev){
  if(phase!=="move"||!human(cur)||busy||paused)return;
  var r=cv.getBoundingClientRect(),u=(ev.clientX-r.left-4)/(r.width-8)*15,v=(ev.clientY-r.top-4)/(r.height-8)*15,m=opts(cur,dv),best=-1,bd=.7;
  m.forEach(function(i){var q=posOf(cur,tk[cur][i],i),d=Math.hypot(q[0]-u,q[1]-v);if(d<bd){bd=d;best=i}});
  if(best>=0)move(best)});
die.addEventListener("pointerdown",function(){if(human(cur)&&!paused)roll()});
if(dicebar){for(var pc=0;pc<4;pc++){var db=document.createElement("button");db.className="dice-player";db.dataset.player=pc;db.innerHTML="<span class='pip'>⚄</span><span>"+CN.en[pc]+"</span>";db.addEventListener("click",function(){if(+this.dataset.player===cur)roll()});dicebar.appendChild(db)}}

/* ===== storage / sound / screens ===== */
var ST={n:4,mode:"ai",played:0,won:0,lost:0,sound:true};
try{var _s=JSON.parse(localStorage.getItem("lw_st")||"{}");for(var k0 in _s)ST[k0]=_s[k0]}catch(e){}
N=ST.n===2?2:4;MODE=ST.mode==="local"?"local":"ai";
function svSt(){try{localStorage.setItem("lw_st",JSON.stringify(ST))}catch(e){}}
function svGame(){try{if(phase==="over")localStorage.removeItem("lw_g");else localStorage.setItem("lw_g",JSON.stringify({N:N,MODE:MODE,act:act,tk:tk,cur:cur}))}catch(e){}}
function ldGame(){try{var g=JSON.parse(localStorage.getItem("lw_g"));if(g&&g.tk&&g.act&&g.tk.length===4)return g}catch(e){}return null}
var AC=null;
function sfx(k){if(!ST.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();
  var P={tick:[[700,.04,"square",.05]],step:[[420,.06,"triangle",.12]],click:[[600,.05,"square",.06]],cap:[[260,.10,"sawtooth",.15],[140,.18,"triangle",.15],[520,.07,"square",.1],[760,.10,"triangle",.1],[620,.09,"triangle",.10],[820,.10,"triangle",.10],[590,.09,"triangle",.10],[790,.12,"triangle",.10]],
  spear:[[240,.07,"triangle",.10],[680,.09,"triangle",.10],[180,.12,"square",.08]],sword:[[920,.06,"triangle",.09],[560,.10,"sine",.10],[220,.12,"triangle",.10]],blaster:[[190,.08,"sawtooth",.08],[440,.07,"square",.08],[130,.14,"triangle",.10]],arrow:[[880,.05,"triangle",.08],[620,.07,"sine",.08],[260,.12,"triangle",.10]],home:[[520,.07,"triangle",.08],[390,.10,"triangle",.10],[260,.16,"sine",.08]],
  laugh:[[620,.08,"square",.06],[780,.08,"square",.07],[560,.10,"square",.07],[760,.08,"square",.07],[520,.12,"triangle",.06],[700,.08,"square",.07],[480,.14,"triangle",.06]],
  win:[[523,.15],[659,.15],[784,.15],[1047,.35]],lose:[[330,.2],[262,.2],[196,.4]]}[k]||[],t0=AC.currentTime,gap=k==="cap"?.1:.16;
  P.forEach(function(n,i){var o=AC.createOscillator(),g=AC.createGain(),s=t0+i*gap;o.type=n[2]||"triangle";o.frequency.value=n[0];
    g.gain.setValueAtTime(n[3]||.15,s);g.gain.exponentialRampToValueAtTime(.001,s+n[1]);o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+n[1]+.02)})}catch(e){}}
var paused=false,gameOn=false,lastWin=-1,deferred=null,knockoutUntil=0,knockoutText="",captureFX=null,attackFX=null;
function begin(){phase="roll";dv=0;busy=false;setDie(0);svGame();ui();if(paused)return;if(!human(cur)){var scheduled=opToken;setTimeout(function(){if(scheduled===opToken&&!paused)roll()},800)}}
function newGame(){activeMove=null;opToken++;act=N===2?[0,2]:[0,1,2,3];tk=[[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];cur=act[0];sixes=0;busy=false;note="";paused=false;lastWin=-1;ST.played++;svSt();begin()}
function win(c){phase="over";lastWin=c;svGame();var lose=MODE==="ai"&&c!==0;if(lose)ST.lost++;else ST.won++;svSt();sfx(lose?"lose":"win");showResult()}
function showResult(){var c=lastWin,lose=MODE==="ai"&&c!==0;$("mt").textContent=MODE==="ai"?(lose?t("lose",c):t("youwin")):t("won",c);$("mt").style.color=lose?"#E53935":"#27AE60";$("modal").classList.add("on")}
function stats(){$("stats").textContent=t("played")+": "+ST.played+"  ·  "+t("wonl")+": "+ST.won+"  ·  "+t("lostl")+": "+ST.lost}
function showHome(){if(phase==="anim"&&activeMove&&tk===activeMove.state)tk[activeMove.player][activeMove.token]=activeMove.start;activeMove=null;opToken++;busy=false;paused=true;gameOn=false;svGame();$("modal").classList.remove("on");$("pm").classList.remove("on");$("home").classList.remove("hide");$("app").classList.add("hide");$("cont").classList.toggle("hide",!ldGame());stats()}
function showGame(){paused=false;gameOn=true;$("pm").classList.remove("on");$("home").classList.add("hide");$("app").classList.remove("hide");rs()}
var pausedPhase="roll",activeMove=null;
function pauseGame(){if(!gameOn||phase==="over")return;pausedPhase=phase==="anim"?"move":phase;if(phase==="anim"&&activeMove&&tk===activeMove.state)tk[activeMove.player][activeMove.token]=activeMove.start;activeMove=null;opToken++;busy=false;paused=true;gameOn=false;svGame();$("pm").classList.add("on")}
function resumeGame(){if(!$("pm").classList.contains("on"))return;$("pm").classList.remove("on");showGame();phase=pausedPhase;ui();if(phase==="roll"&&!human(cur)){var scheduled=opToken;setTimeout(function(){if(scheduled===opToken&&!paused)roll()},500)}else if(phase==="move"&&!human(cur)){var scheduledMove=opToken;setTimeout(function(){if(scheduledMove===opToken&&!paused&&phase==="move")move(pick(opts(cur,dv)))},500)}}

/* ===== menu + language ===== */
function sync(){document.querySelectorAll("[data-n]").forEach(function(b){b.classList.toggle("sel",+b.dataset.n===N)});
  document.querySelectorAll("[data-m]").forEach(function(b){b.classList.toggle("sel",b.dataset.m===MODE)})}
function lang(){document.documentElement.lang=L;document.querySelectorAll("[data-i]").forEach(function(n){n.textContent=S[L][n.dataset.i]});
  $("lb").textContent=L==="en"?"हिन्दी":"English";$("snd").textContent=t("sound")+": "+t(ST.sound?"on":"off");$("mb").textContent=ST.sound?"🔊":"🔇";
  if(dicebar)dicebar.querySelectorAll("button").forEach(function(b){var c=+b.dataset.player;b.innerHTML="<span class='pip'>"+(c===cur&&dv?dv:"⚄")+"</span><span>"+CN[L][c]+"</span>"})
  stats();if(phase==="over"&&lastWin>=0&&$("modal").classList.contains("on"))showResult();ui()}
document.querySelectorAll("[data-n]").forEach(function(b){b.onclick=function(){N=+b.dataset.n;sync()}});
document.querySelectorAll("[data-m]").forEach(function(b){b.onclick=function(){MODE=b.dataset.m;sync()}});
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("button"))sfx("click")});
$("play").onclick=function(){ST.n=N;ST.mode=MODE;svSt();showGame();newGame()};
$("cont").onclick=function(){var g=ldGame();if(!g)return;N=g.N;MODE=g.MODE;act=g.act;tk=g.tk;cur=g.cur;sixes=0;busy=false;note="";showGame();begin()};
$("go").onclick=function(){$("modal").classList.remove("on");newGame()};
$("pb").onclick=pauseGame;$("resume").onclick=resumeGame;$("phome").onclick=showHome;
$("hm").onclick=showHome;$("nb").onclick=showHome;
$("sb").onclick=function(){$("sm").classList.add("on")};$("sx").onclick=function(){$("sm").classList.remove("on")};
$("lb").onclick=function(){L=L==="en"?"hi":"en";try{localStorage.setItem("lw",L)}catch(e){}lang()};
function tgl(){ST.sound=!ST.sound;svSt();lang();if(ST.sound)sfx("click")}
$("snd").onclick=tgl;$("mb").onclick=tgl;
$("rst").onclick=function(){ST.played=ST.won=ST.lost=0;svSt();try{localStorage.removeItem("lw_g")}catch(e){}$("cont").classList.add("hide");stats()};
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;$("inst").classList.remove("hide")});
$("inst").onclick=function(){if(deferred){deferred.prompt();deferred=null;$("inst").classList.add("hide")}};
window.addEventListener("resize",rs);
if("serviceWorker" in navigator&&location.protocol.indexOf("http")===0)window.addEventListener("load",function(){navigator.serviceWorker.register("service-worker.js").catch(function(){})});
rs();sync();lang();showHome();requestAnimationFrame(draw);
