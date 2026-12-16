window.addEventListener('error',function(e){
  var d=document.createElement('div');
  d.style.cssText='position:fixed;left:0;right:0;bottom:0;background:#c00;color:#fff;padding:12px;font-size:13px;z-index:99';
  d.textContent='Error: '+e.message+' (baris '+e.lineno+')';
  document.body.appendChild(d);
});

const $=s=>document.querySelector(s);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=n=>Math.floor(Math.random()*n);
let T=null,run=0,AC;

function H(){try{return JSON.parse(localStorage.getItem('ao'))||{}}catch(e){return{}}}
function best(k){return H()[k]}
function setBest(k,v,low){
  const h=H();
  if(h[k]==null||(low?v<h[k]:v>h[k])){
    h[k]=v;
    try{localStorage.setItem('ao',JSON.stringify(h))}catch(e){}
    return true;
  }
  return false;
}
function inc(k){
  const h=H();h[k]=(h[k]||0)+1;
  try{localStorage.setItem('ao',JSON.stringify(h))}catch(e){}
  return h[k];
}
function tone(a,b,d,ty,v){
  try{
    AC=AC||new(window.AudioContext||window.webkitAudioContext)();
    const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;
    o.type=ty||'sine';
    o.frequency.setValueAtTime(a,n);
    o.frequency.linearRampToValueAtTime(b,n+d);
    g.gain.setValueAtTime(v||.15,n);
    g.gain.linearRampToValueAtTime(0,n+d);
    o.connect(g);g.connect(AC.destination);
    o.start();o.stop(n+d);
  }catch(e){}
}
function beep(f){tone(f,f,.15)}
function meow(){tone(450,850,.22,'triangle');setTimeout(()=>tone(850,420,.28,'triangle'),220)}
function speak(t){
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(t);
    u.lang='en-US';u.rate=.8;
    speechSynthesis.speak(u);
  }catch(e){}
}

function home(){
  run++;clearInterval(T);
  try{speechSynthesis.cancel()}catch(e){}
  $('#g').classList.add('hid');
  $('#res').classList.add('hid');
  $('#home').classList.remove('hid');
  const r=(k,u)=>best(k)!=null?'Rekor: '+best(k)+u:'Belum ada rekor';
  $('#h1').textContent=r('math',' poin');
  $('#h2').textContent=r('mem',' langkah');
  $('#h3').textContent=r('simon',' level');
  $('#h4').textContent=best('cat')?'Total elusan: '+best('cat')+' ❤️':'Santai, elus, dan tertawa';
}
function openG(t){
  run++;clearInterval(T);
  $('#home').classList.add('hid');
  $('#res').classList.add('hid');
  $('#g').classList.remove('hid');
  $('#ttl').textContent=t;
  $('#bar').classList.add('hid');
  $('#msg').textContent='';
  $('#body').innerHTML='';
}
function stat(a,b){
  $('#s1').innerHTML='<span>'+a[0]+'</span><b>'+a[1]+'</b>';
  $('#s2').innerHTML='<span>'+b[0]+'</span><b>'+b[1]+'</b>';
}
function fin(big,sub,again){
  clearInterval(T);run++;
  $('#rb').textContent=big;
  $('#rs').textContent=sub;
  $('#again').onclick=again;
  $('#res').classList.remove('hid');
}

