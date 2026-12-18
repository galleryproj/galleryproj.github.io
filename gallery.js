const scene = document.querySelector('#scene');
const speech = document.querySelector('#speech');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// Code 128 C: start, three 00 pairs, checksum (105 % 103), stop.
const ticketNumber = '000000';
const ticketDescription = ['Выставка-лабиринт из', 'фотографий, скриншотов', 'и мемов с одного телефона'];
function ticketArt(compact = false) {
  const pattern = '211232' + '212222'.repeat(ticketNumber.length / 2) + '222221' + '2331112';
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
    <path d="M18 12H617M18 18H617M18 236H617M18 242H617" stroke="currentColor" opacity=".65"/>
    <image href="media/phone-maze.png" x="21" y="65" width="188" height="124" transform="${compact ? 'translate(10 -13) scale(1.1)' : 'scale(1)'}" style="filter:brightness(.24) sepia(.35) hue-rotate(295deg)"/>
    ${compact ? `<g class="ticket-name" text-anchor="start" font-size="64">
      <text x="275" y="111">Мысли</text>
      <text x="275" y="179">телефона</text>
    </g>` : `
    <g text-anchor="start">
      <text class="ticket-name" x="233" y="91" font-size="42">Мысли телефона</text>
      ${ticketDescription.map((line,i)=>`<text x="235" y="${133+i*28}" font-size="24">${line}</text>`).join('')}
    </g>`}
    <g font-size="29"><text x="727" y="68">Входной</text><text x="727" y="101">билет</text></g>
    <g transform="translate(667 144) scale(${120/x} 1)">${bars}</g>
    <text x="727" y="196" font-size="17" letter-spacing="4">${ticketNumber}</text>
  </svg>`;
}
const futureTicket = `<div class="future-ticket">
  <svg viewBox="0 0 818 254" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <path d="M2 2H621a14 14 0 0 0 28 0H816V252H649a14 14 0 0 0-28 0H2Z"/>
    <path d="M635 22V232" stroke-dasharray="5 7"/>
  </svg><span>Скоро</span></div>`;
const closeMenu = `<button class="close" aria-label="Закрыть">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg></button>`;
const pages = `<div class="pages">
  <button disabled aria-label="Предыдущая страница"><svg viewBox="0 0 32 24" aria-hidden="true"><path d="M11 4L3 12L11 20M3 12H29"/></svg></button>
  <button disabled aria-label="Следующая страница"><svg viewBox="0 0 32 24" aria-hidden="true"><path d="M21 4L29 12L21 20M29 12H3"/></svg></button>
</div>`;
const route = [
  ['01-hall','Светлый коридор галереи',
    '<h1>Добро пожаловать в нашу галерею!</h1><p>Хотите <button>больше</button> о ней узнать?</p>'],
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
    <div class="tickets"><button class="available" aria-label="Мысли телефона">${ticketArt(true)}</button>
    ${futureTicket.repeat(11)}</div>${pages}${closeMenu}`],
  [null,'Кассир в окошке','Буду здесь, если передумаете<div class="choices"><button>К кассе</button><button>Ко входу</button></div>'],
  [null,'Билет на выставку «Мысли телефона»',`<div class="selected-ticket" role="img" aria-label="${ticketDescription.join(' ')}">${ticketArt()}</div>
    <p>Это тестовая версия выставки<br>Работа над уровнем продолжается</p>
    <div class="ticket-actions">
      <button class="return"><span aria-hidden="true">← </span>К билетам</button>
      <button class="buy">Купить</button>
    </div>${closeMenu}`],
  [null,'Светлый коридор галереи',speech.innerHTML]
];
const entry = route.length - 1;
let step = 0, busy = false, front = scene.firstElementChild, prepared, skipTransition;
const connection = navigator.connection;
let lightVideo = Math.max(innerWidth,innerHeight) <= 1280 ||
  connection?.saveData || connection?.downlink < 5 ||
  ['slow-2g','2g','3g'].includes(connection?.effectiveType);
