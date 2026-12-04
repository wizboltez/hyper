// Coordinates are in each drawing's original crop. Each influence is centered on
// a paw, shoulder or tail tip and falls off into the surrounding coat.
const flowerCatRigs = {
  run: [[32,192,24,39,12,-10,0],[69,201,23,34,-12,12,0],[126,177,26,44,10,-9,1.6],[149,22,18,65,9,2,1]],
  sleep: [[97,82,53,24,0,-1.3,0]],
  stand: [[34,192,25,40,-7,10,0],[69,198,24,40,3,10,.25],[132,177,29,40,6,5,.25],[150,23,18,58,-8,-1,.4]],
  stretch: [[26,41,42,17,-13,-8,0],[35,102,44,19,-13,8,.35],[199,91,32,23,10,-4,0],[89,79,63,45,-3,2,0]],
  sit: [[79,83,26,20,-5,3,0],[77,149,36,19,-6,1,.5],[172,132,32,20,3,-6,.6]],
  hug: [[85,81,26,23,5,3,0],[124,135,25,26,4,-6,.5],[20,147,26,20,1,-8,.9]],
  play: [[83,75,22,20,-7,-5,0],[155,125,27,27,6,-7,.8],[19,111,21,29,-5,4,.3]],
  pounce: [[70,36,22,22,-6,-8,0],[137,75,20,26,7,-7,.6],[16,62,17,32,-5,-8,.3]],
};
function createFlowerCat(svg, poses) {
  const el = name => document.createElementNS("http://www.w3.org/2000/svg", name);
  const body = el("g"), groups = new Map();
  svg.replaceChildren(body);
  let previousPose;
  function build(pose) {
    const [transform, paths] = poses[pose === "stand" ? "run" : pose === "sleep" ? "stretch" : pose];
    const group = el("g");
    group.setAttribute("transform", transform);
    for (const [fill, d] of paths) {
      const path = el("path");
      if (pose === "sleep" && fill === "#fff") {
        path.setAttribute("d", "M148 56q6 5 12 -1m3 -1q6 5 12 -1");
        path.setAttribute("fill","none");
        path.setAttribute("stroke","var(--miso-eyes, #fff)");
        path.setAttribute("stroke-width","2.5");
        path.setAttribute("stroke-linecap","round");
        group.append(path);
        continue;
      }
      const isCoat = /^#(?:000|([0-9a-f]{2})\1\1)$/i.test(fill);
      path.setAttribute("fill", isCoat ? `var(--miso-coat-${fill.slice(1)}, ${fill})` : fill === "#fff" ? "var(--miso-eyes, #fff)" : fill);
      path.setAttribute("d", d);
      const frames = Array.from({length:9}, (_, frame) => {
        if (!frame || frame === 8) return d;
        const angle = frame * Math.PI / 4;
        return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, sx, sy) => {
          const x = Number(sx), y = Number(sy);
          let dx = 0, dy = 0;
          for (const [cx,cy,rx,ry,ax,ay,delay] of flowerCatRigs[pose]) {
            const weight = Math.exp(-(((x-cx)/rx)**2 + ((y-cy)/ry)**2));
            const swing = pose === "run" ? Math.sin(angle+delay)-Math.sin(delay) :
              (Math.cos(delay)-Math.cos(angle+delay))*.5;
            dx += ax * swing * weight;
            dy += ay * (pose === "run" ? Math.cos(angle+delay)-Math.cos(delay) : swing) * weight;
          }
          return (x+dx).toFixed(1)+" "+(y+dy).toFixed(1);
        });
      });
      const animation = el("animate");
      animation.setAttribute("attributeName","d");
      animation.setAttribute("values",frames.join(";"));
      animation.setAttribute("dur","1s");
      animation.setAttribute("repeatCount","indefinite");
      path.append(animation);
      group.append(path);
    }
    groups.set(pose, group);
    return group;
  }
  function draw(pose, cycle, mirror, progress) {
    if (pose !== previousPose) {
      const next = groups.get(pose) || build(pose);
      const old = body.lastElementChild;
      body.replaceChildren(next);
      if (old && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        body.prepend(old);
        const fade = old.animate([{opacity:1},{opacity:0}], {duration:140,fill:"forwards"});
        fade.onfinish = () => { if (body.lastElementChild !== old) old.remove(); fade.cancel(); };
        next.animate([{opacity:0},{opacity:1}], {duration:140});
      }
      previousPose = pose;
    }
    svg.pauseAnimations();
    svg.setCurrentTime(cycle % 1);
    const angle = cycle * Math.PI*2;
    const bounce = pose === "run" ? -4*(1-Math.cos(angle*2)) : 0;
    body.setAttribute("transform", `translate(${mirror ? 220 : 0} ${bounce}) scale(${mirror ? -1 : 1} 1)`);
  }
  return {draw};
}

// The bundled CC BY-SA recording is credited in AUDIO-LICENSE.txt.
function createCatVoice() {
  let context, loading, playing, enabled = true, disposed = false, latest = 0;
  function unlock() {
    if (!enabled || disposed || !window.AudioContext) return;
    try {
      context ||= new AudioContext();
      if (context.state !== "running") context.resume().catch(()=>{});
      if (!loading) {
        const sample = typeof module !== "undefined" ? require("./meow-data.js") : globalThis.HyperMeow;
        const bytes = Uint8Array.from(atob(sample), c => c.charCodeAt(0));
        loading = context.decodeAudioData(bytes.buffer).catch(()=>null);
      }
    } catch { /* A host page may disable audio. */ }
  }
  async function meow() {
    const request = ++latest;
    const buffer = await loading;
    if (!buffer || !enabled || disposed || document.hidden || request !== latest || playing || context.state !== "running") return;
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffer; gain.gain.value = .35;
    source.connect(gain).connect(context.destination);
    playing = source;
    source.onended = () => { source.disconnect(); gain.disconnect(); if (playing === source) playing = null; };
    source.start();
  }
  return {unlock, meow, enable(value){enabled=value; if (!value) {latest++;playing?.stop();}}, destroy(){disposed=true;playing?.stop();context?.close().catch(()=>{});}};
}
function setCoatTheme(svg, dark) {
  for (const hex of ["000","090909","141414","212121","2e2e2e"]) {
    const shade = 249 - parseInt(hex.slice(0,2), 16);
    if (dark) svg.style.setProperty("--miso-coat-"+hex, `rgb(${shade} ${shade} ${shade})`);
    else svg.style.removeProperty("--miso-coat-"+hex);
  }
  svg.style.setProperty("--miso-eyes",dark ? "#282529" : "#fff");
}
if (typeof module !== "undefined") module.exports = {createFlowerCat,createCatVoice,setCoatTheme};
else globalThis.HyperFlowerCatArt = {createFlowerCat,createCatVoice,setCoatTheme};
