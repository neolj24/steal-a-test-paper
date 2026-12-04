const $=s=>document.querySelector(s),cv=$('#c'),x=cv.getContext('2d'),ui=$('#ui'),F=$('#F'),ctl=$('#ctl'),W=960,H=540,FL=430;
const FT="'Noto Sans KR','Malgun Gothic',sans-serif";
const TEACHER_IMG='assets/teacher.png'; // 당직 선생님 얼굴 이미지 (파일이 없으면 기본 도형으로 표시)
const FACE=new Image();if(TEACHER_IMG)FACE.src=TEACHER_IMG;
const PLR=new Image();PLR.src='assets/player.png'; // 플레이어: 서있는 캐릭터 한 장 (오른쪽을 보는 그림, 왼쪽은 자동 반전)
const PS={w:204,h:504,ax:124,ay:495,sc:1/6}; // ax·ay: 발 위치(기준점), sc: 화면 크기 배율 (높이 약 84px)
const PWK=new Image();PWK.src='assets/player_walk.png'; // 걷기 GIF를 이어 붙인 시트 (4프레임)
const WS={n:4,w:206,h:506,ax:126,ay:495}; // 시트 한 칸의 크기(824x506 = 206x4)와 발 기준점
const CYW=150,CYR=230; // 걸음 한 바퀴(4프레임)에 필요한 이동 거리(px): 걷기 / 달리기
function drawP(cx,fy,d,s,m){ // m: 0=서있기, 1=걷기(이동 거리에 맞춰), 2=제자리 달리기(시간 기준)
 const walk=m&&PWK.complete&&PWK.naturalWidth>0;
 if(walk||(PLR.complete&&PLR.naturalWidth>0)){
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(cx,fy,17*s,6*s,0,0,7);x.fill();
  x.save();x.translate(cx,fy);x.scale((d<0?-1:1)*PS.sc*s,PS.sc*s);
  if(walk){const f=m===2?Math.floor(performance.now()/110)%WS.n:Math.floor((ph%1)*WS.n);x.drawImage(PWK,f*WS.w,0,WS.w,WS.h,-WS.ax,-WS.ay,WS.w,WS.h)}
  else x.drawImage(PLR,-PS.ax,-PS.ay);
  x.restore()}
 else chibi(cx,fy,{c:'#e8ecf5',h:'#4a2f20',d,p:1,w:px/9},s)}
const ST=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const sl=(ms,f)=>new Promise(r=>{let t=0;const i=setInterval(()=>{t+=60;if(t>=ms||(f&&f())){clearInterval(i);r()}},60)});
const fade=a=>{F.style.opacity=a;return sl(650)};
const isT='ontouchstart' in window||navigator.maxTouchPoints>0;
let mvg=0,ph=0,vin=[],running=0,hy=0,S='menu',keys={},touch={l:0,r:0},seg,si,px,face=1,hid=0,inv=0,lives=2,en=[],busy=0,ts0=0,atk,last=0;
const setS=s=>{S=s;ctl.style.display=(isT&&s==='play')?'block':'none'};