let ahead;
function prepare(name) {
  if (ahead?.dataset.clip === name) {
    const ready = ahead;
    ahead = null;
    return ready;
  }
  if (ahead) {
    release(ahead);
    ahead = null;
  }
  const v = document.createElement('video');
  v.dataset.clip = name;
  v.muted = v.defaultMuted = v.playsInline = true;
  v.disablePictureInPicture = true;
  v.disableRemotePlayback = true;
  v.preload = 'auto';
  v.src = (lightVideo ? 'media/light/' : 'media/') + name + '.mp4?v=2';
  return v;
}
function preloadAfter(v, name) {
  if (!name || reduced.matches || connection?.saveData) return;
  const check = () => {
    const ranges = v.buffered;
    if (!ranges.length || ranges.end(ranges.length - 1) < v.duration - .1) return;
    v.onprogress = null;
    if (busy && !ahead) ahead = prepare(name);
  };
  v.onprogress = check;
  check();
}
function release(el) {
  el.remove();
  if (el.tagName === 'VIDEO') {
    el.onprogress = el.onwaiting = el.onplaying = el.onended = el.onerror = null;
    el.pause();
    el.removeAttribute('src');
    el.load();
  }
}
function reveal(el, ms) {
  const old = front;
  front = el;
  el.style.opacity = 1;
  // Keep the previous frame underneath until the new layer has been painted.
  if (!reduced.matches) {
    ms = ms || 100;
    const fade = el.animate([{opacity:0},{opacity:1}],{duration:ms,easing:'ease-out'});
    fade.onfinish = () => release(old);
  } else requestAnimationFrame(() => requestAnimationFrame(() => release(old)));
}
function show(n, focus = true) {
  skipTransition = null;
  step = n;
  busy = false;
  scene.setAttribute('aria-label',route[n][1]);
  speech.className = ['','','narration','narration','mira','settings','voice','box-office','voice','box-office notice','entry'][n];
  speech.innerHTML = route[n][2];
  if (n === 7 || n === 9) {
    speech.setAttribute('role','dialog');
    speech.setAttribute('aria-modal','true');
    speech.setAttribute('aria-label',route[n][1]);
    scene.setAttribute('aria-label',route[6][1]);
  } else {
    for (const attr of ['role','aria-modal','aria-label']) speech.removeAttribute(attr);
  }
  if (!reduced.matches) speech.animate([{opacity:0},{opacity:1}],{duration:260});
  if (focus) speech.querySelector(n === 9 ? '.buy' : 'button').focus({preventScroll:true});
  prepared = !reduced.matches && route[n][0] ? prepare(route[n][0]) : null;
}
function still(n, background = n) {
  const img = new Image();
  img.alt = '';
  img.onload = img.onerror = () => {
    if (img.naturalWidth) {
      const layer = document.createElement('div');
      layer.className = 'still';
      layer.style.backgroundImage = 'url("media/stop-' + background + '.jpg")';
      scene.append(layer);
      reveal(layer,120);
    }
    show(n);
  };
  img.src = 'media/stop-' + background + '.jpg';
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
    else preloadAfter(v, target === 1 ? 'hall-loop' : route[target][0]);
  }
  function fail() {
    if (done) return;
    done = true;
    v.onprogress = null;
    skipTransition = null;
    clearTimeout(timeout);
    if (!visible) release(v);
    if (!hall || !visible) still(target);
  }
  skipTransition = () => {
    v.pause();
    fail();
  };
  // "playing" can fire before a browser has composited the first video frame.
  v.onplaying = () => {
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(started);
    else requestAnimationFrame(() => requestAnimationFrame(started));
  };
  v.onerror = fail;
  v.onwaiting = () => {
    if (visible && !done) lightVideo = true;
  };
  v.onended = () => {
    if (done) return;
    started();
    v.onprogress = null;
    done = true;
    if (hall) return;
    if (target === 1 && !reduced.matches) play(prepare('hall-loop'),1,true);
    else show(target);
  };
  v.play().catch(fail);
}
speech.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (busy || !button || button.disabled) return;
  if (button.classList.contains('close')) return show(6);
  const second = button === speech.querySelectorAll('button')[1];
  if (step === entry) {
    if (!second) return show(0);
    busy = true;
    return still(7,6);
  }
  if (step === 6) return show(second ? 8 : 7);
  if (step === 7) return show(button.classList.contains('available') ? 9 : 6);
  if (step === 9 && button.classList.contains('return')) return show(7);
  if (step === 9) {
    history.replaceState(null, '', '#tickets');
    location.assign('game/');
    return;
  }
  if (step === 8 && !second) return show(6);
  busy = true;
  speech.classList.add('busy');
  if (step === 8) return still(entry,0);
  const target = step + 1;
  if (step === 1 && front.tagName === 'VIDEO') front.pause();
  if (reduced.matches) return still(target);
  play(prepared || prepare(route[step][0]),target,false,step === 1 ? 180 : 0);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.altKey && !event.ctrlKey && !event.metaKey && !event.isComposing) {
    event.preventDefault();
    if (event.repeat) return;
    if (busy) return skipTransition?.();
    const focused = speech.querySelector('button:focus');
    (focused || speech.querySelector('button:enabled'))?.click();
    return;
  }
  if (event.key !== 'Escape' || busy) return;
  if (step === 9) show(7);
  else if (step === 7 || step === 8) show(6);
});
if (location.hash === '#tickets') {
  scene.firstElementChild.style.backgroundImage = 'url("media/stop-6.jpg")';
  show(7,false);
  history.replaceState(null, '', location.pathname + location.search);
} else show(entry,false);

// Give the route videos first use of the connection.
function readyForBackgroundData() {
  const buffered = video => !video || video.tagName !== 'VIDEO' ||
    video.ended || video.error || (video.buffered.length &&
      video.buffered.end(video.buffered.length-1) >= video.duration-.15);
  return step>=6 || reduced.matches || (buffered(front) && buffered(prepared) && buffered(ahead));
}
setTimeout(()=>exhibitionData.warm(readyForBackgroundData).catch(()=>{}),800);
