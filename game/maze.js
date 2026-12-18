// A perfect maze. Each cell has one parent, so the trail always reaches the exit.
const mazeProgress = (() => {
  const svg = document.querySelector('#maze');
  const walls = document.querySelector('#walls');
  const trail = document.querySelector('#trail');
  const cols=39, rows=23, start=11*cols, exit=start+cols-1;
  const parent = new Int16Array(rows*cols).fill(-1);
  const stack = [start];
  let seed = 12;
  parent[start]=start;
  while (stack.length) {
    const cell=stack[stack.length-1], x=cell%cols;
    const next=[cell-cols,cell+cols];
    if (x) next.push(cell-1);
    if (x<cols-1) next.push(cell+1);
    const free=next.filter(n=>parent[n]===-1);
    if (!free.length) { stack.pop(); continue; }
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=free[Math.floor(seed/4294967296*free.length)];
    parent[n]=cell;
    stack.push(n);
  }
  const joined=(a,b)=>parent[a]===b || parent[b]===a;
  let grid='M0 110V0H390V110M0 120V230H390V120';
  for(let n=0;n<parent.length;n++) {
    const x=n%cols*10,y=Math.floor(n/cols)*10;
    if(x && !joined(n,n-1)) grid+='M'+x+' '+y+'v10';
    if(y && !joined(n,n-cols)) grid+='M'+x+' '+y+'h10';
  }
  const cells=[];
  for(let n=exit;n!==start;n=parent[n]) cells.push(n);
  const solution=cells.reverse().map(n=>[n%cols*10+5,Math.floor(n/cols)*10+5]);
  walls.setAttribute('d',grid);
  trail.setAttribute('d','M-10 115L5 115 '+solution.map(p=>p.join(' ')).join(' ')+' 400 115');
  function orient(){
    const vertical=matchMedia('(orientation:portrait)').matches;
    svg.setAttribute('viewBox',vertical?'-4 -12 238 414':'-12 -4 414 238');
    for(const path of [walls,trail]) path.setAttribute('transform',vertical?'translate(230 0) rotate(90)':'');
  }
  orient();
  window.addEventListener('resize',orient);
  const length=trail.getTotalLength();
  trail.style.strokeDasharray=length;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let target=0,current=0,frame=0,last=0;
  function paint(time) {
    const dt=Math.min(64,time-last);
    last=time;
    current=reduced.matches?target:Math.min(target,current+Math.max(.00004,(target-current)*.006)*dt);
    trail.style.strokeDashoffset=(length-10)*(1-current);
    frame=current<target?requestAnimationFrame(paint):0;
  }
  paint(0);
  return value=>{
    target=Math.min(1,Math.max(value,target));
    svg.setAttribute('aria-valuenow',Math.floor(100*target));
    if(!frame) frame=requestAnimationFrame(paint);
    if(target===1) return new Promise(resolve=>{
      function done(){
        if(frame) requestAnimationFrame(done);
        else { window.removeEventListener('resize',orient);resolve(); }
      }
      requestAnimationFrame(done);
    });
  };
})();
