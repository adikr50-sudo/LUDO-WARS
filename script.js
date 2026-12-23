"use strict";
var S={en:{home:"Home",help:"How to Play",rule1:"Roll a 6 to bring a token out of your base.",rule2:"Move clockwise by the number shown on the dice.",rule3:"Land on an opponent on an unsafe square to send that token home.",rule4:"Star squares are safe; tokens there cannot be captured.",rule5:"You need an exact roll to reach the centre. First player to finish all four tokens wins.",rule6:"A 6, a capture, or finishing a token gives another turn. Three consecutive sixes lose your turn.",aiTurn:"{n}: computer turn",pause:"Pause",paused:"Game paused",resume:"Resume",tag:"Classic Ludo, premium style",players:"Players",opp:"Mode",ai:"vs Computer",local:"Pass & Play",play:"Play",cont:"Continue game",settings:"Settings",close:"Close",sound:"Sound",on:"On",off:"Off",reset:"Reset progress",lang:"Language",install:"Install app",played:"Played",wonl:"Won",lostl:"Lost",turn:"{n}: your turn",pick:"{n}: tap a glowing token",roll:"{n}: roll the dice",nomove:"No move possible",cap:"Captured! Roll again",won:"{n} wins!",six:"Three 6s in a row, turn lost",youwin:"You win!",lose:"You lose! {n} wins",again:"Play Again",restart:"Restart match"},
hi:{home:"होम",help:"कैसे खेलें",rule1:"गोटी को घर से निकालने के लिए 6 लाएँ।",rule2:"पासे पर आए अंक के अनुसार घड़ी की दिशा में चलें।",rule3:"सुरक्षित खाने के अलावा विरोधी की गोटी पर पहुँचने से उसकी गोटी घर लौटती है।",rule4:"★ वाले खाने सुरक्षित हैं; वहाँ गोटी नहीं कटती।",rule5:"बीच तक पहुँचने के लिए सही अंक चाहिए। चारों गोटियाँ पहुँचाने वाला पहले खिलाड़ी जीतता है।",rule6:"6 आने, विरोधी की गोटी काटने या गोटी पूरी करने पर एक और बारी मिलती है। लगातार तीन 6 आने पर बारी चली जाती है।",aiTurn:"{n}: कंप्यूटर की बारी",pause:"रोकें",paused:"गेम रुका हुआ है",resume:"जारी रखें",tag:"क्लासिक लूडो, प्रीमियम अंदाज़",players:"खिलाड़ी",opp:"मोड",ai:"कंप्यूटर के साथ",local:"बारी-बारी (एक फ़ोन)",play:"खेलें",cont:"गेम जारी रखें",settings:"सेटिंग्स",close:"बंद करें",sound:"आवाज़",on:"चालू",off:"बंद",reset:"प्रोग्रेस रीसेट",lang:"भाषा",install:"ऐप इंस्टॉल करें",played:"खेले",wonl:"जीते",lostl:"हारे",turn:"{n}: आपकी बारी",pick:"{n}: चमकती गोटी चुनें",roll:"{n}: पासा फेंकें",nomove:"कोई चाल संभव नहीं",cap:"गोटी कटी! फिर फेंकें",won:"{n} जीता!",six:"लगातार तीन 6, बारी गई",youwin:"आप जीते!",lose:"आप हारे! {n} जीता",again:"फिर खेलें",restart:"गेम फिर शुरू करें"}};
var L="en";try{L=localStorage.getItem("lw")||"en"}catch(e){}
var CN={en:["Red","Green","Blue","Yellow"],hi:["लाल","हरा","नीला","पीला"]};
var COL=["#D91532","#079447","#145BD7","#F0A000"];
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
function dieFace(v){var p=PIPS[v]||PIPS[5];return "<span class=\"pip-grid\">"+Array.from({length:9},function(_,k){return "<i class=\"pip-dot"+(p.indexOf(k)>=0?" on":"")+"\"></i>"}).join("")+"</span>"}
function setDie(v){if(v&&typeof sfx==="function")sfx("tick");var p=PIPS[v]||[];for(var k=0;k<9;k++)die.children[k].style.background=p.indexOf(k)>=0?"#18263B":"transparent";if(dicebar)dicebar.querySelectorAll("button").forEach(function(b){var c=+b.dataset.player;if(c===cur)b.querySelector(".pip").innerHTML=dieFace(v)})}

/* state */
var N=4,MODE="ai",act=[0,1,2,3],tk=[],cur=0,phase="over",dv=0,sixes=0,busy=false,note="",opToken=0;
function human(c){return MODE==="local"||c===0}
function sl(ms){return new Promise(function(r){setTimeout(r,ms)})}
function next(){sixes=0;cur=act[(act.indexOf(cur)+1)%act.length];begin()}
function ui(){$("ind").style.background=COL[cur];
  msg.textContent=note||(phase==="move"&&human(cur)?t("pick"):phase==="roll"?(human(cur)?t("roll"):t("aiTurn")):!human(cur)?t("aiTurn"):t("turn"));msg.setAttribute("aria-label",msg.textContent);msg.setAttribute("aria-live","polite");die.setAttribute("aria-label",phase==="roll"&&human(cur)?"Roll dice":"Dice unavailable");
  die.style.opacity=phase==="roll"&&human(cur)?1:.55;
  if(dicebar)dicebar.querySelectorAll("button").forEach(function(b){var c=+b.dataset.player;b.hidden=act.indexOf(c)<0;b.disabled=!(c===cur&&phase==="roll"&&human(cur)&&!busy&&!paused);b.classList.toggle("active",c===cur);b.setAttribute("aria-pressed",c===cur?"true":"false");b.setAttribute("aria-label",CN[L][c]+(c===cur?", current turn":"")+(b.disabled?", unavailable":""));b.style.borderColor=COL[c];b.style.color=COL[c]})}
function flash(s){note=s;ui();setTimeout(function(){note="";ui()},1400)}
function opts(c,d){return LudoRules.legalMoves(tk[c],d)}
function hits(c,np){return LudoRules.captureCandidates(tk,START,act,c,np,SAFE).length>0}
function threatened(c,np){return LudoRules.isThreatened(tk,START,act,c,np,SAFE)}
function pick(m){var best=m[0],bs=-1;for(var k=0;k<m.length;k++){var i=m[k],p=tk[cur][i],np=p<0?0:p+dv,s=np+Math.random();
  if(np===56)s+=1000;else if(np>50)s+=120;if(p<0)s+=60;if(np<=50&&SAFE.indexOf((START[cur]+np)%52)>=0)s+=25;if(np<=50&&hits(cur,np))s+=420;if(np<=50&&threatened(cur,np))s-=95;
  if(s>bs){bs=s;best=i}}return best}
