"use client";

import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";

import { createFlowerCat, createCatVoice } from "../../../public/flower-cat/extension/art";
import poses from "../../../public/flower-cat/extension/pose-data";

const settingsKey = "flowercat-playground";
const defaults = { petal: "#f8b1db", paused: false, sound: true };
const palettes = [
  ["Blossom", defaults.petal],
  ["Lilac", "#c1b9ed"],
  ["Clover", "#a8d1c3"],
  ["Apricot", "#ffb286"],
] as const;

type Settings = typeof defaults;
type Pose = "sit" | "stand" | "hug" | "run" | "play" | "stretch" | "pounce";
type Point = { x: number; y: number };
type Garden = { call: (point: Point) => void; pause: (paused: boolean) => void; sound: (enabled: boolean) => void; unlock: () => void; destroy: () => void };
let memorySettings = "";

function settingsSnapshot() {
  try { return localStorage.getItem(settingsKey) ?? memorySettings; }
  catch { return memorySettings; }
}

function watchSettings(listener: () => void) {
  window.addEventListener("flowercat-settings", listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener("flowercat-settings", listener);
    window.removeEventListener("storage", listener);
  };
}

function readSettings(raw: string): Settings {
  try {
    const saved = JSON.parse(raw);
    const color = (value: unknown, fallback: string) => typeof value === "string" && /^#[a-f0-9]{6}$/i.test(value) ? value.toLowerCase() : fallback;
    return { petal: color(saved.petal, defaults.petal), paused: saved.paused === true, sound: saved.sound !== false };
  } catch { return defaults; }
}

function changeSettings(update: Partial<Settings>) {
  memorySettings = JSON.stringify({ ...readSettings(settingsSnapshot()), ...update });
  try { localStorage.setItem(settingsKey, memorySettings); } catch { /* Keep controls usable when storage is blocked. */ }
  window.dispatchEvent(new Event("flowercat-settings"));
}

const restPoses: Pose[] = ["stand", "play", "stretch", "hug", "sit"];
const clamp = (value: number) => Math.min(1, Math.max(0, value));

function animateGarden(stage: HTMLElement, cat: SVGSVGElement, roam: boolean): Garden {
  const drawing = createFlowerCat(cat, poses);
  const voice = createCatVoice();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let position = { x: .5, y: .5 };
  let trip: { start: Point; end: Point; duration: number; lift: number } | undefined;
  let pose: Pose = "sit", visit = 0, elapsed = 0, facing = 1;
  drawing.draw("sit", 0, false, 0);
  let stride = 0, followingClick = false;
  let previous = 0, frame = 0, visible = true, paused = false;

  function showPose(next: Pose) {
    pose = next;

  }

  function place() {
    const x = (100 * position.x).toFixed(3), y = (100 * position.y).toFixed(3);
    cat.style.left = x + "%";
    cat.style.top = y + "%";
    cat.style.transform = "translate(-" + x + "%,-" + y + "%)";
  }

  function settle(next: Pose) {
    trip = undefined;
    elapsed = 0;
    showPose(next);
    drawing.draw(next, 0, false, 0);
    place();
  }

  function travel(end: Point, hop: boolean) {
    const distance = Math.hypot((end.x - position.x) * (stage.clientWidth - cat.clientWidth), (end.y - position.y) * (stage.clientHeight - cat.clientHeight));
    if (Math.abs(end.x - position.x) > .02) facing = end.x > position.x ? -1 : 1;
    trip = { start: { ...position }, end, duration: followingClick ? Math.max(.16, Math.min(1.4, distance / 1050)) : Math.max(.55, distance / (cat.clientWidth * 1.2 || 100)), lift: followingClick ? 0 : hop ? .13 : .045 };
    showPose(hop ? "pounce" : "run");
    elapsed = 0;
  }

  function draw(stamp: number) {
    const dt = previous ? Math.min(.05, (stamp - previous) / 1000) : 0;
    previous = stamp;
    elapsed += dt;
    if (trip) {
      const progress = clamp(elapsed / trip.duration);
      const ease = progress * progress * (3 - 2 * progress);
      const before = { ...position };
      position.x = trip.start.x + (trip.end.x - trip.start.x) * ease;
      position.y = clamp(trip.start.y + (trip.end.y - trip.start.y) * ease - trip.lift * Math.sin(Math.PI * ease));
      stride += Math.hypot((position.x-before.x)*(stage.clientWidth-cat.clientWidth), (position.y-before.y)*(stage.clientHeight-cat.clientHeight)) / Math.max(1,cat.clientWidth*.55);
      place();
      if (progress === 1) {
        const rest = followingClick ? "sit" : restPoses[visit++ % restPoses.length];
        followingClick = false;
        settle(rest);
        if (rest === "hug") voice.meow();
      }
    } else if (roam && elapsed > 3.4) {
      travel({ x: Math.random(), y: Math.random() }, visit % 4 === 2);
    }
    const cycle = pose === "run" ? stride : elapsed / (pose === "stretch" ? 3.4 : 2.2);
    drawing.draw(pose, cycle, pose === "run" && facing < 0, clamp(elapsed / (trip?.duration ?? 3.4)));
    if (roam) voice.step(pose === "run", cycle);
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (reduce.matches) settle("sit");
    else if (visible && !document.hidden && !paused) frame = requestAnimationFrame(draw);
  }

  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  observer.observe(stage);
  reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  sync();

  return {
    sound: voice.enable, unlock: voice.unlock,
    call(point) {
      voice.unlock();
      voice.meow();
      const x = clamp((point.x - cat.clientWidth / 2) / Math.max(1, stage.clientWidth - cat.clientWidth));
      const y = clamp((point.y - cat.clientHeight / 2) / Math.max(1, stage.clientHeight - cat.clientHeight));
      if (reduce.matches || paused) { position = { x, y }; settle("sit"); }
      else { followingClick = true; travel({ x, y }, false); }
    },
    pause(value) { paused = value; sync(); },
    destroy() {
      cancelAnimationFrame(frame);
      voice.destroy();
      observer.disconnect();
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    },
  };
}

