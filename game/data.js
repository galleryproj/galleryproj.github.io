// Both pages use the same content-addressed, integrity-checked chunks.
const exhibitionData = (() => {
  const base = new URL('Build/',document.currentScript.src);
  const manifest = new URL('parts.json?v=worker1',base);
  async function parts() {
    const response = await fetch(manifest,{cache:'no-cache'});
    if (!response.ok) throw Error('Missing data manifest');
    return response.json();
  }
  async function storage() {
    try { return await caches.open('gallery-photos-v1'); }
    catch { return null; }
  }
  async function read(part, cache, background, onBytes) {
    const url = new URL(part.file,base);
    const cached = cache && await cache.match(url).catch(()=>null);
    if (cached) {
      const file = await cached.blob();
      if (file.size === part.size) { onBytes(file.size); return file; }
    }
    const response = await fetch(url,{
      cache:cache?'no-store':'default',
      priority:background?'low':'auto'
    });
    if (!response.ok) throw Error('HTTP '+response.status);
    const reader = response.body.getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.byteLength;
      onBytes(size);
    }
    if (size !== part.size) throw Error('Incomplete file '+part.file);
    const blob = new Blob(chunks);
    const sum = await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
    if ('sha256-'+btoa(String.fromCharCode(...new Uint8Array(sum))) !== part.integrity)
      throw Error('Invalid data '+part.file);
    if (cache) {
      try { await cache.put(url,new Response(blob)); }
      catch (error) { if (background) throw error; }
    }
    return blob;
  }
  async function warm(ready) {
    if (location.protocol==='file:' || navigator.connection?.saveData) return;
    const cache = await storage();
    if (!cache) return;
    const files = await parts();
    for (const part of files) {
      while (document.hidden || !ready()) await new Promise(resolve=>setTimeout(resolve,500));
      await read(part,cache,true,()=>{});
    }
  }
  async function load(report) {
    const [files,cache] = await Promise.all([parts(),storage()]);
    const total = files.reduce((n,f)=>n+f.size,0);
    const counts = files.map(()=>0);
    const buffers = [];
    let next = 0;
    async function worker() {
      while (next < files.length) {
        const i = next++;
        for (let attempt=0;;attempt++) {
          try {
            buffers[i] = await read(files[i],cache,false,bytes=>{
              counts[i] = bytes;
              report(counts.reduce((a,b)=>a+b,0)/total);
            });
            break;
          } catch (error) {
            if (attempt===2) throw error;
            await new Promise(resolve=>setTimeout(resolve,750*(attempt+1)));
          }
        }
      }
    }
    await Promise.all([worker(),worker(),worker()]);
    if (cache) {
      const keep = new Set(files.map(p=>new URL(p.file,base).href));
      cache.keys().then(keys=>Promise.all(keys.filter(k=>!keep.has(k.url)).map(k=>cache.delete(k)))).catch(()=>{});
    }
    return URL.createObjectURL(new Blob(buffers,{type:'application/octet-stream'}));
  }
  return {warm,load};
})();