async function roll(){
  if(phase!=="roll"||busy||paused)return;var op=opToken;busy=true;sfx("roll");
  for(var k=0;k<7;k++){setDie(1+Math.floor(Math.random()*6));await sl(70)}
  if(op!==opToken)return;
  dv=1+Math.floor(Math.random()*6);setDie(dv);
  if(dv===6)sixes++;else sixes=0;
  if(LudoRules.shouldLoseTurnForThreeSixes(sixes)){busy=false;flash(t("six"));await sl(1200);if(op!==opToken)return;return next()}
  var m=opts(cur,dv);busy=false;
  if(!m.length){flash(t("nomove"));await sl(1000);if(op!==opToken)return;return dv===6?begin():next()}
  phase="move";svGame();ui();
  if(m.length===1||!human(cur)){await sl(450);if(op!==opToken)return;move(m.length===1?m[0]:pick(m))}
}
async function move(i){
  var op=opToken,moveState=tk,moveStart=tk[cur][i];phase="anim";busy=true;var c=cur,cap=false;activeMove={op:op,state:moveState,player:c,token:i,start:moveStart};
  if(tk[c][i]<0){
    activeMove={op:op,state:moveState,player:c,token:i,start:moveStart,from:-1,to:0,started:Date.now(),duration:420};
    sfx("step");tk[c][i]=0;await sl(420);if(op!==opToken)return;
  }else{
    for(var k=0;k<dv;k++){
      var from=tk[c][i];tk[c][i]++;
      activeMove={op:op,state:moveState,player:c,token:i,start:moveStart,from:from,to:tk[c][i],started:Date.now(),duration:135};
      sfx("step");await sl(135);if(op!==opToken)return;
    }
  }
  activeMove=null;var p=tk[c][i];
  if(p===56){sfx("happy")}else if(p<=50&&SAFE.indexOf((START[c]+p)%52)>=0){sfx("happy")}
  if(p<=50){
    var victims=LudoRules.captureCandidates(tk,START,act,c,p,SAFE);
    if(victims.length){
      captureFX=captureFX||[];
      victims.forEach(function(v){
        var q=tk[v.player][v.token],victim=posOf(v.player,q,v.token),home=posOf(v.player,-1,v.token),started=Date.now();
        captureFX.push({c:v.player,i:v.token,x:victim[0],y:victim[1],home:home,started:started,until:started+3300});
        impactFX={x:victim[0],y:victim[1],started:started,until:started+760,color:COL[c]};
        var attacker=posOf(c,p,i);attackFX={c:c,token:i,x:attacker[0],y:attacker[1],started:started,until:started+620};
        tk[v.player][v.token]=-1;cap=true;
        sfx(c===0?"spear":c===1?"sword":c===2?"blaster":"arrow");
      });
      knockoutText=L==="hi"?"हार! वापस घर जाओ":"CAPTURED!";
      knockoutUntil=Date.now()+1100;
      sfx("cry");
      await sl(3300);if(op!==opToken)return;
    }
  }
  busy=false;
  if(LudoRules.hasWon(tk[c])){win(c);return}
  if(LudoRules.shouldRetainTurn(dv,cap,p===56)){if(cap)flash(t("cap"));begin()}else next()
}

/* drawing */
function posOf(c,p,i){
  if(p<0){var o=YARD[c];return[o[0]+(i%2?4:2),o[1]+(i>1?4:2)]}
  if(p<=50){var q=T[(START[c]+p)%52];return[q[1]+.5,q[0]+.5]}
  if(p<=55){var h=HC[c][p-51];return[h[1]+.5,h[0]+.5]}
  var d=[[-1,0],[0,-1],[1,0],[0,1]][c],f=(i-1.5)*.2;return[7.5+d[0]*.85+(d[1]?f:0),7.5+d[1]*.85+(d[0]?f:0)]}