export function FlowerCat({ fullSize = false }: { fullSize?: boolean }) {
  const stage = useRef<HTMLDivElement>(null), cat = useRef<SVGSVGElement>(null), garden = useRef<Garden | null>(null);
  const raw = useSyncExternalStore(watchSettings, settingsSnapshot, () => "");
  const { petal, paused, sound } = readSettings(raw);

  useEffect(() => {
    if (!stage.current || !cat.current) return;
    garden.current = animateGarden(stage.current, cat.current, fullSize);
    return () => { garden.current?.destroy(); garden.current = null; };
  }, [fullSize]);
  useEffect(() => garden.current?.pause(paused), [paused, fullSize]);

  useEffect(() => garden.current?.sound(sound), [sound, fullSize]);

  function callCenter() {
    const field = stage.current;
    if (field) garden.current?.call({ x: field.clientWidth / 2, y: field.clientHeight / 2 });
  }

  return <div className="miso-garden" onPointerDown={fullSize ? () => garden.current?.unlock() : undefined} data-full={fullSize} style={{ "--petal": petal } as CSSProperties}>
    <div className="miso-field" ref={stage}
      onClick={fullSize ? event => {
        const bounds = event.currentTarget.getBoundingClientRect();
        garden.current?.call({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
      } : undefined}>
      <svg ref={cat} className="miso-cat" viewBox="0 0 220 192" role="img" aria-label="Miso, a black cat with a flower"/>
    </div>
    {fullSize && <div className="miso-controls">
      <div className="miso-colors">
        <label><input type="color" value={petal} onChange={event => changeSettings({ petal: event.target.value })}/>Petals</label>
        <div className="miso-palettes" role="group" aria-label="Flower palettes">
          {palettes.map(([name, a]) => <button type="button" key={name} aria-label={name + " palette"} title={name + " palette"} aria-pressed={petal === a} onClick={() => changeSettings({ petal: a })}>
            <span style={{ background: a }}/>
          </button>)}
        </div>
      </div>
      <div className="miso-actions">
        <button type="button" aria-pressed={sound} onClick={() => { garden.current?.sound(!sound); if (!sound) garden.current?.unlock(); changeSettings({sound: !sound}); }}>Sound {sound ? "on" : "off"}</button>
        <button type="button" aria-pressed={paused} onClick={() => changeSettings({ paused: !paused })}>{paused ? "Resume" : "Pause"}</button>
        <button type="button" onClick={callCenter}>Call Miso</button>
      </div>
    </div>}
    <style>{`
      .miso-garden{width:100%;height:100%;min-width:0;display:flex;flex-direction:column;background:#faf7f2;color:#2a2528;overflow:hidden;font-family:inherit;font-size:13px;line-height:1.25}
      .miso-field{position:relative;flex:1;min-height:0;background:radial-gradient(ellipse at 50% 68%,#fffefd 0%,#fbf8f3 72%)}
      .miso-garden[data-full=true] .miso-field{cursor:crosshair}
      .miso-cat{display:block;position:absolute;left:50%;top:50%;width:58%;height:78%;max-width:240px;transform:translate(-50%,-50%);pointer-events:none}
      .miso-garden[data-full=true] .miso-cat{width:min(50%,235px);height:auto;max-height:78%;aspect-ratio:220/192}
      .miso-controls,.miso-colors,.miso-actions,.miso-palettes{display:flex;align-items:center;flex-wrap:wrap}
      .miso-controls{flex-shrink:0;justify-content:space-between;gap:8px 16px;padding:10px 14px;background:#fffdf9;border-top:1px solid #e6e0d6;font-size:12px}
      .miso-colors{gap:10px}.miso-actions{gap:6px}.miso-palettes{gap:1px}
      .miso-colors label{display:inline-flex;align-items:center;gap:5px;cursor:pointer}
      .miso-garden button,.miso-garden input{font:inherit;cursor:pointer}
      .miso-garden input[type=color]{appearance:none;box-sizing:border-box;width:24px;height:24px;padding:0;border:1px solid #aca599;border-radius:50%;overflow:hidden;background:transparent}
      .miso-garden input[type=color]::-webkit-color-swatch-wrapper{padding:0}.miso-garden input[type=color]::-webkit-color-swatch{border:0;border-radius:50%}
      .miso-garden input[type=color]::-moz-color-swatch{border:0;border-radius:50%}
      .miso-palettes button{border:1px solid transparent;background:transparent;border-radius:50%;display:grid;place-items:center;padding:3px;width:25px;height:25px}
      .miso-palettes button[aria-pressed=true]{border-color:#4c4248}.miso-palettes span{display:block;width:100%;height:100%;border:1px solid #0002;border-radius:50%}
      .miso-actions button{border:1px solid #cfc7be;background:#fffdfb;color:inherit;padding:5px 10px;border-radius:6px;min-height:29px}
      .miso-actions button:last-child{background:#2d282b;border-color:#2d282b;color:#fff}
      .miso-garden :is(input,button):focus-visible{outline:2px solid #71547c;outline-offset:2px}
    `}</style>
  </div>;
}
