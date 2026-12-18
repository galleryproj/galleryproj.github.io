const canvas = document.querySelector('canvas');
const load = document.querySelector('#load');
const progress = document.querySelector('progress');
const message = document.querySelector('[role=status]');
const retry = document.querySelector('#retry');
function fail(error) {
  console.error(error);
  progress.remove();
  message.textContent = 'Не удалось загрузить выставку. Проверьте подключение и поддержку WebGL 2 в браузере';
  retry.hidden = false;
}
async function loadData() {
  const manifest = await fetch('Build/parts.json?v=room1', {cache:'no-cache'});
  if (!manifest.ok) throw Error('Missing data manifest');
  const parts = await manifest.json();
  const total = parts.reduce((bytes, part) => bytes + part.size, 0);
  const buffers = [];
  let next = 0, loaded = 0;
  async function worker() {
    while (next < parts.length) {
      const i = next++;
      const part = parts[i];
      for (let attempt = 0; ; attempt++) {
        try {
          const response = await fetch('Build/' + part.file, {
            integrity:part.integrity, cache:attempt ? 'reload' : 'default'
          });
          if (!response.ok) throw Error('HTTP ' + response.status);
          const blob = await response.blob();
          if (blob.size !== part.size) throw Error('Incomplete file ' + part.file);
          buffers[i] = blob;
          loaded += blob.size;
          progress.value = .8 * loaded / total;
          break;
        } catch (error) {
          if (attempt === 2) throw error;
          await new Promise(resolve => setTimeout(resolve, 750 * (attempt + 1)));
        }
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  return URL.createObjectURL(new Blob(buffers, {type:'application/octet-stream'}));
}
async function playGame() {
  if (!document.createElement('canvas').getContext('webgl2')) throw Error('WebGL 2 unavailable');
  const script = document.createElement('script');
  script.src = 'Build/Game.loader.js?v=room1';
  await new Promise((resolve,reject) => {
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  const dataUrl = await loadData();
  await createUnityInstance(canvas, {
    dataUrl,
    cacheControl: () => 'no-store',
    frameworkUrl: 'Build/Game.framework.js.unityweb?v=room1',
    codeUrl: 'Build/Game.wasm.unityweb?v=room1',
    companyName: 'galleryproj',
    productName: 'Мысли телефона',
    productVersion: '0.1.0',
    devicePixelRatio: Math.min(1.5, window.devicePixelRatio),
    showBanner(text, kind) {
      if (kind === 'error') fail(text);
      else console.warn(text);
    }
  }, fraction => {
    progress.value = .8 + .2 * fraction;
    if (fraction >= .9) message.textContent = 'Открываем выставку';
  }).finally(() => URL.revokeObjectURL(dataUrl));
  load.remove();
  canvas.focus();
}
playGame().catch(fail);
