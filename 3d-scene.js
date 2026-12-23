import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

(() => {
  const host = document.getElementById("bw");
  const legacy = document.getElementById("cv");
  if (!host || !window.LW3D) return;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#081522");
  scene.fog = new THREE.Fog("#081522", 25, 48);
  const camera = new THREE.OrthographicCamera(-8.6, 8.6, 8.6, -8.6, .1, 100);
  camera.position.set(0, 18, 22);
  camera.lookAt(0, 0, 0);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.id = "arena3d";
  renderer.domElement.setAttribute("aria-label", "Interactive 3D Ludo Wars board");

  scene.add(new THREE.HemisphereLight(0xb8d8f3, 0x182333, 2.05));
  const key = new THREE.DirectionalLight(0xffe2b0, 3.2);
  key.position.set(-7, 17, 10); key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.camera.left = -12; key.shadow.camera.right = 12;
  key.shadow.camera.top = 12; key.shadow.camera.bottom = -12;
  key.shadow.bias = -.00025; scene.add(key);
  const rim = new THREE.DirectionalLight(0x5ba8ff, 1.2);
  rim.position.set(9, 8, -9); scene.add(rim);

  const root = new THREE.Group(); scene.add(root);
  const board = new THREE.Group(); root.add(board);
  const pieces = new THREE.Group(); root.add(pieces);
  const fx = new THREE.Group(); root.add(fx);
  const COLORS = [0xd91532,0x079447,0x145bd7,0xf0a000];
  const DARK = [0x741126,0x075b31,0x123f91,0x94600a];
  const START=[0,13,39,26], SAFE=[0,8,13,21,26,34,39,47];
  const T=[];
  function seg(r,c,dr,dc,n){for(let i=0;i<n;i++)T.push([r+dr*i,c+dc*i]);}
  seg(6,1,0,1,5);seg(5,6,-1,0,6);seg(0,7,0,1,2);seg(1,8,1,0,5);seg(6,9,0,1,6);seg(7,14,1,0,2);
  seg(8,13,0,-1,5);seg(9,8,1,0,6);seg(14,7,0,-1,2);seg(13,6,-1,0,5);seg(8,5,0,-1,6);seg(7,0,-1,0,2);
  const HC=[[],[],[],[]];for(let i=0;i<5;i++){HC[0].push([7,1+i]);HC[1].push([1+i,7]);HC[2].push([13-i,7]);HC[3].push([7,13-i]);}
  const YARD=[[0,0],[0,9],[9,0],[9,9]];
  const mat=(color,roughness=.62,metalness=.04)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const box=(w,h,d,m,x,y,z,parent=board)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
  const tileMats=[0,1,2,3].map(c=>mat(COLORS[c],.35));
  const cream=mat(0xf5eddd,.48), pathA=mat(0xe6d9c1), pathB=mat(0xd6c5a7), gold=mat(0xe9b95f,.3,.55);
  const dark=mat(0x17283a,.38,.3);
  box(15.5,.55,15.5,dark,0,-.42,0);
  box(15.25,.12,15.25,mat(0x243e52,.42,.25),0,-.12,0);
  // Four raised home platforms, each with four sculpted token sockets.
  YARD.forEach((o,c)=>{
    const cx=o[1]-4.5, cz=o[0]-4.5;
    box(6,.32,6,tileMats[c],cx,.08,cz);
    box(5.35,.10,5.35,mat(0xf5ead7),cx,.29,cz);
    box(4.9,.045,4.9,mat(0xe4d7c3),cx,.36,cz);
    const trim= new THREE.Mesh(new THREE.BoxGeometry(5.85,.12,5.85),new THREE.MeshStandardMaterial({color:COLORS[c],metalness:.35,roughness:.32}));
    trim.position.set(cx,.27,cz);board.add(trim);
    box(5.55,.06,5.55,mat(0xf0e6d4),cx,.35,cz);
    for(let i=0;i<4;i++){
      const hx=o[1]+(i%2?4:2)-7.5, hz=o[0]+(i>1?4:2)-7.5;
      const ring=new THREE.Mesh(new THREE.CylinderGeometry(.68,.72,.12,40),mat(COLORS[c],.28,.42));
      ring.position.set(hx,.48,hz);ring.castShadow=true;board.add(ring);
      const inset=new THREE.Mesh(new THREE.CylinderGeometry(.55,.58,.10,40),mat(0xfaf4e9,.24,.05));
      inset.position.set(hx,.56,hz);board.add(inset);
    }
  });
  // Classic 52-space cross track, raised beveled tiles.
  T.forEach((q,i)=>{
    const start=START.indexOf(i), color=start>=0?COLORS[start]:(i%2?0xd7c7ac:0xf1e6d2);
    const m=mat(color,.42,.06), t=box(.96,.17,.96,m,q[1]-7, .17, q[0]-7);
    t.userData.track=i;
    if(SAFE.includes(i)){
      const star=new THREE.Mesh(new THREE.OctahedronGeometry(.22,0),gold);
      star.position.set(q[1]-7,.33,q[0]-7);star.rotation.y=Math.PI/4;board.add(star);
    }
  });
  HC.forEach((arr,c)=>arr.forEach(q=>box(.96,.18,.96,tileMats[c],q[1]-7,.2,q[0]-7)));
  // Four triangular home lanes converge into a metallic central medallion.
  const center=new THREE.Mesh(new THREE.CylinderGeometry(1.08,1.2,.28,64),gold);
  center.position.set(0,.35,0);center.castShadow=true;board.add(center);
  const crest=new THREE.Mesh(new THREE.CylinderGeometry(.72,.78,.12,6),mat(0x20364a,.3,.6));
  crest.position.set(0,.53,0);crest.rotation.y=Math.PI/6;board.add(crest);
  const star=new THREE.Mesh(new THREE.OctahedronGeometry(.48,0),gold);star.position.set(0,.92,0);star.scale.y=1.35;board.add(star);
  // Directional colored wedges across the home stretch.
  const wedges=[[-1,0,0xd91532],[0,-1,0x079447],[0,1,0x145bd7],[1,0,0xf0a000]];
  wedges.forEach(([dx,dz,col])=>{
    const geo=new THREE.BufferGeometry();
    const v=new Float32Array([dx*1.5,.28,dz*1.5,dx*4.4,.28,dz*4.4,0,.28,0]);
    geo.setAttribute("position",new THREE.BufferAttribute(v,3));geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide,roughness:.55}));
    board.add(mesh);
  });
  // Metallic outside rails and corner studs.
  const rail=mat(0xc99b50,.3,.72);
  [[0,-7.7,15.6,.12],[0,7.7,15.6,.12],[-7.7,0,.12,15.6],[7.7,0,.12,15.6]].forEach(([x,z,w,d])=>box(w,.18,d,rail,x,.03,z));
  const ground=new THREE.Mesh(new THREE.CircleGeometry(30,80),mat(0x07111c,.95));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.82;ground.receiveShadow=true;scene.add(ground);

  const warriorMats=COLORS.map((c,i)=>({shirt:mat(c,.34,.12),pants:mat(DARK[i],.58),skin:mat(0xe9ae83,.62),hair:mat(0x211c1a,.8),metal:mat(0xb9c6d0,.25,.8),boot:mat(0x17191e,.65),eye:mat(0x171717,.4)}));
  const hitMeshes=[];
  function makeWarrior(c,index){
    const g=new THREE.Group();g.userData={player:c,token:index};
    const m=warriorMats[c];
    const sphere=(r,material,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o;};
    const limb=(r1,r2,len,material,x,y,z)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,14),material);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
    // Boots and articulated legs
    const legs=[];
    for(let side of [-1,1]){
      const leg=new THREE.Group();leg.position.set(side*.19,.48,0);g.add(leg);legs.push(leg);
      const shin=new THREE.Mesh(new THREE.CylinderGeometry(.105,.13,.42,14),m.pants);shin.position.y=-.17;shin.castShadow=true;leg.add(shin);
      const boot=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),m.boot);boot.position.set(0,-.39,.10);boot.scale.set(1,.62,1.35);boot.castShadow=true;leg.add(boot);
    }
    // Torso, belt, shoulder armor
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.52,5,12),m.shirt);torso.position.y=1.0;torso.castShadow=true;g.add(torso);
    const belt=new THREE.Mesh(new THREE.TorusGeometry(.29,.055,8,24),gold);belt.position.y=.78;g.add(belt);
    for(let side of [-1,1])sphere(.18,m.metal,side*.34,1.28,0,1,.7,1);
    // Arms and oversized chibi proportions
    for(let side of [-1,1]){
      const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.115,.42,4,10),m.skin);
      arm.position.set(side*.43,1.02,.06);arm.rotation.z=side*.32;arm.castShadow=true;g.add(arm);
      sphere(.13,m.skin,side*.49,.77,.12);
    }
    // Neck and oversized chibi head
    limb(.13,.13,.22,m.skin,0,1.47,0);
    sphere(.47,m.skin,0,1.91,0,1,.98,.9);
    // Spiky black hair silhouette
    sphere(.47,m.hair,0,2.19,-.015,1.02,.56,.96);
    for(let i=-2;i<=2;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.13,.42,8),m.hair);spike.position.set(i*.17,2.49-Math.abs(i)*.045,-.015);spike.rotation.z=-i*.22;spike.castShadow=true;g.add(spike);}
    // Face, expressive brows, eyes and mouth
    for(let side of [-1,1]){
      sphere(.055,mat(0xffffff),side*.17,1.99,.405,.9,1.2,.5);
      sphere(.027,m.eye,side*.17,1.98,.45);
      const brow=box(.18,.045,.045,m.hair,side*.17,2.10,.44,g);brow.rotation.z=side*.12;
    }
    const mouth=new THREE.Mesh(new THREE.TorusGeometry(.09,.018,6,16,Math.PI),m.hair);mouth.position.set(0,1.78,.425);mouth.rotation.z=Math.PI;g.add(mouth);
    // Weapon silhouette by faction: red spear, green sword, blue blaster, yellow bow.
    const weapon=new THREE.Group();weapon.position.set(.48,1.15,.02);g.add(weapon);
    if(c===0){
      const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,1.35,10),m.hair);shaft.rotation.z=-.15;shaft.position.y=.2;weapon.add(shaft);
      const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,.34,8),m.metal);tip.position.set(-.10,.91,0);tip.rotation.z=-.15;weapon.add(tip);
    }else if(c===1){
      const blade=new THREE.Mesh(new THREE.ConeGeometry(.13,1.05,6),m.metal);blade.position.y=.53;blade.rotation.z=Math.PI;weapon.add(blade);
      const grip=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.42,8),m.hair);grip.position.y=-.13;weapon.add(grip);
    }else if(c===2){
      const body=box(.22,.24,.8,mat(0x263b50,.3,.7),0,.2,.12,weapon);body.rotation.x=Math.PI/2;
      const barrel=box(.12,.12,.56,m.metal,0,.28,.55,weapon);
    }else{
      const bow=new THREE.Mesh(new THREE.TorusGeometry(.42,.035,8,24,Math.PI),m.hair);bow.position.set(0,.3,0);bow.rotation.z=-Math.PI/2;weapon.add(bow);
      const arrow=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.9,8),m.metal);arrow.rotation.z=Math.PI/2;arrow.position.set(-.25,.3,.02);weapon.add(arrow);
    }
    g.scale.setScalar(.72);
    g.userData.legs=legs;g.userData.weapon=weapon;
    const pick=new THREE.Mesh(new THREE.SphereGeometry(.75,12,10),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    pick.position.y=1.2;pick.userData={player:c,token:index};g.add(pick);hitMeshes.push(pick);
    pieces.add(g);return g;
  }
  const warriors=Array.from({length:4},(_,c)=>Array.from({length:4},(_,i)=>makeWarrior(c,i)));
  // Large physically shaded dice, with real raised pips.
  const diceGroup=new THREE.Group();scene.add(diceGroup);diceGroup.position.set(0,1.05,9.3);
  const diceBody=new THREE.Mesh(new THREE.BoxGeometry(1.55,1.55,1.55),new THREE.MeshStandardMaterial({color:0xfff9ec,roughness:.2,metalness:.08}));diceBody.castShadow=true;diceBody.receiveShadow=true;diceGroup.add(diceBody);
  const pipMat=mat(0x111923,.3);
  const patterns={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[-1,1],[1,-1],[1,1]],5:[[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],6:[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]};
  function facePips(axis,sign,value){
    (patterns[value]||patterns[5]).forEach(([a,b])=>{
      const p=new THREE.Mesh(new THREE.SphereGeometry(.105,14,12),pipMat);
      if(axis==="z")p.position.set(a*.34,b*.34,sign*.785);
      if(axis==="x")p.position.set(sign*.785,b*.34,a*.34);
      if(axis==="y")p.position.set(a*.34,sign*.785,b*.34);
      diceGroup.add(p);
    });
  }
  const faceVals=[["z",1,1],["z",-1,6],["x",1,2],["x",-1,5],["y",1,3],["y",-1,4]];
  faceVals.forEach(v=>facePips(v[0],v[1],v[2]));
  const diceRing=new THREE.Mesh(new THREE.TorusGeometry(1.08,.055,10,48),gold);diceRing.rotation.x=Math.PI/2;diceRing.position.y=-.05;diceGroup.add(diceRing);
  const dicePick=new THREE.Mesh(new THREE.BoxGeometry(2.25,2.25,2.25),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));diceGroup.add(dicePick);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  function resize(){
    const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
    const aspect=w/h;\n    const viewWidth=17.2;\n    const viewHeight=Math.max(viewWidth,viewWidth/aspect);\n    camera.left=-viewWidth/2;camera.right=viewWidth/2;camera.top=viewHeight/2;camera.bottom=-viewHeight/2;\n    renderer.setSize(w,h,false);camera.aspect=aspect;camera.updateProjectionMatrix();\n    camera.position.set(0,18,22);camera.lookAt(0,.1,0);
  }
  new ResizeObserver(resize).observe(host);resize();
  let lastState="",rollSpin=0;
  function positionOf(c,p,i){
    if(p<0){const o=YARD[c];return [o[1]+(i%2?4:2)-7.5,o[0]+(i>1?4:2)-7.5];}
    if(p<=50){const q=T[(START[c]+p)%52];return [q[1]-7,q[0]-7];}
    if(p<=55){const q=HC[c][p-51];return [q[1]-7,q[0]-7];}
    const d=[[-1,0],[0,-1],[0,1],[1,0]][c],f=(i-1.5)*.2;return [d[1]?d[1]*.85+f:0,d[0]?d[0]*.85+f:0];
  }
  function sync(){
    const st=window.LW3D.getState();if(!st)return;
    st.tokens.forEach((row,c)=>row.forEach((p,i)=>{
      const g=warriors[c][i],q=positionOf(c,p,i);
      const active=st.activeMove&&st.activeMove.player===c&&st.activeMove.token===i;
      let x=q[0],z=q[1],walking=false,tilt=0,baseY=p<0?.54:.19;
      if(active){
        const a=positionOf(c,st.activeMove.from,i),b=positionOf(c,st.activeMove.to,i);
        const f=Math.min(1,(performance.now()-st.activeMove.started)/st.activeMove.duration);
        const e=f*f*(3-2*f);x=a[0]+(b[0]-a[0])*e;z=a[1]+(b[1]-a[1])*e;walking=true;
      }
      const capture=(st.captureFX||[]).find(f=>f.c===c&&f.i===i&&Date.now()<f.until);
      if(capture){
        const age=Date.now()-capture.started,from=[capture.x-7.5,capture.y-7.5],home=[capture.home[0]-7.5,capture.home[1]-7.5];
        if(age<1780){x=from[0];z=from[1];tilt=age<430?Math.sin(age/430*Math.PI*5)*.24:age<1050?Math.PI*.5*(1-(age-430)/620):.08*Math.sin(age/90);}
        else {const f=Math.min(1,(age-1780)/1500),e=f*f*(3-2*f);x=from[0]+(home[0]-from[0])*e;z=from[1]+(home[1]-from[1])*e;walking=true;tilt=.08*Math.sin(Date.now()/95);}
        baseY=.19;
      }
      const stack=row.filter(v=>v===p).length;
      const victory=st.phase==="over"&&st.winner===c;
      const bounce=victory?Math.abs(Math.sin(performance.now()*.009+i))*.34:0;
      g.position.set(x,baseY+bounce+Math.sin(performance.now()*.006+c+i)*.018,z);
      g.rotation.z=tilt;
      g.rotation.y=walking?Math.sin(performance.now()*.018)*.22:0;
      g.userData.legs.forEach((leg,n)=>{leg.rotation.x=walking?Math.sin(performance.now()*.025+n*Math.PI)*.55:0;});
      g.visible=true;
      g.userData.weapon.rotation.z=Math.sin(performance.now()*.004+c)*.06;
      g.scale.setScalar(.72+(stack>1?.035:0));
    }));
    const rollEnabled=st.phase==="roll"&&!st.paused&&st.human;
    diceGroup.visible=true;diceGroup.position.set(0,1.1,9.2);
    diceGroup.rotation.set(rollSpin*.55,rollSpin*.8,rollSpin*.35);
    if(rollEnabled){diceGroup.scale.setScalar(1+.045*Math.sin(performance.now()*.006));}
    else {diceGroup.scale.setScalar(.88);diceGroup.rotation.set(.12,.2,0);}
    const color=new THREE.Color(COLORS[st.current]);diceRing.material.color.copy(color);
    diceGroup.traverse(o=>{if(o.isMesh&&o.geometry.type==="SphereGeometry"&&o.material===pipMat)o.visible=st.dice>0;});
    if(st.dice>0&&st.dice<=6){
      // Show the current roll with a clear floating 3D number while retaining pip geometry.
      diceGroup.rotation.y=.2;
    }
  }
  function animate(){
    requestAnimationFrame(animate);
    const st=window.LW3D.getState();
    if(st){rollSpin+=st.phase==="roll"&&!st.paused?.035:.004;sync();}
    renderer.render(scene,camera);
  }
  host.appendChild(renderer.domElement);
  window.LW3DActive = true;
  legacy.style.display = "none";
  animate();
  renderer.domElement.addEventListener("pointerdown",ev=>{
    const r=renderer.domElement.getBoundingClientRect();
    pointer.x=((ev.clientX-r.left)/r.width)*2-1;pointer.y=-((ev.clientY-r.top)/r.height)*2+1;
    raycaster.setFromCamera(pointer,camera);
    const hits=raycaster.intersectObjects([...hitMeshes,dicePick],false);
    if(!hits.length)return;
    const ud=hits[0].object.userData;
    if(Number.isInteger(ud.player)&&Number.isInteger(ud.token))window.LW3D.pick(ud.player,ud.token);
    else if(hits[0].object===dicePick)window.LW3D.roll();
  });
  window.LW3DRenderer={renderer,scene,camera};
})();