const BGI=new Image();BGI.src='assets/bg_hudong3.png'; // 후동 3층 복도 배경 (가로로 4번 반복)
const BGW=2133,BGN=4,BGD=[91, 824, 1395, 2050]; // BGW: 배경 1장의 화면상 너비, BGD: 한 장 안에서 문(숨는 곳) 중심 위치
const tileDoors=i=>BGD.map(v=>i*BGW+v),HW=BGW*BGN+400;
const SG=[
 {n:'고사본부',w:960,k:1,sp:100,zone:[780,860]},
 {n:'고사본부 앞',w:1700,sp:620,end:[70,'계단으로 내려가기'],doors:[],sign:[[560,'음악실'],[1050,'공용 프린터'],[1560,'급식실 통로 (잠김)']],g:0,t:0,lb:'교실'},
 {n:'후동 3층',w:HW,sp:80,end:[HW-70,'경사로로 1층 가기'],doors:[0,1,2,3].flatMap(tileDoors).slice(1),g:2,t:2,lb:'교실',bg:BGI,fl:285,py:435,fb:540,bt:71,pr:800,cs:2.4},
 {n:'별관 1층',w:2800,sp:80,end:[2720,'본관으로 가는 문'],doors:[650,1350],lbs:{650:'위클래스',1350:'보건실'},sign:[[2000,'2학년 교무실']],g:1,t:3,lb:'교실'},
 {n:'후문 가는 길',w:3400,sp:80,end:[3320,'후문 열기'],doors:[600,1200,2450,3000],stand:[1500,2300],vinyl:[900,2650,3200],g:3,t:1,out:1,pr:900,lb:'운동장'}
];
const L1=['기말이 이틀 남았는데\n공부를 하나도 안 해버렸다..!','어쩌지..\n이렇게 된 이상 시험지를 훔치는 것 말고는...!','그렇게 밤에 학교에 들어가\n고사본부에 도착해 시험지를 손에 넣는 것까지는 성공한다.','이제 목표는\n시험지를 가지고 안전하게 탈출해보는 것!','과연 무사히 도착할 수 있을까...'];
const E=['후문을 열고 시험지를 품에 안은 채\n학교를 빠져나왔다.','밤공기가 이렇게 시원했던가...','이제 남은 건 시험지를 펼쳐보는 것뿐!'];

/* ---------- 화면(DOM) ---------- */
function menu(){setS('menu');ui.innerHTML='<h1>시험지 탈출</h1><button class="b" id="st">게임 시작</button><div class="r"><button class="s" id="hw">게임 방법</button><button class="s" id="rk">랭킹</button></div>';
 $('#st').onclick=()=>run();$('#hw').onclick=how;$('#rk').onclick=rank}
function panel(h){ui.insertAdjacentHTML('beforeend','<div class="c" id="pn">'+h+'<button id="cl">닫기</button></div>');$('#cl').onclick=()=>$('#pn').remove()}
function how(){panel('<h2>게임 방법</h2><p>목표: 시험지를 들고 후문까지 탈출하세요.\n\n[PC] 이동: ← → 또는 A D  /  달리기: Shift를 누른 채 이동  /  상호작용: 스페이스바\n[모바일] 왼쪽 ◀ ▶ 버튼으로 이동, 달리기 버튼을 누른 채 이동, 오른쪽 버튼으로 상호작용\n\n기본은 느린 걸음이에요. 달리면 빠르지만 소리가 나서 경비원·당직 선생님이 앞뒤로 더 멀리서도 듣고 다가와요.\n교실·위클래스·보건실 문 앞에서는 상호작용으로 숨고, 다시 누르면 나와요. 운동장으로 내려가는 길에서는 숨죽이기로 숨어요.\n운동장 스탠드 계단에서는 달리지 않고 조용히 걸으면 시야를 피할 수 있어요. 바닥의 비닐을 밟으면 소리가 나서 경비원이 다가와요.\n\n경비원: 시야에 들어오면 목숨 -1 (2번 걸리면 실패)\n당직 선생님: 시야에 들어오면 즉시 공격 장면! ← → / A D / 화면 좌우 터치로 칸을 옮겨 피하세요. 한 번이라도 맞으면 게임 오버.</p>')}
function rank(){const a=JSON.parse(ST('rank')||'[]');panel('<h2>탈출 시간 랭킹</h2><p>'+(a.length?a.slice(0,5).map((t,i)=>(i+1)+'위  '+t.toFixed(1)+'초').join('\n'):'아직 기록이 없어요.')+'</p>')}
async function story(L,pos){setS('story');ui.innerHTML='<div id="sx"></div>'+(pos?'<button class="sk '+pos+'" id="sk">건너뛰기</button>':'');let sk=0;if(pos)$('#sk').onclick=()=>sk=1;
 const t=$('#sx');for(const l of L){if(sk)break;t.textContent=l;await sl(80);t.style.opacity=1;await sl(3000,()=>sk);t.style.opacity=0;await sl(950,()=>sk)}}