/* 1. HITUNG KILAT */
function math(){
  openG('Hitung Kilat');
  let sc=0,t=45,streak=0,lock=false,ans;
  $('#bar').classList.remove('hid');
  const bi=$('#bar i');
  bi.style.transition='none';bi.style.width='100%';
  setTimeout(()=>bi.style.transition='width 1s linear',50);
  const upd=()=>stat(['Skor',sc],['Waktu',Math.max(0,t)+'s']);
  upd();
  T=setInterval(()=>{
    t--;bi.style.width=Math.max(0,t/45*100)+'%';upd();
    if(t<=0)end();
  },1000);
  function end(){
    const nb=setBest('math',sc);
    fin(sc+' poin',nb?'Rekor baru! 🎉':'Rekor: '+best('math')+' poin',math);
  }
  function next(){
    lock=false;
    const lv=Math.min(4,1+Math.floor(sc/5));
    let a,b,op=['+','-','×'][rnd(lv>1?3:2)];
    if(op==='×'){a=2+rnd(lv+6);b=2+rnd(lv+6);ans=a*b}
    else{
      a=5+rnd(lv*12);b=5+rnd(lv*12);
      if(op==='-'&&b>a)[a,b]=[b,a];
      ans=op==='+'?a+b:a-b;
    }
    const o=new Set([ans]);
    while(o.size<4){o.add(ans+(1+rnd(5))*(rnd(2)?1:-1))}
    const arr=[...o].sort(()=>Math.random()-.5);
    $('#body').innerHTML='<div class="q">'+a+' '+op+' '+b+'</div><div class="ans">'+
      arr.map(v=>'<button class="btn" data-v="'+v+'">'+v+'</button>').join('')+'</div>';
    $('#body').querySelectorAll('.btn').forEach(bt=>bt.onclick=()=>{
      if(lock||t<=0)return;
      lock=true;
      const ok=+bt.dataset.v===ans;
      bt.classList.add(ok?'ok':'no');
      if(ok){sc++;streak++}else{t=Math.max(0,t-3);streak=0}
      upd();
      $('#msg').textContent=streak>=3?'🔥 Beruntun x'+streak:(ok?'':'-3 detik');
      setTimeout(()=>{if(t>0)next()},ok?250:500);
    });
  }
  next();
}

/* 2. MEMORI KARTU */
function mem(){
  openG('Memori Kartu');
  const em=['🐱','🚀','🍕','⚽','🌈','🎸','🦊','💎'];
  const cs=[...em,...em].sort(()=>Math.random()-.5);
  let f=[],mv=0,ok=0,lock=false,t=0;
  const upd=()=>stat(['Langkah',mv],['Waktu',t+'s']);
  upd();
  T=setInterval(()=>{t++;upd()},1000);
  $('#msg').textContent='Cari semua pasangan kartu';
  $('#body').innerHTML='<div class="mem">'+cs.map(e=>'<button class="k">'+e+'</button>').join('')+'</div>';
  const ks=[...$('#body').querySelectorAll('.k')];
  ks.forEach((k,i)=>k.onclick=()=>{
    if(lock||k.classList.contains('on')||k.classList.contains('done'))return;
    k.classList.add('on');f.push(i);
    if(f.length===2){
      mv++;upd();
      const [a,b]=f;
      if(cs[a]===cs[b]){
        ks[a].className='k done';ks[b].className='k done';
        ok++;f=[];
        if(ok===8){
          const nb=setBest('mem',mv,1);
          fin(mv+' langkah',t+' detik · '+(nb?'Rekor baru! 🎉':'Rekor: '+best('mem')+' langkah'),mem);
        }
      }else{
        lock=true;
        setTimeout(()=>{ks[a].classList.remove('on');ks[b].classList.remove('on');f=[];lock=false},700);
      }
    }
  });
}

/* 3. URUTAN INGAT */
function simon(){
  openG('Urutan Ingat');
  const id=run;
  const col=['#ff6b8b','#25d0ab','#ffc857','#7c5cff'],fr=[262,330,392,523];
  let seq=[],lv=0,inp=0,can=false;
  $('#body').innerHTML='<div class="simon">'+col.map(c=>'<button class="pad" style="background:'+c+'"></button>').join('')+'</div>';
  const pads=[...$('#body').querySelectorAll('.pad')];
  const upd=()=>stat(['Level',lv],['Rekor',best('simon')||0]);
  async function flash(i,ms){
    pads[i].classList.add('lit');beep(fr[i]);
    await sleep(ms);
    pads[i].classList.remove('lit');
  }
  async function play(){
    can=false;$('#msg').textContent='Perhatikan...';
    await sleep(700);
    for(const s of seq){
      if(id!==run)return;
      await flash(s,Math.max(200,450-lv*15));
      await sleep(150);
    }
    if(id!==run)return;
    inp=0;can=true;$('#msg').textContent='Giliranmu!';
  }
  function nextLv(){
    if(id!==run)return;
    lv++;seq.push(rnd(4));upd();play();
  }
  pads.forEach((p,i)=>p.onclick=()=>{
    if(!can)return;
    flash(i,150);
    if(i!==seq[inp]){
      can=false;
      const done=lv-1;
      const nb=done>0&&setBest('simon',done);
      setTimeout(()=>fin(done+' level',nb?'Rekor baru! 🎉':'Rekor: '+(best('simon')||0)+' level',simon),400);
      return;
    }
    inp++;
    if(inp===seq.length){
      can=false;$('#msg').textContent='Bagus! 👍';
      setTimeout(nextLv,700);
    }
  });
  upd();nextLv();
}

