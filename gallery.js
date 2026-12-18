const scene = document.querySelector('#scene');
const speech = document.querySelector('#speech');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// Ticket proportions and key layout from GalleryStartMenu in GalleryMaze.
function ticketArt() {
  const keys = [
    [[0,'Tab',1.5],[1.5,'Q'],[2.5,'W'],[3.5,'E'],[4.5,'R']],
    [[0,'Caps',1.75],[1.75,'A'],[2.75,'S'],[3.75,'D'],[4.75,'F']]
  ].map((row,y)=>row.map(([x,key,span=1])=>{
    const active = ['W','A','S','D'].includes(key);
    const width = span*44-5;
    return `<g transform="translate(${x*44} ${y*44})">
      <rect width="${width}" height="39" rx="3" stroke="currentColor" stroke-width="2" fill="${active?'currentColor':'none'}"/>
      <text x="${width/2}" y="26" font-size="${span>1?16:20}" fill="${active?'#cbdced':'currentColor'}">${key}</text></g>`;
  }).join('')).join('');
  const pattern = '11221132111143211112121122323211111421221111121222131';
  let x=0;
  const bars = Array.from(pattern,(digit,i)=>{
    const start=x;
    x+=Number(digit);
    return i%2 ? '' : `<rect x="${start}" width="${digit}" height="27"/>`;
  }).join('');
  return `<svg class="ticket" viewBox="0 0 818 254" aria-hidden="true" text-anchor="middle" fill="currentColor">
    <path d="M0 0H622Q624 12 635 13V241Q624 242 622 254H0Z" fill="#cbdced"/>
    <path d="M648 0H818V254H648Q646 242 635 241V13Q646 12 648 0" fill="#a88484"/>
    <path d="M635 18V236" stroke="var(--paper)" stroke-width="5" stroke-dasharray="1 9" stroke-linecap="round"/>
    <path d="M18 12H234M18 18H234M401 12H617M401 18H617M18 236H617M18 242H617" stroke="currentColor" opacity=".65"/>
    <text x="317" y="21" font-size="17">Esc — Настройки</text>
    <path d="M317 51V203" stroke="currentColor" opacity=".25"/>
    <g transform="translate(35 65)">${keys}</g>
    <g transform="translate(447 64)" fill="none" stroke="currentColor" stroke-width="3">
      <rect x="1" y="1" width="56" height="84" rx="26"/>
      <path d="M2 32V27Q2 2 28 2V32Z" fill="#a88484" stroke="none"/>
      <path d="M1 33H57M29 1V33"/><rect x="26" y="11" width="6" height="14" rx="3" fill="currentColor"/>
    </g>
    <g font-size="26"><text x="158" y="193">Движение</text><text x="476" y="193">Взаимодействие</text></g>
    <image href="media/phone-maze.png" x="665" y="19" width="124" height="82" style="filter:brightness(.24) sepia(.35) hue-rotate(295deg)"/>
    <g class="ticket-name" font-size="24"><text x="727" y="129">Мысли</text><text x="727" y="152">телефона</text></g>
    <g transform="translate(667 182) scale(${120/x} 1)">${bars}</g>
    <text x="727" y="231" font-size="14">№ 000 001</text>
  </svg>`;
}
const futureTicket = `<div class="future-ticket">
  <svg viewBox="0 0 818 254" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <path d="M2 2H621a14 14 0 0 0 28 0H816V252H649a14 14 0 0 0-28 0H2Z"/>
    <path d="M635 22V232" stroke-dasharray="5 7"/>
  </svg><span>Скоро</span></div>`;
const route = [
  ['01-hall','Светлый коридор галереи'],
  ['02-studio','Зал с картинами, скульптурами и посетителями',
    'Здесь мы планируем организовать<br>много <button>выставочных пространств</button><br>с различными экспонатами'],
  ['03-guide','Специалист за столом с макетом лабиринта',
    'Нам важно, чтобы посетителям было интересно. Для этого наш специальный&nbsp;специалист проектирует пространства так, чтобы их хотелось <span style="display:inline-block;white-space:nowrap"><button>исследовать</button>.</span> Правда, найти&nbsp;выход может оказаться слегка непросто'],
  ['04-close','Мира встречает вас у мастерской',
    'Конечно, вам всегда с удовольствием поможет наш прекрасный гид – Мира. Она&nbsp;будет рядом, чтобы рассказать вам о работах, задать правильные вопросы и, возможно, даже подтолкнуть в <button>правильном направлении</button>'],
  ['05-follow','Мира обращается к вам',
    '<span class="speaker">Мира</span>Игра представляет из себя языковой квест. Вы появитесь в пространстве лабиринта, и если захотите найти выход, стоит <button>прислушаться</button> к моим словам'],
  ['06-cashier','Мира у кассы',
    'Миру можно слушать, а можно читать, <span class="line">это регулируется в настройках.</span> Как их открыть, вам подскажут на <button>билете</button>'],
  [null,'Кассир в окошке',
    'Добрый день! Хотите приобрести входной билет?<div class="choices"><button>Да</button><button>Нет</button></div>'],
  [null,'Выбор билета',`<h1>Выберите билет</h1>
    <div class="tickets"><button class="available" aria-label="Мысли телефона">${ticketArt()}</button>
    ${futureTicket.repeat(3)}</div><button class="return">К кассе</button>`],
  [null,'Кассир в окошке','Буду здесь, если передумаете<div class="choices"><button>К кассе</button><button>Ко входу</button></div>'],
  [null,'Билет на выставку «Мысли телефона»',`<div class="selected-ticket">${ticketArt()}</div>
    <h1>«Мысли телефона»</h1>
    <p>Уровень проходит тестирование.<br>Вход для посетителей откроется позже</p>
    <button class="return">К билетам</button>`]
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
  speech.className = ['','','narration','narration','mira','settings','voice','box-office','voice','box-office notice'][n];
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
  if (step === 7) return show(button.classList.contains('available') ? 9 : 6);
  if (step === 9) return show(7);
  if (step === 8 && !second) return show(6);
  busy = true;
  speech.classList.add('busy');
  const target = step > 6 ? 0 : step + 1;
  if (step === 1 && front.tagName === 'VIDEO') front.pause();
  if (reduced.matches || target === 0) return still(target);
  play(prepared || prepare(route[step][0]),target,false,step === 1 ? 180 : 0);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || busy) return;
  if (step === 9) show(7);
  else if (step === 7 || step === 8) show(6);
});
show(0,false);
