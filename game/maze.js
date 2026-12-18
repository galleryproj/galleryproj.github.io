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
  // Network updates raise a soft limit. Never seek the trail to a byte count.
  let loaded=0, shown=0, speed=0, elapsed=0, last=performance.now();
  let finish;
  const complete=new Promise(resolve=>{finish=resolve;});
  function paint(time) {
    // Drop lost frame time during Unity compilation and background tab pauses.
    const dt=Math.max(0,Math.min(.033,(time-last)/1000));
    last=time;
    elapsed+=dt;
    const ready=loaded===1;
    const limit=ready?1:Math.min(.966,.095+.89*loaded);
    const gap=Math.max(0,limit-shown);
    const rhythm=1+.22*Math.sin(3.9*elapsed)+.13*Math.sin(7.1*elapsed+.4)+.09*Math.sin(1.7*elapsed);
    const cruise=Math.min(.39,gap*1.25)*rhythm;
    const requested=ready?Math.min(.48,Math.sqrt(2*gap)):cruise;
    speed+=(requested-speed)*(1-Math.exp(-dt*(ready?8:5)));
    shown=Math.min(limit,shown+speed*dt);
    if(reduced.matches) shown=ready?1:0;
    trail.style.strokeDashoffset=(length-10)*(1-shown);
    if(shown>=1) {
      window.removeEventListener('resize',orient);
      requestAnimationFrame(finish);
    } else if(svg.isConnected && !svg.style.display) {
      requestAnimationFrame(paint);
    }
  }
  trail.style.strokeDashoffset=length-10;
  requestAnimationFrame(paint);
  return value=>{
    loaded=Math.min(1,Math.max(value,loaded));
    svg.setAttribute('aria-valuenow',Math.floor(100*loaded));
    if(loaded===1) return complete;
  };
})();