/* 4. KUCING NYAMAN */
function cat(){
  openG('Kucing Nyaman');
  const id=run;
  let love=0,full=0,busy=false,tick=0;
  const talk=['Mrrp... di situ, enak...','Lagi dong, jangan berhenti!','Aku bukan guling, tapi boleh sih.','Dengkurku bunyi sendiri lho 😳','Hari ini kamu hebat. Aku yang bilang.','Sstt, aku lagi pura-pura sibuk.','Tangan kamu hangat, aku jadi betah.','Tarik napas... hembuskan... meong.','Aku punya 9 nyawa, 9 elusan juga boleh.'];
  const idle=['Halo? Kamu masih di situ? 👀','Aku nungguin dielus nih...','Ada semut lewat... aku curiga 🐜','Aku bukan tidur, cuma merem panjang.','Kalau lapar bilang ya, aku juga lapar.','Tadi aku mimpi jadi singa. Auman: meow.'];
  const food={'🐟':['Ikan! Aku terharu 😭','Nyam nyam, enak banget!'],'🍤':['Kerupuk! KRESS KRESS!','Renyah banget, suaranya bikin senang'],'🥛':['Susu... aku jadi punya kumis putih','Mrrp, hangat banget'],'🌶️':['PEDEEEES!! HUH HAH!!','Mulutku jadi naga! 🐉']};
  $('#body').innerHTML='<div class="catbox"><div class="bubble" id="bub"></div><div id="cat">😺</div></div><div class="food">'+
    Object.keys(food).map(f=>'<button data-f="'+f+'">'+f+'</button>').join('')+'</div>';
  const ct=$('#cat'),bub=$('#bub');
  const upd=()=>stat(['Sayang ❤️',love],['Kenyang',full+'%']);
  const say=t=>{bub.textContent=t};
  upd();say('Meong~ elus aku dong 😽');
  function face(e,cls,ms){
    ct.className='';void ct.offsetWidth;
    ct.textContent=e;ct.className=cls||'';
    setTimeout(()=>{if(id===run&&!busy){ct.textContent='😺';ct.className=''}},ms||700);
  }
  function fl(e){
    const s=document.createElement('span');
    s.className='fl';s.textContent=e;
    s.style.left=(25+rnd(50))+'%';s.style.top='55%';
    $('.catbox').appendChild(s);
    setTimeout(()=>s.remove(),1200);
  }
  ct.onclick=()=>{
    if(busy)return;
    love++;tick=0;inc('cat');upd();
    fl('❤️');tone(90,70,.2,'sawtooth',.08);
    if(love%12===0){
      face('😹','spin',900);say('Guling-guling! Aku nggak bisa berhenti 😹');
      tone(300,700,.3,'triangle');
    }else{
      face('😻','wob');
      if(love%4===0){say(talk[rnd(talk.length)]);meow()}
    }
  };
  $('.food').querySelectorAll('button').forEach(b=>b.onclick=()=>{
    if(busy)return;
    const f=b.dataset.f,l=food[f];
    tick=0;say(l[rnd(l.length)]);fl(f);
    if(f==='🌶️'){
      face('🙀','shake',1200);tone(200,900,.3,'square',.1);
      setTimeout(()=>{if(id===run){fl('🔥');say('Air! Mana air?! 💦')}},700);
      setTimeout(()=>{if(id===run){fl('💦');say('Hhh... oke. Sekarang aku pemberani.')}},1800);
      return;
    }
    full=Math.min(100,full+25);upd();
    face('😸','wob');meow();
    if(full>=100){
      busy=true;
      setTimeout(()=>{
        if(id!==run)return;
        say('Kenyang... ngantuk... zzz');
        ct.className='';ct.textContent='😽';
        for(let i=0;i<4;i++)setTimeout(()=>{if(id===run)fl('💤')},i*800);
        setTimeout(()=>{
          if(id!==run)return;
          busy=false;full=50;upd();
          ct.textContent='😺';say('Segar! Ayo main lagi 😼');meow();
        },3500);
      },900);
    }
  });
  T=setInterval(()=>{
    tick++;
    if(tick>=8&&!busy){say(idle[rnd(idle.length)]);tick=0}
  },1000);
}

