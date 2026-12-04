// Coordinates are in each drawing's original crop. Each influence is centered on
// a paw, shoulder or tail tip and falls off into the surrounding coat.
const flowerCatRigs = {
  run: [[32,192,24,39,12,-10,0],[69,201,23,34,-12,12,0],[126,177,26,44,10,-9,1.6],[149,22,18,65,9,2,1]],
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
    const [transform, paths] = poses[pose === "stand" ? "run" : pose];
    const group = el("g");
    group.setAttribute("transform", transform);
    for (const [fill, d] of paths) {
      const path = el("path");
      path.setAttribute("fill", fill);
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
    const roll = pose === "play" ? 360 * (progress - Math.sin(progress*Math.PI*2)/(Math.PI*2)) : 0;
    const bounce = pose === "run" ? -4*(1-Math.cos(angle*2)) : 0;
    const tilt = pose === "run" ? Math.sin(angle)*2 : pose === "pounce" ? Math.sin(progress*Math.PI)*-12 : 0;
    const scale = 1 - .18 * Math.sin(roll * Math.PI/180)**2;
    body.setAttribute("transform",`translate(110 ${96+bounce}) rotate(${roll+tilt}) scale(${mirror?-scale:scale} ${scale}) translate(-110 -96)`);
  }
  return {draw};
}

// The audio clock starts after a gesture on the page, including for an
// extension installed on a site with browser autoplay restrictions.
function createCatVoice() {
  let context, enabled = true, lastBeat = -1;
  function unlock() {
    if (!enabled || !window.AudioContext) return;
    try {
      context ||= new AudioContext();
      if (context.state !== "running") context.resume().catch(()=>{});
    } catch { /* Audio can be disabled by the host page. */ }
  }
  function meow() {
    if (!enabled || context?.state !== "running" || document.hidden) return;
    const now=context.currentTime, voice=context.createOscillator(), gain=context.createGain(), throat=context.createBiquadFilter();
    voice.type="sawtooth"; throat.type="lowpass"; throat.frequency.setValueAtTime(1150,now);
    throat.frequency.exponentialRampToValueAtTime(660,now+.34);
    voice.frequency.setValueAtTime(395,now);voice.frequency.exponentialRampToValueAtTime(655,now+.10);voice.frequency.exponentialRampToValueAtTime(310,now+.36);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.027,now+.05);gain.gain.exponentialRampToValueAtTime(.0001,now+.37);
    voice.connect(throat).connect(gain).connect(context.destination);voice.start(now);voice.stop(now+.38);
  }
  function step(running, cycle) {
    if (!running) {lastBeat=-1;return;}
    const beat=Math.floor(cycle*2);
    if(beat===lastBeat)return;
    const first=lastBeat===-1;lastBeat=beat;
    if(first || !enabled || context?.state!=="running" || document.hidden)return;
    const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*.045),context.sampleRate), samples=buffer.getChannelData(0);
    let soft=0;
    for(let i=0;i<samples.length;i++){soft=.76*soft+.24*(Math.random()*2-1); samples[i]=soft*Math.exp(-i/(samples.length*.18))*.15;}
    const tap=context.createBufferSource();tap.buffer=buffer;tap.connect(context.destination);tap.start();
  }
  return {unlock,meow,step, enable(value){enabled=value;},destroy(){context?.close().catch(()=>{});}};
}
if (typeof module !== "undefined") module.exports = {createFlowerCat,createCatVoice};
else globalThis.HyperFlowerCatArt = {createFlowerCat,createCatVoice};
