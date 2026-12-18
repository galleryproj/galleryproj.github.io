const canvas = document.querySelector('canvas');
const load = document.querySelector('#load');
function fail(error) {
  console.error(error);
  document.querySelector('#maze').style.display='none';
  document.querySelector('#error').hidden=false;
}
async function playGame() {
  if (!document.createElement('canvas').getContext('webgl2')) throw Error('WebGL 2 unavailable');

  const script = document.createElement('script');
  script.src = 'Build/Game.loader.js?v=worker1';
  const loader = new Promise((resolve,reject) => {
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  const [urls] = await Promise.all([exhibitionData.load(f=>mazeProgress(.91*f)),loader]);
  await createUnityInstance(canvas, {
    ...urls,
    cacheControl: () => 'no-store',
    companyName: 'galleryproj',
    productName: 'Мысли телефона',
    productVersion: '0.1.0',
    devicePixelRatio: Math.min(1.5, window.devicePixelRatio),
    showBanner(text, kind) {
      if (kind === 'error') fail(text);
      else console.warn(text);
    }
  }, fraction => {
    mazeProgress(.91 + .07 * fraction);
  }).finally(() => Object.values(urls).forEach(url=>URL.revokeObjectURL(url)));
  await mazeProgress(1);
  load.remove();
  canvas.focus();
}
playGame().catch(fail);
