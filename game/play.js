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
  await new Promise((resolve,reject) => {
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  const dataUrl = await exhibitionData.load(f=>mazeProgress(.82*f));
  await createUnityInstance(canvas, {
    dataUrl,
    cacheControl: () => 'no-store',
    frameworkUrl: 'Build/Game.framework.js.unityweb?v=worker1',
    codeUrl: 'Build/Game.wasm.unityweb?v=worker1',
    companyName: 'galleryproj',
    productName: 'Мысли телефона',
    productVersion: '0.1.0',
    devicePixelRatio: Math.min(1.5, window.devicePixelRatio),
    showBanner(text, kind) {
      if (kind === 'error') fail(text);
      else console.warn(text);
    }
  }, fraction => {
    mazeProgress(.82 + .16 * fraction);
  }).finally(() => URL.revokeObjectURL(dataUrl));
  await mazeProgress(1);
  load.remove();
  canvas.focus();
}
playGame().catch(fail);