function draw(){if(!gameOn){requestAnimationFrame(draw);return}
  var s=cv.width/15,x=cx;x.setTransform(1,0,0,1,0,0);x.fillStyle="#F7F1E5";x.fillRect(0,0,cv.width,cv.width);x.save();x.shadowColor="rgba(23,63,128,.12)";x.shadowBlur=s*.18;x.shadowOffsetY=s*.06;x.strokeStyle="#17364B";x.lineWidth=Math.max(2,s*.035);x.strokeRect(s*.025,s*.025,cv.width-s*.05,cv.width-s*.05);x.restore();
  YARD.forEach(function(o,k){var on=act.indexOf(k)>=0,px=o[0]*s,py=o[1]*s;x.globalAlpha=on?1:.24;
    var yard=x.createLinearGradient(px,py,px+6*s,py+6*s);yard.addColorStop(0,COL[k]);yard.addColorStop(1,["#6F071A","#034D28","#092F83","#754000"][k]);x.fillStyle=yard;x.fillRect(px,py,6*s,6*s);
    x.strokeStyle=COL[k];x.lineWidth=Math.max(2,s*.075);x.strokeRect(px+s*.12,py+s*.12,5.76*s,5.76*s);
    x.fillStyle="#F2E9D8";x.fillRect(px+s,py+s,4*s,4*s);x.strokeStyle="rgba(23,54,75,.20)";x.lineWidth=Math.max(1,s*.025);x.strokeRect(px+s,py+s,4*s,4*s);
    for(var i=0;i<4;i++){var hx=(o[0]+(i%2?4:2))*s,hy=(o[1]+(i>1?4:2))*s;
      x.fillStyle="rgba(24,38,59,.10)";x.beginPath();x.arc(hx,hy+s*.035,s*.43,0,Math.PI*2);x.fill();
      var slot=x.createRadialGradient(hx-s*.10,hy-s*.12,s*.04,hx,hy,s*.39);slot.addColorStop(0,"#FFFFFF");slot.addColorStop(1,"#E9EEF5");x.fillStyle=slot;x.beginPath();x.arc(hx,hy,s*.38,0,Math.PI*2);x.fill();
      x.strokeStyle=COL[k];x.lineWidth=Math.max(2,s*.055);x.beginPath();x.arc(hx,hy,s*.38,0,Math.PI*2);x.stroke();
      x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=Math.max(1,s*.025);x.beginPath();x.arc(hx,hy,s*.29,Math.PI*1.08,Math.PI*1.82);x.stroke()
    }
    if(on&&k===cur&&phase!=="over"){x.strokeStyle="#E7AD35";x.lineWidth=s*.16;x.strokeRect(px+s*.10,py+s*.10,5.8*s,5.8*s)}
    x.globalAlpha=1});
  x.lineWidth=1;x.strokeStyle="#18263B";x.font="bold "+(s*.55)+"px sans-serif";x.textAlign="center";x.textBaseline="middle";
  T.forEach(function(q,k){var si=START.indexOf(k),px=q[1]*s,py=q[0]*s;
    if(si>=0){var grad=x.createLinearGradient(px,py,px+s,py+s);grad.addColorStop(0,COL[si]);grad.addColorStop(1,["#6F071A","#034D28","#092F83","#754000"][si]);x.fillStyle=grad}
    else{x.fillStyle=(k%2===0)?"#E8DDC8":"#D8C9AD"}
    x.fillRect(px,py,s,s);x.strokeStyle="#C9BDA8";x.lineWidth=Math.max(1,s*.018);x.strokeRect(px,py,s,s);
    if(SAFE.indexOf(k)>=0){x.fillStyle=si>=0?"#FFFFFF":"#D49A22";x.font="bold "+(s*.52)+"px sans-serif";x.fillText("★",px+s*.5,py+s*.54)}
    if(si>=0){x.beginPath();x.arc(px+s*.5,py+s*.5,s*.12,0,Math.PI*2);x.fillStyle="rgba(255,255,255,.65)";x.fill()}
  });
  HC.forEach(function(a,k){a.forEach(function(q){x.fillStyle=COL[k];x.fillRect(q[1]*s,q[0]*s,s,s);x.strokeRect(q[1]*s,q[0]*s,s,s)})});
  [[[6,6],[6,9]],[[6,6],[9,6]],[[9,6],[9,9]],[[6,9],[9,9]]].forEach(function(e,k){x.fillStyle=COL[k];x.beginPath();x.moveTo(e[0][0]*s,e[0][1]*s);x.lineTo(e[1][0]*s,e[1][1]*s);x.lineTo(7.5*s,7.5*s);x.fill();x.stroke()});
  x.save();var crest=x.createRadialGradient(7.5*s,7.5*s,s*.04,7.5*s,7.5*s,s*.43);crest.addColorStop(0,"#FFF9E9");crest.addColorStop(.72,"#F0C878");crest.addColorStop(1,"#B87932");x.fillStyle=crest;x.beginPath();x.arc(7.5*s,7.5*s,s*.43,0,Math.PI*2);x.fill();x.strokeStyle="#8B6428";x.lineWidth=s*.045;x.stroke();x.fillStyle="#263B56";x.font="bold "+(s*.42)+"px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("★",7.5*s,7.5*s);x.restore();
  var mv=phase==="move"&&human(cur)?opts(cur,dv):[],g={},list=[];
  act.forEach(function(c){for(var i=0;i<4;i++){
    var p=tk[c][i],q=posOf(c,p,i);
    if(activeMove&&activeMove.player===c&&activeMove.token===i){
      var a=posOf(c,activeMove.from,i),b=posOf(c,activeMove.to,i),f=Math.min(1,(Date.now()-activeMove.started)/activeMove.duration);
      f=f*f*(3-2*f);q=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
    }
    var key=q[0]+","+q[1];g[key]=(g[key]||0)+1;list.push({c:c,i:i,q:q,key:key,m:c===cur&&mv.indexOf(i)>=0})
  }});
  var seen={},pulse=.42+.04*Math.sin(Date.now()/150),now=Date.now();
  /* Captured warriors: impact, fall, cry, then walk sadly back to base. */
  if(captureFX&&captureFX.length){
    captureFX=captureFX.filter(function(f){return now<f.until});
    captureFX.forEach(function(f){
      var age=now-f.started,home=f.home,px=f.x,py=f.y,scale=1.02,mood="normal",angle=0,alpha=1;
      if(age<430){var hit=age/430;angle=Math.sin(hit*Math.PI*5)*.20;py-=Math.sin(hit*Math.PI)*.12;scale=1.02+Math.sin(hit*Math.PI)*.12}
      else if(age<1050){var fall=(age-430)/620;angle=Math.PI*.5*(1-fall);mood="hurt";scale=1.02}
      else if(age<1780){mood="cry";angle=.04*Math.sin(now/90)}
      else{
        mood="sad";var walk=Math.min(1,(age-1780)/1500),ease=walk*walk*(3-2*walk);
        px=f.x+(home[0]-f.x)*ease;py=f.y+(home[1]-f.y)*ease;
        angle=.08*Math.sin(now/95);scale=1.02+.035*Math.abs(Math.sin(now/105));
      }
      x.save();x.translate(px*s,py*s);x.rotate(angle);x.globalAlpha=alpha;
      if(age<430){x.strokeStyle="#F4B942";x.lineWidth=s*.055;x.beginPath();x.arc(0,0,s*(.22+age/430*.5),0,Math.PI*2);x.stroke()}
      drawWarrior(x,0,0,s*scale,f.c,false,mood,age>1780?Math.sin(now/85):0);
      if(mood==="cry"||mood==="sad"){
        x.fillStyle="#70C9FF";x.beginPath();x.ellipse(-s*.055,-s*.17,s*.022,s*.07,-.15,0,Math.PI*2);x.ellipse(s*.055,-s*.17,s*.022,s*.07,.15,0,Math.PI*2);x.fill();
        x.strokeStyle="#70C9FF";x.lineWidth=s*.018;x.beginPath();x.moveTo(-s*.055,-s*.12);x.lineTo(-s*.08,-s*.025);x.moveTo(s*.055,-s*.12);x.lineTo(s*.08,-s*.025);x.stroke();
      }
      x.restore();
    });
  }
  if(impactFX&&Date.now()<impactFX.until){var ip=impactFX,age=(Date.now()-ip.started)/760,fade=1-age,rad=s*(.18+age*.92);x.save();x.translate(ip.x*s,ip.y*s);x.globalAlpha=fade;x.strokeStyle=ip.color;x.lineWidth=s*(.10*(1-age)+.025);x.beginPath();x.arc(0,0,rad,0,Math.PI*2);x.stroke();x.strokeStyle="#F4B942";x.lineWidth=s*.045;x.beginPath();x.arc(0,0,rad*.62,0,Math.PI*2);x.stroke();for(var z=0;z<10;z++){var ang=z*Math.PI/5+age*.7,dist=rad*(.72+(z%3)*.12),len=s*(.12*(1-age)+.025);x.beginPath();x.moveTo(Math.cos(ang)*dist,Math.sin(ang)*dist);x.lineTo(Math.cos(ang)*(dist+len),Math.sin(ang)*(dist+len));x.stroke()}x.fillStyle="#F4B942";x.beginPath();x.arc(0,0,s*(.10*(1-age)+.015),0,Math.PI*2);x.fill();x.restore()}
  list.forEach(function(e){if(captureFX&&captureFX.some(function(f){return f.c===e.c&&f.i===e.i})&&now<captureFX.find(function(f){return f.c===e.c&&f.i===e.i}).until)return;if(attackFX&&Date.now()<attackFX.until&&e.c===attackFX.c&&e.i===attackFX.token)return;var n=g[e.key],k=seen[e.key]=(seen[e.key]||0)+1,px=e.q[0]+(n>1?(k-1-(n-1)/2)*.28:0),py=e.q[1],r=n>1?.27:.34;
    if(e.m){x.beginPath();x.arc(px*s,py*s,s*pulse,0,7);x.strokeStyle="#E7AD35";x.lineWidth=s*.12;x.stroke()}
    var walking=activeMove&&activeMove.player===e.c&&activeMove.token===e.i;var celebrating=phase==="over"&&e.c===lastWin;var walkPhase=walking?Math.sin(now/48):celebrating?Math.sin(now/72)*1.35:0;var idleBob=walking?Math.abs(walkPhase)*s*.045:celebrating?Math.abs(Math.sin(now/72))*s*.10:Math.sin(now/330+e.c*1.7+e.i*.9)*s*.018;drawWarrior(x,px*s,py*s+idleBob,s*(celebrating?1.08:1.02),e.c,e.m,celebrating?"happy":"normal",walkPhase);
  });
  if(attackFX&&Date.now()<attackFX.until){var ap=attackFX,progress=(Date.now()-ap.started)/620,dir=ap.c===0?1:ap.c===1?-1:ap.c===2?1:-1;x.save();x.translate(ap.x*s+Math.sin(progress*Math.PI)*dir*s*.42,ap.y*s-Math.sin(progress*Math.PI)*s*.10);x.rotate((1-progress)*dir*.16);drawWarrior(x,0,0,s*.78,ap.c,true);x.restore()}
  if(Date.now()<knockoutUntil){var u=(knockoutUntil-Date.now())/1500;x.save();x.globalAlpha=Math.min(1,u*2);x.fillStyle="rgba(255,255,255,.94)";x.fillRect(cv.width*.10,cv.height*.36,cv.width*.80,cv.height*.25);x.fillStyle="#263B56";x.textAlign="center";x.font="bold "+(s*(.82+.16*Math.sin(Date.now()/65)))+"px sans-serif";x.fillText(knockoutText,cv.width/2,cv.height*.51);x.font="bold "+(s*.34)+"px sans-serif";x.fillText("OUCH! 😂 BOING!",cv.width/2,cv.height*.57);x.restore()}
  requestAnimationFrame(draw)}