/* 5. BELAJAR INGGRIS */
const WORDS=[
 {n:'Hewan',e:'🐾',w:[['🐱','cat','ket','kucing'],['🐶','dog','dog','anjing'],['🐦','bird','berd','burung'],['🐟','fish','fis','ikan'],['🐮','cow','kau','sapi'],['🐴','horse','hors','kuda'],['🦆','duck','dak','bebek'],['🐰','rabbit','rébit','kelinci']]},
 {n:'Buah',e:'🍎',w:[['🍎','apple','épel','apel'],['🍌','banana','banéna','pisang'],['🍊','orange','orenj','jeruk'],['🍇','grape','greip','anggur'],['🥭','mango','ménggo','mangga'],['🍉','watermelon','wótermélon','semangka'],['🍓','strawberry','stróberi','stroberi'],['🍋','lemon','lémon','lemon']]},
 {n:'Warna',e:'🎨',w:[['🔴','red','red','merah'],['🔵','blue','blu','biru'],['🟢','green','grin','hijau'],['🟡','yellow','yélo','kuning'],['⚫','black','blek','hitam'],['⚪','white','wait','putih'],['🟣','purple','pérpel','ungu'],['🟠','orange','orenj','oranye']]},
 {n:'Angka',e:'🔢',w:[['1️⃣','one','wan','satu'],['2️⃣','two','tu','dua'],['3️⃣','three','tri','tiga'],['4️⃣','four','for','empat'],['5️⃣','five','faiv','lima'],['6️⃣','six','siks','enam'],['7️⃣','seven','séven','tujuh'],['8️⃣','eight','eit','delapan']]},
 {n:'Tubuh',e:'🧍',w:[['👁️','eye','ai','mata'],['👂','ear','ir','telinga'],['👃','nose','nous','hidung'],['👄','mouth','maus','mulut'],['✋','hand','hend','tangan'],['🦶','foot','fut','kaki (telapak)'],['🦵','leg','leg','kaki (tungkai)'],['❤️','heart','hart','jantung']]},
 {n:'Sapaan',e:'👋',w:[['👋','hello','helóu','halo'],['🙏','thank you','thenk yu','terima kasih'],['🙇','sorry','sóri','maaf'],['🌅','good morning','gud mórning','selamat pagi'],['🌙','good night','gud nait','selamat malam'],['🥺','please','plis','tolong / silakan'],['✅','yes','yes','ya'],['❌','no','nou','tidak']]}
];

function eng(){
  openG('Belajar Inggris');
  stat(['Topik',WORDS.length],['Kata / topik',8]);
  $('#msg').textContent='Pilih topik, belajar dulu, lalu kuis';
  $('#body').innerHTML=WORDS.map((c,i)=>'<div class="card" data-i="'+i+'"><div class="ic" style="background:#ffffff14">'+c.e+'</div><div><b>'+c.n+'</b><small>'+(best('e'+i)!=null?'Rekor kuis: '+best('e'+i)+'/8':'Belum dicoba')+'</small></div></div>').join('');
  $('#body').querySelectorAll('.card').forEach(el=>el.onclick=()=>learn(+el.dataset.i,0));
}