async function run(rp){const pos=rp?'l':(ST('played')?'r':'');
 ui.style.opacity=0;await sl(700);ui.innerHTML='';ui.style.opacity=1;
 await story(L1,pos);ST('played','1');
 await fade(1);ui.innerHTML='';lives=2;inv=0;busy=0;ts0=0;hid=0;load(0);setS('play');busy=1;await banner(seg.n);await fade(0);busy=0}
function over(m){setS('over');ui.innerHTML='<div class="c"><h2>실패...</h2><p>'+m+'</p><button id="rt">다시 도전</button><button id="hm">시작 화면으로</button></div>';$('#rt').onclick=()=>run();$('#hm').onclick=menu}
async function win(){const t=(performance.now()-ts0)/1000;let a=JSON.parse(ST('rank')||'[]');a.push(+t.toFixed(1));a.sort((p,q)=>p-q);ST('rank',JSON.stringify(a.slice(0,10)));
 await story(E,'');ui.innerHTML='<div class="c"><h2>탈출 성공!</h2><p>탈출 시간 '+t.toFixed(1)+'초</p><button id="hm">시작 화면으로</button><button id="rp">리플레이</button></div>';
 setS('end');$('#hm').onclick=menu;$('#rp').onclick=()=>run(1)}

/* ---------- 게임 로직 ---------- */
function load(i){si=i;seg=SG[i];px=seg.sp;hid=0;hy=0;FT0=seg.fl||285;PY=seg.py||435;FB=seg.fb||540;vin=(seg.vinyl||[]).map(v=>({x:v,t:0,pop:0}));en=[];const n=seg.g||0,m=seg.t||0;
 const ty=[...Array(n).fill(1),...Array(m).fill(0)].sort(()=>Math.random()-.5);
 ty.forEach((g,j)=>{const ex=700+(seg.w-1100)*(j+.5)/ty.length;en.push({g,x:ex,tx:ex,d:-1,sp:g?80:70,sa:g?190:170,al:0,p:Math.random(),hx:ex})})}
async function banner(t){F.innerHTML='<div id="pl">'+t+'</div>';const p=$('#pl');await sl(80);p.style.opacity=1;await sl(1500);p.style.opacity=0;await sl(900);F.innerHTML=''}
async function next(){if(busy)return;busy=1;if(si===0)ts0=performance.now();
 await fade(1);if(si>=4){setS('end');await fade(0);win();return}
 load(si+1);await banner(seg.n);await fade(0);busy=0}
const dl=d=>(seg.lbs&&seg.lbs[d])||seg.lb;
function act(){if(busy)return;if(hid){hid=0;return}
 const d=(seg.doors||[]).find(d=>Math.abs(d-px)<55);if(d!=null){hid=1;px=d;return}
 if(seg.end&&Math.abs(seg.end[0]-px)<55)next()}
