const slides=[...document.querySelectorAll('.slide')];
const dotsEl=document.getElementById('dots');
const ctrEl=document.getElementById('ctr');
let cur=0;
slides.forEach((_,i)=>{
  const d=document.createElement('div');
  d.className='dot'+(i===0?' on':'');
  d.onclick=()=>go(i);
  dotsEl.appendChild(d);
});
function trigger(slide){
  const items=slide.querySelectorAll('.item');
  items.forEach(el=>{
    el.style.transition='none';
    el.style.opacity='0';
    el.style.transform='translateY(16px)';
  });
  void slide.offsetWidth;
  items.forEach(el=>{el.style.transition=''});
  requestAnimationFrame(()=>{
    items.forEach(el=>{el.style.opacity='1';el.style.transform='translateY(0)'});
  });
}
function go(n){
  slides[cur].classList.remove('active');
  document.querySelectorAll('.dot')[cur].classList.remove('on');
  cur=((n%slides.length)+slides.length)%slides.length;
  slides[cur].classList.add('active');
  document.querySelectorAll('.dot')[cur].classList.add('on');
  ctrEl.textContent=`${cur+1}/${slides.length}`;
  trigger(slides[cur]);
}
document.getElementById('prev').onclick=()=>{ stopAuto(); go(cur-1); };
document.getElementById('next').onclick=()=>{ stopAuto(); go(cur+1); };
document.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key===' '){ stopAuto(); go(cur+1); }
  if(e.key==='ArrowLeft'){ stopAuto(); go(cur-1); }
  if(e.key==='Escape') closeModal();
});
let tx=0;
document.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
document.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-tx;
  if(Math.abs(dx)>40){ stopAuto(); dx<0?go(cur+1):go(cur-1); }
},{passive:true});

/* ── AUTOPLAY ── */
let autoTimer=null;
let autoSec=5;
const autoBtn=document.getElementById('autoBtn');
const modal=document.getElementById('modal');
const progbar=document.getElementById('progbar');
const progfill=document.getElementById('progfill');
const customSec=document.getElementById('customSec');

// Preset buttons
document.querySelectorAll('.preset').forEach(btn=>{
  btn.onclick=()=>{
    document.querySelectorAll('.preset').forEach(b=>b.classList.remove('selected'));
    btn.classList.add('selected');
    customSec.value=btn.dataset.s;
  };
});
// Pre-select 5s
document.querySelector('.preset[data-s="5"]').classList.add('selected');

autoBtn.onclick=()=>{
  if(autoTimer){ stopAuto(); return; }
  openModal();
};

function openModal(){ modal.classList.add('open'); }
function closeModal(){ modal.classList.remove('open'); }

document.getElementById('modal-cancel').onclick=closeModal;
modal.addEventListener('click',e=>{ if(e.target===modal) closeModal(); });

document.getElementById('modal-start').onclick=()=>{
  const val=parseInt(customSec.value)||5;
  autoSec=Math.max(1,Math.min(120,val));
  closeModal();
  startAuto();
};

function startAuto(){
  stopAuto();
  autoBtn.textContent='⏹';
  autoBtn.classList.add('playing');
  progbar.style.display='block';
  runStep();
}

function runStep(){
  // Animate progress bar
  progfill.style.transition='none';
  progfill.style.width='0%';
  void progfill.offsetWidth;
  progfill.style.transition=`width ${autoSec}s linear`;
  progfill.style.width='100%';

  autoTimer=setTimeout(()=>{
    if(cur===slides.length-1){
      stopAuto();
      return;
    }
    go(cur+1);
    runStep();
  }, autoSec*1000);
}

function stopAuto(){
  if(autoTimer){ clearTimeout(autoTimer); autoTimer=null; }
  autoBtn.textContent='▶';
  autoBtn.classList.remove('playing');
  progbar.style.display='none';
  progfill.style.transition='none';
  progfill.style.width='0%';
}

trigger(slides[0]);