function roundedRectPath(ctx,x,y,w,h,r){
  r=Math.max(0,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);
  ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}
function drawWarrior(x,cx0,cy0,z,c,active,mood,walkPhase){
  /* Four individually designed chibi warriors; red preserves the original reference look. */
  var skin=["#E9AE83","#B97854","#C98762","#F0BE91"][c];
  var hair=["#30211D","#241B18","#17191E","#38251F"][c];
  var shirt=["#34312E","#246B48","#244D83","#9A6A20"][c];
  var pants=["#3A2922","#263A30","#202A3A","#59432C"][c];
  var shoe="#171615";
  x.save();x.translate(cx0,cy0);var stride=walkPhase||0;if(stride){x.rotate(stride*.075);x.translate(0,-Math.abs(stride)*z*.025)}
  x.fillStyle="rgba(25,20,18,.20)";x.beginPath();x.ellipse(0,z*.47,z*.29,z*.07,0,0,Math.PI*2);x.fill();
  x.fillStyle=COL[c];x.beginPath();x.ellipse(0,z*.445,z*.27,z*.065,0,0,Math.PI*2);x.fill();
  /* Independently animated legs and boots: alternating stride while walking. */
  var legSwing=stride*.17,legLift=Math.abs(stride)*.035;
  x.fillStyle=pants;
  x.save();x.translate(-z*.085,z*.12);x.rotate(legSwing);
  x.beginPath();x.moveTo(-z*.065,0);x.lineTo(z*.065,0);x.lineTo(z*.075,z*.27);x.lineTo(z*.025,z*.32);x.lineTo(-z*.07,z*.27);x.closePath();x.fill();
  x.fillStyle=shoe;x.beginPath();x.ellipse(-z*.005,z*.30-legLift,z*.105,z*.052,-.10,0,Math.PI*2);x.fill();x.restore();
  x.save();x.translate(z*.085,z*.12);x.rotate(-legSwing);
  x.fillStyle=pants;x.beginPath();x.moveTo(-z*.065,0);x.lineTo(z*.065,0);x.lineTo(z*.07,z*.27);x.lineTo(-z*.025,z*.32);x.lineTo(-z*.075,z*.27);x.closePath();x.fill();
  x.fillStyle=shoe;x.beginPath();x.ellipse(z*.005,z*.30-legLift,z*.105,z*.052,.10,0,Math.PI*2);x.fill();x.restore();
  /* Team-specific outfit shapes */
  x.fillStyle=shirt;x.beginPath();
  if(c===0){x.moveTo(-z*.16,-z*.02);x.lineTo(z*.16,-z*.02);x.lineTo(z*.23,z*.34);x.quadraticCurveTo(0,z*.39,-z*.23,z*.34);x.closePath()}
  else if(c===1){x.moveTo(-z*.17,-z*.02);x.lineTo(z*.17,-z*.02);x.lineTo(z*.22,z*.34);x.lineTo(-z*.22,z*.34);x.closePath()}
  else if(c===2){x.moveTo(-z*.18,-z*.02);x.lineTo(z*.18,-z*.02);x.lineTo(z*.25,z*.34);x.lineTo(-z*.25,z*.34);x.closePath()}
  else{x.moveTo(-z*.16,-z*.02);x.lineTo(z*.16,-z*.02);x.lineTo(z*.20,z*.34);x.lineTo(-z*.20,z*.34);x.closePath()}
  var armourGrad=x.createLinearGradient(-z*.22,-z*.02,z*.22,z*.34);armourGrad.addColorStop(0,"rgba(255,255,255,.42)");armourGrad.addColorStop(.45,shirt);armourGrad.addColorStop(1,"rgba(0,0,0,.28)");
  x.fillStyle=armourGrad;x.fill();
  /* Raised shoulder guards and sculpted chest armour */
  x.fillStyle="rgba(255,255,255,.20)";x.beginPath();x.ellipse(-z*.17,z*.015,z*.075,z*.055,-.35,0,Math.PI*2);x.ellipse(z*.17,z*.015,z*.075,z*.055,.35,0,Math.PI*2);x.fill();
  x.fillStyle="rgba(0,0,0,.20)";x.beginPath();x.ellipse(-z*.12,z*.31,z*.055,z*.035,0,0,Math.PI*2);x.ellipse(z*.12,z*.31,z*.055,z*.035,0,0,Math.PI*2);x.fill();
  if(c===0){x.fillStyle="#B88A45";x.strokeStyle="#F0D38B";x.lineWidth=z*.018;x.beginPath();x.moveTo(0,z*.045);x.lineTo(z*.105,z*.105);x.lineTo(z*.075,z*.235);x.lineTo(0,z*.285);x.lineTo(-z*.075,z*.235);x.lineTo(-z*.105,z*.105);x.closePath();x.fill();x.stroke();x.fillStyle="#34312E";x.fillRect(-z*.018,z*.10,z*.036,z*.10)}
  else if(c===1){x.strokeStyle="#D7E9D9";x.lineWidth=z*.035;x.beginPath();x.moveTo(-z*.13,z*.04);x.lineTo(z*.13,z*.27);x.moveTo(z*.13,z*.04);x.lineTo(-z*.13,z*.27);x.stroke();x.fillStyle="#E3C46C";x.beginPath();x.arc(0,z*.16,z*.045,0,Math.PI*2);x.fill()}
  else if(c===2){x.fillStyle="#193A60";x.strokeStyle="#79D5FF";x.lineWidth=z*.018;roundedRectPath(x,-z*.13,z*.055,z*.26,z*.20,z*.045);x.fill();x.stroke();x.fillStyle="#7EE1FF";x.fillRect(-z*.09,z*.12,z*.18,z*.025)}
  else{x.strokeStyle="#E9C778";x.lineWidth=z*.045;x.beginPath();x.moveTo(-z*.13,z*.08);x.lineTo(z*.13,z*.25);x.stroke();x.fillStyle="#F6D98D";x.beginPath();x.arc(0,z*.16,z*.055,0,Math.PI*2);x.fill();x.fillStyle="#6A4828";x.fillRect(-z*.17,z*.28,z*.34,z*.035)}
  /* Distinct costume details */
  if(c===1){x.strokeStyle="#D7E9D9";x.lineWidth=z*.025;x.beginPath();x.moveTo(-z*.12,z*.02);x.lineTo(0,z*.29);x.lineTo(z*.12,z*.02);x.stroke();x.fillStyle="#D5B15B";x.fillRect(-z*.035,z*.05,z*.07,z*.08)}
  if(c===2){x.fillStyle="#6EC5FF";x.fillRect(-z*.19,z*.04,z*.045,z*.22);x.fillRect(z*.145,z*.04,z*.045,z*.22);x.strokeStyle="#A7DDF8";x.lineWidth=z*.018;x.beginPath();x.moveTo(-z*.10,z*.02);x.lineTo(z*.10,z*.02);x.stroke()}
  if(c===3){x.strokeStyle="#E8C77A";x.lineWidth=z*.025;x.beginPath();x.moveTo(-z*.12,z*.06);x.lineTo(z*.12,z*.06);x.moveTo(-z*.10,z*.25);x.lineTo(z*.10,z*.25);x.stroke();x.fillStyle="#E8C77A";x.fillRect(-z*.035,z*.08,z*.07,z*.10)}
  /* Head, neck and ears */
  var faceGrad=x.createLinearGradient(-z*.18,-z*.36,z*.18,z*.10);faceGrad.addColorStop(0,"#FFF0DA");faceGrad.addColorStop(.48,skin);faceGrad.addColorStop(1,"rgba(54,29,22,.42)");
  x.fillStyle=faceGrad;x.fillRect(-z*.055,-z*.235,z*.11,z*.12);
  x.beginPath();x.ellipse(-z*.178,-z*.13,z*.055,z*.09,0,0,Math.PI*2);x.ellipse(z*.178,-z*.13,z*.055,z*.09,0,0,Math.PI*2);x.ellipse(0,-z*.205,z*.205,z*.245,0,0,Math.PI*2);x.fill();
  x.fillStyle="rgba(255,255,255,.20)";x.beginPath();x.ellipse(-z*.075,-z*.285,z*.075,z*.045,-.35,0,Math.PI*2);x.fill();
  /* Hair silhouettes: spiky red, swept green, high-fade blue, side-part yellow */
  x.fillStyle=hair;x.beginPath();
  if(c===0){x.moveTo(-z*.20,-z*.18);x.lineTo(-z*.21,-z*.31);x.lineTo(-z*.15,-z*.27);x.lineTo(-z*.12,-z*.37);x.lineTo(-z*.06,-z*.30);x.lineTo(0,-z*.39);x.lineTo(z*.06,-z*.30);x.lineTo(z*.13,-z*.36);x.lineTo(z*.15,-z*.28);x.lineTo(z*.21,-z*.32);x.lineTo(z*.20,-z*.16)}
  else if(c===1){x.moveTo(-z*.20,-z*.17);x.quadraticCurveTo(-z*.27,-z*.40,-z*.08,-z*.34);x.quadraticCurveTo(z*.10,-z*.43,z*.20,-z*.22);x.quadraticCurveTo(z*.07,-z*.29,-z*.03,-z*.25);x.quadraticCurveTo(-z*.13,-z*.21,-z*.20,-z*.17)}
  else if(c===2){x.moveTo(-z*.20,-z*.17);x.lineTo(-z*.20,-z*.30);x.lineTo(-z*.12,-z*.28);x.lineTo(-z*.07,-z*.42);x.lineTo(z*.01,-z*.31);x.lineTo(z*.10,-z*.39);x.lineTo(z*.16,-z*.28);x.lineTo(z*.21,-z*.31);x.lineTo(z*.20,-z*.16)}
  else{x.moveTo(-z*.20,-z*.17);x.quadraticCurveTo(-z*.22,-z*.36,-z*.04,-z*.35);x.quadraticCurveTo(z*.12,-z*.42,z*.20,-z*.24);x.lineTo(z*.08,-z*.26);x.quadraticCurveTo(-z*.04,-z*.23,-z*.20,-z*.17)}
  x.closePath();x.fill();
  if(c===1){x.strokeStyle="#54A879";x.lineWidth=z*.035;x.beginPath();x.moveTo(-z*.18,-z*.29);x.quadraticCurveTo(0,-z*.37,z*.18,-z*.25);x.stroke()}
  if(c===2){x.fillStyle="#8EDBFF";x.strokeStyle="#26384B";x.lineWidth=z*.018;roundedRectPath(x,-z*.14,-z*.30,z*.28,z*.07,z*.025);x.fill();x.stroke()}
  if(c===3){x.fillStyle=hair;x.beginPath();x.ellipse(z*.19,-z*.19,z*.09,z*.15,.25,0,Math.PI*2);x.fill();x.strokeStyle="#D7A83C";x.lineWidth=z*.025;x.beginPath();x.arc(z*.13,-z*.29,z*.045,0,Math.PI*2);x.stroke()}
  /* Angry brows, expressive eyes, nose and determined mouth */
  x.strokeStyle="#241915";x.lineWidth=z*.035;x.lineCap="round";x.beginPath();x.moveTo(-z*.145,-z*.225);x.lineTo(-z*.045,-z*.195);x.moveTo(z*.145,-z*.225);x.lineTo(z*.045,-z*.195);x.stroke();
  x.fillStyle="#FFF7EA";x.beginPath();x.ellipse(-z*.082,-z*.155,z*.064,z*.075,0,0,Math.PI*2);x.ellipse(z*.082,-z*.155,z*.064,z*.075,0,0,Math.PI*2);x.fill();
  x.fillStyle="#241915";x.beginPath();x.arc(-z*.07,-z*.15,z*.034,0,Math.PI*2);x.arc(z*.07,-z*.15,z*.034,0,Math.PI*2);x.fill();
  x.fillStyle="#fff";x.beginPath();x.arc(-z*.08,-z*.17,z*.012,0,Math.PI*2);x.arc(z*.06,-z*.17,z*.012,0,Math.PI*2);x.fill();
  x.strokeStyle="#713E32";x.lineWidth=z*.018;x.beginPath();
  if(mood==="cry"||mood==="sad"){x.moveTo(-z*.075,z*.005);x.quadraticCurveTo(0,-z*.075,z*.075,z*.005)}
  else if(mood==="happy"){x.moveTo(-z*.075,-z*.005);x.quadraticCurveTo(0,z*.095,z*.075,-z*.005)}
  else{x.moveTo(-z*.07,-z*.005);x.quadraticCurveTo(0,-z*.045,z*.07,-z*.005)}x.stroke();
  /* Arms: one hand grips the weapon, the other rests across the chest */
  x.strokeStyle=skin;x.lineWidth=z*.075;x.lineCap="round";x.beginPath();
  if(mood==="happy"){
    var cheer=Math.sin(Date.now()/95)*z*.035;
    x.moveTo(-z*.17,z*.035);x.quadraticCurveTo(-z*.31,-z*.12+cheer,-z*.25,-z*.36+cheer);
    x.moveTo(z*.16,z*.045);x.quadraticCurveTo(z*.31,-z*.12-cheer,z*.25,-z*.36-cheer);
  }else{
    x.moveTo(-z*.17,z*.035);x.quadraticCurveTo(-z*.10-stride*z*.045,z*.16,z*.10-stride*z*.045,z*.18);
    x.moveTo(z*.16,z*.045);x.quadraticCurveTo(z*.22+stride*z*.045,z*.13,z*.27+stride*z*.045,z*.16);
  }x.stroke();
  /* Weapon held in the right hand; it follows the warrior's arm during each step. */
  x.save();x.lineCap="round";x.lineJoin="round";
  var weaponSwing=mood==="happy"?Math.sin(Date.now()/90)*.16:stride*.24;
  x.translate(z*.27,z*.16);x.rotate(weaponSwing);x.translate(-z*.27,-z*.16);
  if(c===0){
    x.strokeStyle="#70472B";x.lineWidth=z*.035;x.beginPath();x.moveTo(z*.27,z*.16);x.lineTo(z*.34,-z*.40);x.stroke();
    x.fillStyle="#DCE2E8";x.strokeStyle="#8A929C";x.lineWidth=z*.012;x.beginPath();x.moveTo(z*.34,-z*.46);x.lineTo(z*.29,-z*.34);x.lineTo(z*.39,-z*.36);x.closePath();x.fill();x.stroke();
  }else if(c===1){
    x.strokeStyle="#754A2B";x.lineWidth=z*.05;x.beginPath();x.moveTo(z*.27,z*.16);x.lineTo(z*.32,z*.04);x.stroke();
    x.strokeStyle="#E1EDF2";x.lineWidth=z*.055;x.beginPath();x.moveTo(z*.32,z*.04);x.lineTo(z*.42,-z*.36);x.stroke();
    x.strokeStyle="#C9A04D";x.lineWidth=z*.035;x.beginPath();x.moveTo(z*.25,z*.10);x.lineTo(z*.38,z*.14);x.stroke();
  }else if(c===2){
    x.fillStyle="#344A63";x.strokeStyle="#172B43";x.lineWidth=z*.012;roundedRectPath(x,z*.24,z*.075,z*.23,z*.10,z*.025);x.fill();x.stroke();
    x.fillStyle="#6EC5FF";x.fillRect(z*.40,z*.06,z*.10,z*.05);x.fillStyle="#E9D36B";x.beginPath();x.arc(z*.43,z*.12,z*.018,0,Math.PI*2);x.fill();
  }else{
    x.strokeStyle="#70492D";x.lineWidth=z*.035;x.beginPath();x.moveTo(z*.30,-z*.35);x.quadraticCurveTo(z*.52,-z*.20,z*.46,-z*.04);x.quadraticCurveTo(z*.52,z*.13,z*.30,z*.23);x.stroke();
    x.strokeStyle="#D7B078";x.lineWidth=z*.012;x.beginPath();x.moveTo(z*.30,-z*.35);x.lineTo(z*.30,z*.23);x.stroke();
    x.strokeStyle="#E9DDC9";x.lineWidth=z*.009;x.beginPath();x.moveTo(z*.30,-z*.35);x.lineTo(z*.30,z*.23);x.stroke();
    x.strokeStyle="#A87945";x.lineWidth=z*.014;x.beginPath();x.moveTo(z*.27,-z*.05);x.lineTo(z*.51,-z*.05);x.stroke();
    x.fillStyle="#D7E0E7";x.beginPath();x.moveTo(z*.53,-z*.05);x.lineTo(z*.48,-z*.075);x.lineTo(z*.48,-z*.025);x.closePath();x.fill();
  }
  x.restore();
  if(active){x.shadowColor=COL[c];x.shadowBlur=z*.22;x.strokeStyle=COL[c];x.lineWidth=z*.025;x.beginPath();x.arc(0,z*.445,z*.30,0,Math.PI*2);x.stroke()}
  x.restore();
}