const WALK=120,RUN=260,NR=900; // 걷기·달리기 속도(px/초), 달리기 소리가 들리는 거리(앞뒤 모두)
let AC;function snd(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*.35,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)*(Math.random()<.35?1:.15);const o=AC.createBufferSource();o.buffer=b;const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=2500;const g=AC.createGain();g.gain.value=.5;o.connect(f);f.connect(g);g.connect(AC.destination);o.start()}catch(e){}}
const pick=e=>seg.pr?Math.max(300,Math.min(seg.w-300,e.hx+(Math.random()*2-1)*seg.pr)):500+Math.random()*(seg.w-800);
function upd(dt){if(busy)return;
 if(seg.k&&px>seg.zone[0]&&px<seg.zone[1]){next();return}
 const d=hid?0:(keys.arrowleft||keys.a||touch.l?-1:0)+(keys.arrowright||keys.d||touch.r?1:0);
 running=!!(d&&(keys.shift||touch.run));
 mvg=d!==0;if(d){const sp=running?RUN:WALK;px=Math.max(30,Math.min(seg.w-30,px+d*sp*dt));face=d;ph+=sp*dt/(running?CYR:CYW)}else ph=0
 inv=Math.max(0,inv-dt);hy+=((hid?1:0)-hy)*Math.min(1,dt*12);
 for(const v of vin){v.t=Math.max(0,v.t-dt);v.pop=Math.max(0,v.pop-dt);   // 바닥의 비닐: 밟으면 소리가 나서 가까운 적이 다가옴
  if(!hid&&v.t<=0&&Math.abs(px-v.x)<22){v.t=4;v.pop=1.5;snd();for(const e of en)if(Math.abs(e.x-v.x)<650){e.tx=v.x;e.al=1;e.p=0;e.q=1;e.qt=0;e.qe=0}}}
 const sneak=seg.stand&&px>=seg.stand[0]&&px<=seg.stand[1]&&!running;   // 스탠드 계단에서 걸으면 시야 회피
 for(const e of en){
  if(!hid&&running&&Math.abs(px-e.x)<NR){e.tx=px;e.al=1;e.p=0;e.q=1;e.qt=0;e.qe=0}
  if(e.q&&(hid||e.qe)){e.qt+=dt;if(e.qt>1.5)e.q=0}          // 달리는 소리를 들으면 플레이어 쪽으로
  if(e.p>0)e.p-=dt;
  else if(Math.abs(e.x-e.tx)<6){e.p=e.al?2:1+Math.random()*1.5;e.al=0;if(e.q)e.qe=1;e.tx=pick(e)}
  else{e.d=Math.sign(e.tx-e.x);e.x+=e.d*(e.al?e.sa:e.sp)*dt}
  const dx=(px-e.x)*e.d;
  if(!hid&&!sneak&&inv<=0&&dx>0&&dx<(e.g?200:230)){
   if(e.g){lives--;inv=2.5;e.p=1.5;e.al=0;if(lives<=0){over('경비원에게 두 번 걸렸다...');return}}
   else{startAtk(e);return}}}}

/* ---------- 당직 선생님 공격 장면 ---------- */
const RD=1.85;
function startAtk(e){atk={e,l:1,t:-.8,R:[]};for(let i=0;i<6;i++){const a=[Math.random()*3|0];if(i>2){let b;do b=Math.random()*3|0;while(b===a[0]);a.push(b)}atk.R.push(a)}setS('atk')}
const mv=d=>{if(atk)atk.l=Math.max(0,Math.min(2,atk.l+d))};
function atkU(dt){atk.t+=dt;const i=Math.floor(atk.t/RD);
 if(i>=6){en=en.filter(e=>e!==atk.e);inv=2.5;setS('play');return}
 if(i>=0){const u=atk.t-i*RD;if(u>=1&&u<1.35&&atk.R[i].includes(atk.l))over('당직 선생님의 공격을 맞았다...')}}
