const scene = document.querySelector('#scene');
const speech = document.querySelector('#speech');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const route = [
  ['01-hall','Светлый коридор галереи'],
  ['02-studio','Зал с картинами, скульптурами и посетителями',
    'Здесь мы планируем организовать<br>много <button>выставочных пространств</button><br>с различными экспонатами'],
  ['03-guide','Специалист за столом с макетом лабиринта',
    'Нам важно, чтобы посетителям было интересно. Для этого наш специальный специалист проектирует пространства так, чтобы их хотелось <span style="display:inline-block;white-space:nowrap"><button>исследовать</button>.</span> Правда, найти выход может оказаться слегка непросто'],
  ['04-close','Мира встречает вас у мастерской',
    'Конечно, вам всегда с удовольствием поможет наш прекрасный гид – Мира. Она будет рядом, чтобы рассказать вам о работах, задать правильные вопросы и, возможно, даже подтолкнуть в <button>правильном направлении</button>'],
  ['05-follow','Мира обращается к вам',
    '<span class="speaker">Мира</span>Игра представляет из себя языковой квест. Вы&nbsp;появитесь в пространстве лабиринта, и если захотите найти выход, стоит <button>прислушаться</button> к моим словам'],
  ['06-cashier','Мира у кассы',
    'Миру можно слушать, а можно читать, <span class="line">это регулируется в настройках.</span> Как их открыть, вам подскажут на <button>билете</button>'],
  [null,'Кассир в окошке',
    'Добрый день! Хотите приобрести входной билет?<div class="choices"><button>Да</button><button>Нет</button></div>'],
  [null,'Кассир в окошке',
    '«Мысли телефона»<p>В выставочном зале пока идёт ремонт</p><div class="choices"><button>К кассе</button><button>Ко входу</button></div>'],
  [null,'Кассир в окошке','Буду здесь, если передумаете<div class="choices"><button>К кассе</button><button>Ко входу</button></div>']
];
let step = 0, busy = false, front = scene.firstElementChild, prepared;
const opening = speech.innerHTML;
function prepare(name) {
  const v = document.createElement('video');
  v.muted = v.defaultMuted = v.playsInline = true;
  v.disablePictureInPicture = true;
  v.disableRemotePlayback = true;
  v.preload = 'auto';
  v.src = 'media/' + name + '.mp4';
  return v;
}
function release(el) {
  el.remove();
  if (el.tagName === 'VIDEO') {
    el.onended = el.onerror = null;
    el.pause();
    el.removeAttribute('src');
    el.load();
  }
}
function reveal(el, ms) {
  const old = front;
  front = el;
  el.style.opacity = 1;
  if (ms && !reduced.matches) {
    const fade = el.animate([{opacity:0},{opacity:1}],{duration:ms,easing:'ease-out'});
    fade.onfinish = () => release(old);
  } else release(old);
}
function show(n, focus = true) {
  step = n;
  busy = false;
  scene.setAttribute('aria-label',route[n][1]);
  speech.className = ['','','narration','narration','mira','settings'][n] ?? 'voice';
  speech.innerHTML = route[n][2] || opening;
  if (!reduced.matches) speech.animate([{opacity:0},{opacity:1}],{duration:260});
  if (focus) speech.querySelector('button').focus({preventScroll:true});
  prepared = !reduced.matches && route[n][0] ? prepare(route[n][0]) : null;
}
function still(n) {
  const img = new Image();
  img.alt = '';
  img.onload = img.onerror = () => {
    if (img.naturalWidth) {
      const layer = document.createElement('div');
      layer.className = 'still';
      layer.style.backgroundImage = 'url("media/stop-' + n + '.jpg")';
      scene.append(layer);
      reveal(layer,120);
    }
    show(n);
  };
  img.src = 'media/stop-' + n + '.jpg';
}
// Leave the last decoded frame on screen, including after the one hall performance.
function play(v, target, hall = false, fade = 0) {
  let visible = false, done = false;
  scene.append(v);
  const timeout = setTimeout(fail,12000);
  function started() {
    if (done || visible) return;
    visible = true;
    clearTimeout(timeout);
    reveal(v,fade);
    if (hall) show(1);
  }
  function fail() {
    if (done) return;
    done = true;
    clearTimeout(timeout);
    if (!visible) release(v);
    if (!hall || !visible) still(target);
  }
  v.onplaying = started;
  v.onerror = fail;
  v.onended = () => {
    if (done) return;
    started();
    done = true;
    if (hall) return;
    if (target === 1 && !reduced.matches) play(prepare('hall-loop'),1,true);
    else show(target);
  };
  v.play().catch(fail);
}
speech.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (busy || !button) return;
  const second = button === speech.querySelectorAll('button')[1];
  if (step === 6) return show(second ? 8 : 7);
  if (step > 6 && !second) return show(6);
  busy = true;
  speech.classList.add('busy');
  const target = step > 6 ? 0 : step + 1;
  if (step === 1 && front.tagName === 'VIDEO') front.pause();
  if (reduced.matches || target === 0) return still(target);
  play(prepared || prepare(route[step][0]),target,false,step === 1 ? 180 : 0);
});
show(0,false);