function renderHeroPreview(){
  var canvas=$("heroes");if(!canvas)return;
  var d=Math.min(2,window.devicePixelRatio||1),w=480,h=142;
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  var g=canvas.getContext("2d");g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  var names=L==="hi"?["लाल","हरा","नीला","पीला"]:["RED","GREEN","BLUE","YELLOW"];
  for(var c=0;c<4;c++){
    drawWarrior(g,60+c*120,64,48,c,false);
    g.fillStyle=COL[c];g.font="bold 13px sans-serif";g.textAlign="center";g.textBaseline="middle";
    g.fillText(names[c],60+c*120,130);
  }
}

function rs(){var w=Math.max(160,window.innerWidth||document.documentElement.clientWidth),h=Math.max(160,window.innerHeight||document.documentElement.clientHeight),d=Math.min(2,window.devicePixelRatio||1),land=w>h,usable=land?Math.min(h-130,w-260):Math.min(w-112,h-390),size=Math.max(160,Math.floor(usable));cv.style.width=size+"px";cv.style.height=size+"px";cv.width=Math.floor(size*d);cv.height=Math.floor(size*d)}
cv.addEventListener("pointerdown",function(ev){
  if(phase!=="move"||!human(cur)||busy||paused)return;
  var r=cv.getBoundingClientRect(),u=(ev.clientX-r.left)/r.width*15,v=(ev.clientY-r.top)/r.height*15,m=opts(cur,dv),best=-1,bd=.7;
  m.forEach(function(i){var q=posOf(cur,tk[cur][i],i),d=Math.hypot(q[0]-u,q[1]-v);if(d<bd){bd=d;best=i}});
  if(best>=0)move(best)});