const rr=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
/* 캐릭터(쿼터뷰 느낌의 2등신): o={c:옷,h:머리,d:바라보는방향,w:걸음위상,back:뒷모습,t:선생님얼굴이미지,cap:모자,gl:안경,p:시험지} */
function chibi(cx,fy,o,s){const d=o.d||1,w=Math.sin(o.w||0)*4*s,a=Math.max(0,w),b=Math.max(0,-w),hh=fy-52*s;
 x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(cx,fy,17*s,6*s,0,0,7);x.fill();
 rr(cx-9*s,fy-14*s+b,7*s,14*s-b,'#262a38');rr(cx+2*s,fy-14*s+a,7*s,14*s-a,'#262a38');
 rr(cx-12*s,fy-38*s,24*s,26*s,o.c);rr(cx-17*s,fy-36*s,5*s,16*s,o.c);rr(cx+12*s,fy-36*s,5*s,16*s,o.c);
 const img=o.t&&FACE.complete&&FACE.naturalWidth;
 x.beginPath();x.arc(cx,hh,16*s,0,7);
 if(img){x.save();x.clip();x.drawImage(FACE,cx-16*s,hh-16*s,32*s,32*s);x.restore()}
 else{x.fillStyle=o.back?o.h:'#f1cfae';x.fill()}
 if(!o.back&&!img){x.fillStyle=o.h;x.beginPath();x.arc(cx,hh,16*s,Math.PI,0);x.fill();rr(cx-16*s,hh-1*s,4*s,10*s,o.h);rr(cx+12*s,hh-1*s,4*s,10*s,o.h);
  for(const q of[-1,1])rr(cx+d*4*s+q*5*s-1.5*s,hh+2*s,3*s,4*s,'#1a1a1a')}
 if(o.cap)rr(cx-17*s,hh-9*s,34*s,5*s,'#0f1830');
 if(o.gl&&!o.back){x.strokeStyle='#111';x.lineWidth=1.5*s;for(const q of[-1,1])x.strokeRect(cx+d*4*s+q*5*s-3.5*s,hh,7*s,6*s)}
 if(o.p&&!o.back)rr(cx+d*13*s-4*s,fy-30*s,9*s,12*s,'#fff')}
function atkD(){x.fillStyle='#14080a';x.fillRect(0,0,W,H);
 const i=Math.floor(atk.t/RD),u=atk.t-i*RD;
 for(let l=0;l<3;l++){const cx=W/2+(l-1)*250;x.fillStyle=l===atk.l?'rgba(255,255,255,.08)':'rgba(255,255,255,.03)';x.fillRect(cx-115,0,230,H);
  if(i>=0&&i<6&&atk.R[i].includes(l)){
   if(u<1){if(Math.floor(u/.125)%2===0){x.fillStyle='rgba(210,73,63,.55)';x.fillRect(cx-115,H-130,230,130);x.fillStyle='#fff';x.font='bold 70px '+FT;x.textAlign='center';x.fillText('!',cx,H-48)}}
   else if(u<1.35){x.fillStyle='#ff5a4a';x.fillRect(cx-115,0,230,H);x.fillStyle='#fff';x.fillRect(cx-28,0,56,H)}}}
 chibi(W/2,265,{c:'#6e2c3a',h:'#222',t:1,gl:1,d:1},3);
 drawP(W/2+(atk.l-1)*250,470,1,2.2,2);
 x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--ac');x.fillRect(0,0,W*Math.max(0,atk.t)/(6*RD),6);
 x.fillStyle='#bbb';x.font='20px '+FT;x.textAlign='center';x.fillText('← → / A D / 화면 좌우 터치로 칸 이동',W/2,H-12)}

/* ---------- 그리기 (쿼터뷰: 위에서 내려다본 복도) ---------- */
let FT0=230,FB=430,PY=340;const WT=90; // 천장 아래선 / 바닥 시작 / 바닥 끝 / 캐릭터 발 위치
const DQ=1.9; // 도형 배경의 문·소품 크기 배율 (캐릭터가 커진 만큼)
function doorD(cx,lbl,c,open,lock){const q=DQ;
 rr(cx-34*q,FT0-112*q,68*q,112*q,'#120d07');rr(cx-30*q,FT0-108*q,60*q,108*q,c);
 rr(cx-21*q,FT0-96*q,42*q,32*q,'#2b3a58');rr(cx+17*q,FT0-46*q,6*q,6*q,'#d9c27a');
 if(open>0)rr(cx-30*q,FT0-108*q,60*q,108*q,'rgba(255,240,190,'+(.3*open)+')'); // 가까이 가면 문이 살짝 밝아져 상호작용 가능 표시
 if(lock)rr(cx-9*q,FT0-48*q,18*q,14*q,'#d2493f');
 if(lbl){x.fillStyle='#d9d4c3';x.font='bold 20px '+FT;x.textAlign='center';x.fillText(lbl,cx,FT0-112*q-10)}}