function learn(i,k){
  const c=WORDS[i],w=c.w[k],last=k===c.w.length-1;
  stat(['Topik',c.n],['Kata',(k+1)+'/'+c.w.length]);
  $('#msg').textContent='Tap 🔊 untuk dengar ucapannya';
  $('#body').innerHTML='<div style="text-align:center"><div style="font-size:110px;line-height:1.2">'+w[0]+'</div>'+
    '<div style="font-size:44px;font-weight:800">'+w[1]+'</div>'+
    '<div style="opacity:.7;margin:6px 0">baca: '+w[2]+'</div>'+
    '<div style="font-size:26px;color:var(--d)">= '+w[3]+'</div>'+
    '<button class="go" id="spk" style="margin-top:18px">🔊 Dengar</button></div>'+
    '<div class="nav"><button class="back" id="pv">← '+(k===0?'Topik':'Sebelumnya')+'</button>'+
    '<button class="go" id="nx">'+(last?'Mulai Kuis ▶':'Lanjut →')+'</button></div>';
  $('#spk').onclick=()=>speak(w[1]);
  $('#pv').onclick=()=>k===0?eng():learn(i,k-1);
  $('#nx').onclick=()=>last?quiz(i):learn(i,k+1);
  speak(w[1]);
}

function quiz(i){
  openG('Kuis: '+WORDS[i].n);
  const id=run,c=WORDS[i];
  const qs=[...c.w].sort(()=>Math.random()-.5);
  let n=0,ok=0,lock=false;
  const upd=()=>stat(['Soal',Math.min(n+1,qs.length)+'/'+qs.length],['Benar',ok]);
  function next(){
    if(n>=qs.length){
      const nb=setBest('e'+i,ok);
      const st=ok>=7?'⭐⭐⭐':ok>=5?'⭐⭐':'⭐';
      fin(ok+'/'+qs.length+' '+st,(ok===qs.length?'Sempurna! ':ok>=5?'Bagus! ':'Ayo ulangi lagi, pasti bisa. ')+(nb?'Rekor baru!':'Rekor: '+best('e'+i)+'/8'),()=>quiz(i));
      return;
    }
    lock=false;upd();
    const w=qs[n],t=rnd(3);
    const others=c.w.filter(x=>x!==w).sort(()=>Math.random()-.5).slice(0,3);
    const opts=[w,...others].sort(()=>Math.random()-.5);
    let q,lab;
    if(t===0){
      q='<div style="font-size:100px;text-align:center;line-height:1.2">'+w[0]+'</div>';
      $('#msg').textContent='Apa bahasa Inggrisnya?';lab=x=>x[1];
    }else if(t===1){
      q='<div class="q" style="margin-bottom:8px">'+w[1]+'</div><div style="text-align:center;margin-bottom:14px"><button class="go" id="spk">🔊</button></div>';
      $('#msg').textContent='Pilih gambar yang tepat';lab=x=>x[0];
    }else{
      q='<div class="q">'+w[1]+'</div>';
      $('#msg').textContent='Apa artinya?';lab=x=>x[3];
    }
    $('#body').innerHTML=q+'<div class="ans">'+opts.map((x,j)=>{
      const L=String(lab(x));
      return '<button class="btn" data-j="'+j+'" style="font-size:'+(L.length>9?18:L.length>7?22:28)+'px">'+L+'</button>';
    }).join('')+'</div>';
    const sp=$('#spk');
    if(sp)sp.onclick=()=>speak(w[1]);
    if(t===1)speak(w[1]);
    const bs=[...$('#body').querySelectorAll('.btn')];
    bs.forEach((bt,j)=>bt.onclick=()=>{
      if(lock)return;
      lock=true;
      const right=opts[j]===w;
      bt.classList.add(right?'ok':'no');
      if(!right)bs[opts.indexOf(w)].classList.add('ok');
      if(right)ok++;
      upd();
      speak(w[1]);
      $('#msg').textContent=right?'Benar! 👍':w[1]+' = '+w[3];
      setTimeout(()=>{if(id!==run)return;n++;next()},right?1000:1900);
    });
  }
  next();
}

/* TOMBOL MENU */
const GO={math,mem,simon,cat,eng};
document.querySelectorAll('[data-go]').forEach(el=>el.addEventListener('click',()=>GO[el.dataset.go]()));
$('#back').addEventListener('click',home);
$('#back2').addEventListener('click',home);

home();
window.APP_OK=1;