die.setAttribute("role","button");die.setAttribute("tabindex","0");die.addEventListener("pointerdown",function(){if(human(cur)&&!paused)roll()});die.addEventListener("keydown",function(ev){if((ev.key==="Enter"||ev.key===" ")&&human(cur)&&!paused){ev.preventDefault();roll()}});
if(dicebar){for(var pc=0;pc<4;pc++){var db=document.createElement("button");db.className="dice-player";db.dataset.player=pc;db.innerHTML="<span class='pip'>"+dieFace(5)+"</span><span>"+CN.en[pc]+"</span>";db.addEventListener("click",function(){if(+this.dataset.player===cur)roll()});dicebar.appendChild(db)}}

/* ===== storage / sound / screens ===== */
var ST={n:4,mode:"ai",played:0,won:0,lost:0,sound:true};
try{var _s=JSON.parse(localStorage.getItem("lw_st")||"{}");for(var k0 in _s)ST[k0]=_s[k0]}catch(e){}
N=ST.n===2?2:4;MODE=ST.mode==="local"?"local":"ai";
function svSt(){try{localStorage.setItem("lw_st",JSON.stringify(ST))}catch(e){}}
function svGame(){try{if(phase==="over")localStorage.removeItem("lw_g");else localStorage.setItem("lw_g",JSON.stringify({N:N,MODE:MODE,act:act,tk:tk,cur:cur,phase:phase==="anim"?"move":phase,dv:dv,sixes:sixes}))}catch(e){}}
function ldGame(){try{var g=JSON.parse(localStorage.getItem("lw_g"));if(LudoRules.isValidSnapshot(g))return g;localStorage.removeItem("lw_g")}catch(e){try{localStorage.removeItem("lw_g")}catch(ignore){}}return null}
var AC=null;
var arenaBgm=null;
function startArenaBgm(){if(!ST.sound)return;try{if(!arenaBgm){arenaBgm=new Audio("assets/arena-theme.wav");arenaBgm.loop=true;arenaBgm.volume=0.24}var p=arenaBgm.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function stopArenaBgm(){if(arenaBgm)arenaBgm.pause()}
function sfx(k){if(!ST.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();
  var P={tick:[[700,.04,"square",.05]],step:[[420,.06,"triangle",.12]],click:[[600,.05,"square",.06]],cap:[[260,.10,"sawtooth",.15],[140,.18,"triangle",.15],[520,.07,"square",.1],[760,.10,"triangle",.1],[620,.09,"triangle",.10],[820,.10,"triangle",.10],[590,.09,"triangle",.10],[790,.12,"triangle",.10]],
  roll:[[420,.045,"square",.06],[560,.045,"square",.07],[720,.06,"triangle",.08],[520,.07,"triangle",.07]],
  spear:[[240,.07,"triangle",.10],[680,.09,"triangle",.10],[180,.12,"square",.08]],sword:[[920,.06,"triangle",.09],[560,.10,"sine",.10],[220,.12,"triangle",.10]],blaster:[[190,.08,"sawtooth",.08],[440,.07,"square",.08],[130,.14,"triangle",.10]],arrow:[[880,.05,"triangle",.08],[620,.07,"sine",.08],[260,.12,"triangle",.10]],home:[[520,.07,"triangle",.08],[390,.10,"triangle",.10],[260,.16,"sine",.08]],
  laugh:[[620,.08,"square",.06],[780,.08,"square",.07],[560,.10,"square",.07],[760,.08,"square",.07],[520,.12,"triangle",.06],[700,.08,"square",.07],[480,.14,"triangle",.06]],
  happy:[[523,.09,"triangle",.10],[659,.09,"triangle",.10],[784,.14,"sine",.10],[988,.18,"sine",.08]],
  intro:[[392,.12,"sine",.07],[523,.12,"triangle",.09],[659,.16,"triangle",.09],[784,.24,"sine",.08]],
  cry:[[440,.16,"sine",.08],[370,.20,"sine",.09],[294,.24,"triangle",.08],[247,.30,"sine",.07]],
  win:[[523,.15],[659,.15],[784,.15],[1047,.35]],lose:[[330,.2],[262,.2],[196,.4]]}[k]||[],t0=AC.currentTime,gap=k==="cap"?.1:.16;
  P.forEach(function(n,i){var o=AC.createOscillator(),g=AC.createGain(),s=t0+i*gap;o.type=n[2]||"triangle";o.frequency.value=n[0];
    g.gain.setValueAtTime(n[3]||.15,s);g.gain.exponentialRampToValueAtTime(.001,s+n[1]);o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+n[1]+.02)})}catch(e){}}
var paused=false,gameOn=false,lastWin=-1,deferred=null,knockoutUntil=0,knockoutText="",captureFX=[],attackFX=null,impactFX=null;
var introPlayed=false;
function playOpeningSound(){if(introPlayed||!ST.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended"){AC.resume().then(function(){if(!introPlayed&&ST.sound){introPlayed=true;sfx("intro");startArenaBgm()}}).catch(function(){});return}introPlayed=true;sfx("intro");startArenaBgm()}catch(e){}}
// Browsers block autoplay until a user gesture; play the opening sting on first allowed interaction.
window.addEventListener("pointerdown",playOpeningSound,{once:true,capture:true});
window.addEventListener("keydown",playOpeningSound,{once:true,capture:true});
window.addEventListener("load",function(){playOpeningSound()},{once:true});
function begin(){phase="roll";dv=0;busy=false;setDie(0);svGame();ui();if(paused)return;if(!human(cur)){var scheduled=opToken;setTimeout(function(){if(scheduled===opToken&&!paused)roll()},800)}}
function newGame(){activeMove=null;opToken++;act=LudoRules.activePlayers(N);tk=[[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];cur=act[0];sixes=0;busy=false;note="";paused=false;lastWin=-1;ST.played++;svSt();begin()}
function win(c){phase="over";lastWin=c;svGame();var lose=MODE==="ai"&&c!==0;if(lose)ST.lost++;else ST.won++;svSt();sfx(lose?"lose":"win");showResult()}
function showResult(){var c=lastWin,lose=MODE==="ai"&&c!==0;$("mt").textContent=MODE==="ai"?(lose?t("lose",c):t("youwin")):t("won",c);$("mt").style.color=lose?"#E76F61":"#31BFA7";$("modal").classList.add("on")}
function stats(){$("stats").textContent=t("played")+": "+ST.played+"  ·  "+t("wonl")+": "+ST.won+"  ·  "+t("lostl")+": "+ST.lost}
function showHome(){if(phase==="anim"&&activeMove&&tk===activeMove.state){tk[activeMove.player][activeMove.token]=activeMove.start;phase="move"}activeMove=null;captureFX=[];opToken++;busy=false;paused=true;gameOn=false;svGame();$("modal").classList.remove("on");$("pm").classList.remove("on");$("home").classList.remove("hide");$("app").classList.add("hide");$("cont").classList.toggle("hide",!ldGame());stats()}
function showGame(){paused=false;gameOn=true;$("pm").classList.remove("on");$("home").classList.add("hide");$("app").classList.remove("hide");requestAnimationFrame(function(){rs();requestAnimationFrame(rs)})}
var pausedPhase="roll",activeMove=null;
function pauseGame(){if(!gameOn||phase==="over")return;pausedPhase=phase==="anim"?"move":phase;if(phase==="anim"&&activeMove&&tk===activeMove.state){tk[activeMove.player][activeMove.token]=activeMove.start;phase="move"}activeMove=null;captureFX=[];opToken++;busy=false;paused=true;gameOn=false;svGame();$("pm").classList.add("on")}
function resumeGame(){if(!$("pm").classList.contains("on"))return;$("pm").classList.remove("on");showGame();phase=pausedPhase;ui();if(phase==="roll"&&!human(cur)){var scheduled=opToken;setTimeout(function(){if(scheduled===opToken&&!paused)roll()},500)}else if(phase==="move"&&!human(cur)){var scheduledMove=opToken;setTimeout(function(){if(scheduledMove===opToken&&!paused&&phase==="move")move(pick(opts(cur,dv)))},500)}}

/* ===== menu + language ===== */
function sync(){document.querySelectorAll("[data-n]").forEach(function(b){b.classList.toggle("sel",+b.dataset.n===N)});
  document.querySelectorAll("[data-m]").forEach(function(b){b.classList.toggle("sel",b.dataset.m===MODE)})}
function lang(){document.documentElement.lang=L;document.querySelectorAll("[data-i]").forEach(function(n){n.textContent=S[L][n.dataset.i]});
  $("lb").textContent=L==="en"?"हिन्दी":"English";$("snd").textContent=t("sound")+": "+t(ST.sound?"on":"off");$("mb").textContent=ST.sound?"🔊":"🔇";
  if(dicebar)dicebar.querySelectorAll("button").forEach(function(b){var c=+b.dataset.player;b.innerHTML="<span class='pip'>"+String.fromCharCode(c===cur&&dv?0x267F+dv:0x2684)+"</span><span>"+CN[L][c]+"</span>"})
  renderHeroPreview();stats();if(phase==="over"&&lastWin>=0&&$("modal").classList.contains("on"))showResult();ui()}
document.querySelectorAll("[data-n]").forEach(function(b){b.onclick=function(){N=+b.dataset.n;sync()}});
document.querySelectorAll("[data-m]").forEach(function(b){b.onclick=function(){MODE=b.dataset.m;sync()}});
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("button,[role=button],[data-n],[data-m]"))sfx("click")});
$("play").onclick=function(){ST.n=N;ST.mode=MODE;svSt();showGame();newGame()};
$("cont").onclick=function(){var g=ldGame();if(!g)return;N=g.N;MODE=g.MODE;act=g.act;tk=g.tk;cur=g.cur;sixes=Number.isInteger(g.sixes)?g.sixes:0;dv=Number.isInteger(g.dv)?g.dv:0;phase=g.phase==="move"&&Number.isInteger(g.dv)&&g.dv>=1&&g.dv<=6&&opts(cur,g.dv).length?"move":"roll";busy=false;note="";showGame();setDie(phase==="move"?dv:0);ui();if(phase==="roll"&&!human(cur)){var scheduled=opToken;setTimeout(function(){if(scheduled===opToken&&!paused)roll()},500)}else if(phase==="move"&&!human(cur)){var scheduledMove=opToken;setTimeout(function(){if(scheduledMove===opToken&&!paused&&phase==="move")move(pick(opts(cur,dv)))},500)}};
$("go").onclick=function(){$("modal").classList.remove("on");newGame()};
$("pb").onclick=pauseGame;$("resume").onclick=resumeGame;$("phome").onclick=showHome;
$("prst").onclick=function(){$("pm").classList.remove("on");newGame()};
$("psettings").onclick=function(){$("pm").classList.remove("on");$("sm").classList.add("on")};
document.addEventListener("keydown",function(ev){
  if(ev.key!=="Escape"&&ev.key!=="Backspace")return;
  if($("sm").classList.contains("on")){$("sx").click();ev.preventDefault();return}
  if($("help").classList.contains("on")){$("helpclose").click();ev.preventDefault();return}
  if($("modal").classList.contains("on")){$("hm").click();ev.preventDefault();return}
  if($("pm").classList.contains("on")){$("phome").click();ev.preventDefault();return}
  if(gameOn&&phase!=="over"){pauseGame();ev.preventDefault()}
});
document.addEventListener("visibilitychange",function(){
  if(document.hidden&&gameOn&&phase!=="over")pauseGame();
});

$("hm").onclick=showHome;$("nb").onclick=showHome;
$("sb").onclick=function(){$("sm").classList.add("on")};$("sx").onclick=function(){$("sm").classList.remove("on")};
$("helpbtn").onclick=function(){$("help").classList.add("on")};$("helpclose").onclick=function(){$("help").classList.remove("on")};
$("lb").onclick=function(){L=L==="en"?"hi":"en";try{localStorage.setItem("lw",L)}catch(e){}lang()};
function tgl(){ST.sound=!ST.sound;svSt();lang();if(ST.sound){sfx("click");if(introPlayed)startArenaBgm()}else stopArenaBgm()}
$("snd").onclick=tgl;$("mb").onclick=tgl;
$("rst").onclick=function(){ST.played=ST.won=ST.lost=0;svSt();try{localStorage.removeItem("lw_g")}catch(e){}$("cont").classList.add("hide");stats()};
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;$("inst").classList.remove("hide")});
$("inst").onclick=function(){if(deferred){deferred.prompt();deferred=null;$("inst").classList.add("hide")}};
window.addEventListener("resize",function(){rs();renderHeroPreview()});
if("serviceWorker" in navigator&&location.protocol.indexOf("http")===0)window.addEventListener("load",function(){navigator.serviceWorker.register("service-worker.js").catch(function(){})});
rs();sync();lang();renderHeroPreview();showHome();requestAnimationFrame(draw);