function downD(cx,hl){rr(cx-90,FB-130,180,130,'#16301d');for(let i=0;i<5;i++)rr(cx-80+i*6,FB-122+i*24,160-i*12,18,i%2?'#6b6c63':'#7c7d74');if(hl)rr(cx-90,FB-130,180,130,'rgba(255,240,190,.2)')} // 운동장으로 내려가는 계단
function tip(t,cx,y){x.font='bold 22px '+FT;x.textAlign='center';x.lineWidth=5;x.strokeStyle='rgba(0,0,0,.75)';x.strokeText(t,cx,y);x.fillStyle='#e8c547';x.fillText(t,cx,y)}
function drw(){const cam=Math.max(0,Math.min(seg.w-W,px-W/2)),o=seg.out,k=seg.k,sx=v=>v-cam;
 const cs=seg.cs||2.4,ES=cs*1.3;const spots=[...(seg.doors||[]),...(seg.sign||[]).map(v=>v[0])];
 const bg=seg.bg&&seg.bg.complete&&seg.bg.naturalWidth>0;
 if(bg){for(let t=Math.floor(cam/BGW);t*BGW<cam+W;t++)x.drawImage(seg.bg,0,0,seg.bg.naturalWidth,seg.bg.naturalHeight,Math.round(t*BGW-cam),0,BGW+1,H);
  for(const d of seg.doors)if(!hid&&Math.abs(d-px)<55)rr(sx(d)-72,seg.bt,144,FT0-seg.bt,'rgba(255,240,190,.22)')}
 else{
 rr(0,0,W,FT0,o?'#0b1424':k?'#3a2c20':'#2a3145');rr(0,0,W,WT,o?'#07101c':'#10131c');
 if(o){x.fillStyle='#0f2417';for(let i=-((cam*.5)%70);i<W+70;i+=70){x.beginPath();x.arc(i,60,44,0,7);x.fill()}
  if(seg.stand){const a0=sx(seg.stand[0]),a1=sx(seg.stand[1]); // 운동장 스탠드(계단식 관중석)
   ['#2f3441','#383d4b','#424858','#4c5365'].forEach((c,r)=>{rr(a0,100+r*28,a1-a0,28,c);for(let i=a0;i<a1;i+=60)rr(i,100+r*28,2,28,'#232733')});
   x.fillStyle='#d9d4c3';x.font='bold 20px '+FT;x.textAlign='center';x.fillText('운동장 스탠드',(a0+a1)/2,92)}
  rr(0,FT0-70,W,70,'#232830');for(let i=-(cam%30);i<W;i+=30)rr(i,FT0-70,5,70,'#3b424e');
  x.fillStyle='#e9e6c8';x.beginPath();x.arc(820,40,22,0,7);x.fill()}
 else{rr(0,FT0-26,W,26,'#161a26');
  if(k){rr(sx(480)-150,120,300,90,'#8a8577');rr(sx(480)-144,126,288,78,'#d8d6c9');for(const i of[220,450,680]){rr(sx(i)-90,FT0+6,180,56,'#4d3a28');rr(sx(i)-60,FT0+14,40,30,'#eee');rr(sx(i)+10,FT0+16,40,30,'#ddd')}}
  else for(let i=170;i<seg.w;i+=380)if(!spots.some(v=>Math.abs(v-i)<170)){rr(sx(i)-70,FT0-175,140,100,'#3b5a8f');rr(sx(i)-3,FT0-175,6,100,'#1a2540');rr(sx(i)-70,FT0-128,140,4,'#1a2540')}}
 rr(0,FT0,W,FB-FT0,o?'#55564f':k?'#6b5a44':'#4a463d');
 x.fillStyle=o?'#46473f':'#3a372f';for(let i=-(cam%110);i<W;i+=110)x.fillRect(i,FT0,3,FB-FT0);x.fillRect(0,FT0+110,W,3);x.fillRect(0,FT0+220,W,3);
 for(const d of seg.doors||[]){const near=!hid&&Math.abs(d-px)<55;o?downD(sx(d),near):doorD(sx(d),'','#4a3322',near?.75:0)}
 for(const[v,t]of seg.sign||[])doorD(sx(v),t,'#3b3f4a',0,t.includes('잠김'));}
 if(k){doorD(sx(820),'출입문','#5a4636',0);rr(sx(seg.zone[0]),PY-60,seg.zone[1]-seg.zone[0],120,'rgba(255,255,255,.85)');
  x.fillStyle='#fff';x.font='bold 18px '+FT;x.textAlign='center';x.fillText('고사본부에서 나가기',sx((seg.zone[0]+seg.zone[1])/2),PY-72)}
 if(seg.end){const ex=sx(seg.end[0]);
  if(si===4){rr(ex-60,FT0-130,120,130,'#222831');for(let i=-48;i<=48;i+=24)rr(ex+i-3,FT0-130,6,130,'#8b93a1');x.fillStyle='#d9d4c3';x.font='bold 22px '+FT;x.textAlign='center';x.fillText('후문',ex,FT0-140)}
  else if(seg.end[1].includes('문'))doorD(ex,'본관 문','#5a4636',Math.abs(seg.end[0]-px)<55?.75:0);
  else{for(let i=0;i<8;i++)rr(ex-60,FT0+10+i*30,120,20,i%2?'#8a8574':'#a39e8c');x.fillStyle='#fff';x.font='bold 18px '+FT;x.textAlign='center';x.fillText(si===1?'계단':'경사로',ex,FT0+4)}}
 for(const v of vin){const vx=sx(v.x),vy=PY+14;x.beginPath();x.moveTo(vx-34,vy);x.lineTo(vx-14,vy-10);x.lineTo(vx+8,vy-6);x.lineTo(vx+34,vy+2);x.lineTo(vx+16,vy+12);x.lineTo(vx-16,vy+10);x.closePath();x.fillStyle='rgba(190,220,245,.5)';x.fill();x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;x.stroke();
  if(v.pop>0){x.font='bold 22px '+FT;x.textAlign='center';x.fillStyle='#fff';x.fillText('바스락!',vx,PY-40)}}
 const inSt=seg.stand&&px>=seg.stand[0]&&px<=seg.stand[1];
 for(const e of en){const ex=sx(e.x),r=e.g?200:230;
  x.fillStyle=e.g?'rgba(232,197,71,.2)':'rgba(210,73,63,.26)';x.beginPath();x.moveTo(ex,PY-26);x.lineTo(ex+e.d*r,PY-100);x.lineTo(ex+e.d*r,PY+100);x.closePath();x.fill();
  chibi(ex,PY,e.g?{c:'#26365e',h:'#1d2b52',d:e.d,cap:1,w:e.x/9}:{c:'#6e2c3a',h:'#222',d:e.d,t:1,gl:1,w:e.x/9},ES);
  x.fillStyle='#ddd';x.font='15px '+FT;x.textAlign='center';x.fillText(e.g?'경비':'당직',ex,PY-84*ES)}
 const py0=o?PY+hy*70:PY-hy*(PY-FT0-6);
 if((o||hy<.97)&&!(inv>0&&Math.floor(inv*10)%2)){x.globalAlpha=(o?1-hy*.65:1-hy)*(inSt&&!running?.7:1);drawP(sx(px),py0,face,(1-hy*.2)*cs,mvg?1:0);x.globalAlpha=1}
 const bn={L:0,R:0},tm=performance.now()/1000;
 for(const e of en){if(!e.q)continue;const ex=sx(e.x),sd=ex<48?'L':ex>W-48?'R':'';
  const bx=Math.max(48,Math.min(W-48,ex)),by=PY-84*ES-44+Math.sin(tm*8)*3+(sd?bn[sd]++*56:0);
  x.fillStyle='#d2493f';x.beginPath();
  if(sd){const k=sd==='L'?-1:1;x.moveTo(bx+k*22,by-10);x.lineTo(bx+k*38,by);x.lineTo(bx+k*22,by+10)}else{x.moveTo(bx-10,by+20);x.lineTo(bx,by+36);x.lineTo(bx+10,by+20)}
  x.closePath();x.fill();x.fillRect(bx-24,by-22,48,44);x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(bx-24,by-22,48,44);
  x.fillStyle='#fff';x.font='bold 32px '+FT;x.textAlign='center';x.fillText('?',bx,by+11)}
 let pr='';
 if(!hid){const d=(seg.doors||[]).find(d=>Math.abs(d-px)<55);
  if(d!=null)tip((isT?'':'[Space] ')+(o?'숨죽이기':dl(d)+'에 숨기'),Math.max(110,Math.min(W-110,sx(d))),o?FB-14:(bg?seg.bt:FT0-112*DQ)-14);   // 숨는 장소의 위/아래에 표시
  else if(seg.end&&Math.abs(seg.end[0]-px)<55)pr=seg.end[1]}
 if(pr)tip((isT?'':'[Space] ')+pr,Math.max(110,Math.min(W-110,sx(px))),PY-95*cs);
 x.textAlign='left';x.font='bold 26px '+FT;x.fillStyle='#d2493f';x.fillText('♥'.repeat(Math.max(0,lives))+'♡'.repeat(Math.max(0,2-lives)),20,38);
 x.font='18px '+FT;x.fillStyle='#ccc';x.fillText(seg.n,20,64);
 if(inSt){x.fillStyle='#e8c547';x.textAlign='right';x.fillText(running?'달리면 소리가 나요!':'스탠드 계단: 조용히 걸으면 시야를 피할 수 있어요',W-20,64);x.textAlign='left'}
 x.textAlign='right';x.font='bold 22px '+FT;x.fillStyle='#fff';x.fillText(ts0?((performance.now()-ts0)/1000).toFixed(1)+'초':'0.0초',W-20,36)}

function fit(){ // 화면 크기에 맞춰 캔버스 해상도를 높여 흐릿함을 줄임
 const k=Math.max(1,Math.min(3,Math.ceil(cv.getBoundingClientRect().width*(window.devicePixelRatio||1)/W)));
 if(cv.width!==W*k){cv.width=W*k;cv.height=H*k}
 x.setTransform(k,0,0,k,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high'}
function loop(t){fit();const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(S==='play'){upd(dt);if(S==='play')drw()}
 else if(S==='atk'){atkU(dt);if(S==='atk')atkD()}
 else{x.fillStyle='#000';x.fillRect(0,0,W,H)}
 requestAnimationFrame(loop)}

/* ---------- 입력 ---------- */
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if([' ','arrowleft','arrowright'].includes(k))e.preventDefault();if(e.repeat)return;
 if(S==='play'&&(k===' '||k==='e'))act();
 if(S==='atk'){if(k==='arrowleft'||k==='a')mv(-1);if(k==='arrowright'||k==='d')mv(1)}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
addEventListener('blur',()=>{keys={};touch.l=touch.r=0});
$('#g').addEventListener('pointerdown',e=>{if(S==='atk'){const r=$('#g').getBoundingClientRect();mv(e.clientX<r.left+r.width/2?-1:1)}});
for(const[id,k]of[['bl','l'],['br','r'],['bd','run']]){const b=$('#'+id);b.onpointerdown=e=>{e.preventDefault();touch[k]=1};['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,()=>touch[k]=0))}
$('#ba').onpointerdown=e=>{e.preventDefault();act()};
menu();requestAnimationFrame(loop);
