"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

const palettes = {
  leaf: ["#b2ed77", "#58c452", "#237b43", "#d9f6aa"],
  citrus: ["#ffc47b", "#fa8c39", "#c65719", "#ffe3aa"],
  rose: ["#ffa9c4", "#ee5895", "#ba286a", "#ffd5db"],
  violet: ["#c9a3ff", "#9466ed", "#6041af", "#eadcff"],
  lagoon: ["#87d9ff", "#409aef", "#2362bb", "#d2efff"],
  coral: ["#ffb8a5", "#fa806b", "#c94e45", "#ffddcd"],
} as const;

type Drawing = {
  label: string;
  palette: keyof typeof palettes;
  rear: string;
  face: string;
  mark: ReactNode;
  glint?: string;
  motion: "spring" | "sway" | "beat" | "glide";
};

// Each icon has its own rear silhouette and front casting. Compound paths
// use an even-odd fill so handles and keyholes stay open at every scale.
const drawings = {
  tick: {
    label: "Tick", palette: "leaf", motion: "spring",
    rear: "M47 10q2-7 10-5l25 7q8 2 6 11l-8 34q-2 8-11 6l-26-7q-8-2-6-11Z",
    face: "M20 22h38q11 0 11 12v36q0 12-12 12H21Q9 82 9 69V35q0-13 11-13Z",
    mark: <path d="m25 53 9 9 19-22" />,
    glint: "M15 36q0-8 8-8h15",
  },
  bookmark: {
    label: "Bookmark", palette: "citrus", motion: "sway",
    rear: "M19 20q-2-8 6-11l25-7q7-2 10 6l13 44-22-5-17 15Z",
    face: "M40 19h30q9 0 9 9v48q0 3-3 2L56 68l-18 10q-3 2-3-2V27q0-8 5-8Z",
    mark: <path d="M46 39h21" />, glint: "M40 30q0-6 6-6h13",
  },
  heart: {
    label: "Heart", palette: "rose", motion: "beat",
    rear: "M54 48c3-13 16-18 22-10 9-1 15 9 11 17-4 9-16 14-31 16Z M75 20c2-5 6-3 6 0 4-1 6 3 4 5l-8 5q-4-5-2-10Z",
    face: "M45 75C30 66 9 52 8 34 6 15 27 8 39 21 55 3 79 15 76 34 73 50 56 67 45 75Z",
    mark: <path d="M54 23q8-3 12 5" strokeWidth="4.4" />, glint: "M14 33q0-10 9-14",
  },
  chat: {
    label: "Chat", palette: "violet", motion: "spring",
    rear: "M40 57c-5-15 5-29 20-29 20 0 32 17 26 34l3 14q1 3-3 2l-13-5c-14 4-27-3-33-16Z",
    face: "M46 11C25 9 9 23 9 41q0 11 8 19l-4 12q-1 4 3 2l14-7c23 6 44-7 45-26 1-17-12-29-29-30Z",
    mark: <g fill="currentColor" stroke="none"><circle cx="28" cy="41" r="3.8"/><circle cx="42" cy="41" r="3.8"/><circle cx="56" cy="41" r="3.8"/></g>,
    glint: "M17 33q4-12 18-15",
  },
  play: {
    label: "Play", palette: "rose", motion: "glide",
    rear: "M72 39c4 17-6 34-24 37S13 68 10 50s6-36 24-40 35 9 38 29Z",
    face: "M85 52c1 16-12 30-29 31S23 71 22 55s12-31 29-32 33 12 34 29Z",
    mark: <path fill="currentColor" strokeWidth="2" d="M46 43q0-4 4-2l18 10q4 3 0 5L51 66q-5 3-5-2Z"/>,
    glint: "M29 47q4-12 17-16",
  },
  star: {
    label: "Star", palette: "lagoon", motion: "sway",
    rear: "M29 14q5-10 14-6l29 15q9 5 4 14L57 65 17 41Z",
    face: "M24 23h47q8 0 8 9v13q-7 1-7 8t7 8v10q0 9-9 9H24q-9 0-9-9V61q7-2 7-8t-7-8V33q0-10 9-10Z",
    mark: <path fill="currentColor" strokeWidth="2.2" d="m47 37 4.7 8.5 9.4 1.6-6.7 7 1.2 9.5-8.6-4.3-8.5 4.3 1.2-9.5-6.7-7 9.4-1.6Z"/>,
    glint: "M21 35q0-6 7-6h15",
  },
  bag: {
    label: "Bag", palette: "coral", motion: "sway",
    rear: "M15 25h5v-3c0-17 25-18 25 0v3h8q8 0 8 8v25q0 8-8 8H17q-8 0-8-8V34q0-9 6-9Zm10 0h15v-3c0-11-15-11-15 0Z",
    face: "M31 36h7v-6c0-20 30-20 30 0v6h5q9 0 10 10l2 23q1 11-10 11H34q-10 0-10-10l1-23q0-9 6-11Zm13 0h18v-6c0-12-18-12-18 0Z",
    mark: <path d="M41 43v5m24-5v5" strokeWidth="3.7"/>, glint: "M30 54v-6q0-6 5-7",
  },
  discount: {
    label: "Discount", palette: "citrus", motion: "sway",
    rear: "M31 11q8-10 16-2 7-2 13 6l6 2q8 3 7 12 8 5 5 14 2 8-5 13-1 8-10 10-5 8-14 5-8 4-15-3-10 1-14-8-9-3-9-12-8-7-3-16 0-10 10-13 3-9 13-8Z",
    face: "M48 21q7-6 14 0 8-1 12 7 8 2 8 10 6 7 1 14 2 8-6 13-2 8-11 9-7 7-15 2-8 2-13-5-9-1-10-10-7-6-3-14-2-9 5-14 1-9 10-10Z",
    mark: <><path d="m44 60 18-23" strokeWidth="4.6"/><g fill="currentColor" stroke="none"><circle cx="44" cy="40" r="3.8"/><circle cx="63" cy="58" r="3.8"/></g></>,
    glint: "M33 41q1-8 12-12",
  },
  folder: {
    label: "Folder", palette: "coral", motion: "sway",
    rear: "M27 24q1-6 7-5l13 3 6-5q2-2 7-1l19 4q7 1 5 9l-7 38q-2 8-10 7l-39-7q-8-1-6-9Z",
    face: "M18 29h14q4 0 6 3l4 4h19q9 0 9 9v24q0 10-10 10H20Q9 79 9 69V39q0-10 9-10Z",
    mark: <path d="M24 64h29" strokeWidth="4.7"/>, glint: "M15 44v-4q0-5 5-5h8",
  },
  padlock: {
    label: "Lock", palette: "violet", motion: "sway",
    rear: "M14 29v-5c-1-24 31-25 33-3l1 5 4-1q8-2 10 6l3 22q2 8-6 10l-36 7q-8 2-10-7L8 42q-2-9 6-11Zm6-2 21-4-1-4c-2-13-20-11-20 4Z",
    face: "M33 36l5 1 1-5c5-24 37-17 33 7l-1 5 4 1q8 2 6 10l-5 21q-2 9-10 7l-35-8q-8-2-6-11l4-21q1-6 4-7Zm11 3 21 4 1-5c3-16-18-19-21-4Z",
    mark: <path d="m55 55-2.2 9" strokeWidth="5.3"/>, glint: "m32 53 1-6q1-4 5-4",
  },
  location: {
    label: "Location", palette: "lagoon", motion: "spring",
    rear: "M11 49c-1-15 12-25 24-25 13 0 23 10 23 22 0 13-11 26-23 35-11-7-23-19-24-32Z",
    face: "M53 10c17 0 30 12 30 28 0 17-15 34-29 46C39 73 24 56 24 39c0-16 12-29 29-29Z",
    mark: <circle cx="53.5" cy="38" r="9" fill="currentColor" stroke="none"/>, glint: "M31 34q3-12 15-16",
  },
  edit: {
    label: "Edit", palette: "leaf", motion: "glide",
    rear: "M13 22q-2-9 7-11l30-7q10-2 12 7l9 35q2 9-7 12l-29 7q-10 2-13-8Z",
    face: "M34 24h37q10 0 10 10v36q0 11-11 11H34q-11 0-11-11V35q0-11 11-11Z",
    mark: <g fill="currentColor" stroke="none"><path d="m39 59 18-19 8 8-19 18-9 2Z"/><path d="m60 37 3-3q2-2 4 0l4 4q2 2 0 4l-3 3Z"/></g>,
    glint: "M29 39q0-9 9-9h14",
  },
  tote: {
    label: "Tote", palette: "lagoon", motion: "sway",
    rear: "M18 31h5l2-8c4-18 28-13 26 3l-1 7 5 1q6 1 6 8l-1 23q0 9-9 8l-34-4q-9-1-7-10l4-23q1-5 4-5Zm11 1 15 2 1-7c1-11-12-13-15-3Z",
    face: "M36 32l5-1-1-4c-3-18 22-22 27-5l2 6 4-1q7-1 9 7l8 26q3 9-6 12l-37 11q-8 2-10-6l-7-34q-2-9 6-11Zm11-2 16-2-2-5c-3-11-15-7-15 1Z",
    mark: <g fill="currentColor" stroke="none"><circle cx="46" cy="41" r="2.7"/><circle cx="69" cy="35" r="2.7"/></g>, glint: "M37 48l-1-5q-1-6 3-7",
  },
  calendar: {
    label: "Calendar", palette: "citrus", motion: "sway",
    rear: "M23 14q3-9 12-6l29 10q8 3 6 11L58 64q-3 9-12 6l-29-9q-8-3-5-12Z",
    face: "M36 24h36q10 0 10 11v34q0 11-11 11H36q-11 0-11-12V36q0-12 11-12Z",
    mark: <><path d="M41 23v10m24-10v10M34 45h39" strokeWidth="4"/><g fill="currentColor" stroke="none">{[42,53,64].map(x=><g key={x}><circle cx={x} cy="56" r="2.6"/><circle cx={x} cy="66" r="2.6"/></g>)}</g></>,
    glint: "M30 39q0-6 4-8",
  },
  menu: {
    label: "Menu", palette: "violet", motion: "spring",
    rear: "M52 49c4 12-3 23-16 27s-26-3-28-15 5-24 18-27 23 3 26 15Z",
    face: "M85 44c0 17-14 31-32 31S20 62 20 45s13-32 31-32 34 14 34 31Z",
    mark: <g fill="currentColor" stroke="none"><circle cx="37" cy="45" r="3.8"/><circle cx="52" cy="45" r="3.8"/><circle cx="67" cy="45" r="3.8"/></g>,
    glint: "M27 36q5-11 18-15",
  },
  show: {
    label: "Show", palette: "coral", motion: "beat",
    rear: "M58 31c3 13-4 25-18 29S13 56 10 44s4-26 18-30 26 4 30 17Z",
    face: "M12 48q25-28 48-18 13 6 25 21 2 3 0 6-16 24-35 25-22 1-38-29-2-3 0-5Z",
    mark: <circle cx="49" cy="54" r="10.5" fill="currentColor" stroke="none"/>, glint: "M22 47q9-9 20-11",
  },
  paper: {
    label: "Paper", palette: "violet", motion: "sway",
    rear: "M23 8h27q10 0 10 10v46q0 10-10 10H23q-10 0-10-10V19q0-11 10-11Z",
    face: "M35 23h21q3 0 5 2l16 15q2 2 2 6v27q0 10-10 10H36q-10 0-10-10V34q0-11 9-11Z",
    mark: <><path d="M58 27v12q0 3 4 3h12" strokeWidth="3.5"/><path d="M39 55h14m-14 11h25" strokeWidth="4.4"/></>,
    glint: "M31 39v-4q0-6 6-6h9",
  },
  key: {
    label: "Key", palette: "leaf", motion: "glide",
    rear: "M12 27q-3-9 6-13l26-9q9-3 12 6l12 33q3 9-6 13l-26 9q-9 4-13-6Z",
    face: "M36 24h35q10 0 10 11v35q0 10-10 10H35q-10 0-10-10V35q0-11 11-11Z",
    mark: <><circle cx="43" cy="51" r="6.5" strokeWidth="4.5"/><path d="M50 51h20m-6 0v6m-6-6v4" strokeWidth="4.5"/></>,
    glint: "M31 40v-4q0-6 7-6h12",
  },
  camera: {
    label: "Camera", palette: "coral", motion: "beat",
    rear: "M11 31q-3-8 5-11l24-9q8-3 11 5l11 28q3 8-5 12l-24 8q-8 3-12-5Z M76 7h11l-7 10h7L72 33l4-13h-6Z",
    face: "M31 35h8l4-6q1-2 5-2h12q3 0 5 3l3 5h7q9 0 9 10v24q0 10-10 10H32q-10 0-10-10V46q0-11 9-11Z",
    mark: <><circle cx="54" cy="56" r="11.5" strokeWidth="4.5"/><circle cx="73" cy="44" r="2.7" fill="currentColor" stroke="none"/></>,
    glint: "M28 51v-5q0-5 5-5h5",
  },
  wallet: {
    label: "Wallet", palette: "lagoon", motion: "sway",
    rear: "M19 18q1-9 10-8l37 5q10 1 8 10l-4 31q-1 9-10 8l-36-5q-10-1-9-11Z",
    face: "M20 26h46q10 0 10 10v32q0 10-11 10H22Q9 78 9 65V39q0-13 11-13Z",
    mark: <><path d="M23 40h20" strokeWidth="4"/><path d="M65 46h14q4 0 4 4v9q0 4-4 4H65a8.5 8.5 0 0 1 0-17Z" fill="currentColor" stroke="none" opacity=".86"/><circle cx="65" cy="54.5" r="2.6" fill="#377ec3" stroke="none"/></>,
    glint: "M15 45v-5q0-8 8-8h14",
  },
} satisfies Record<string, Drawing>;

export type GlassIconName = keyof typeof drawings;
const names = Object.keys(drawings) as GlassIconName[];
const thumbnail: GlassIconName[] = ["tick", "heart", "bookmark", "chat", "location", "camera"];

export function GlassIcon({ name, size = 72, decorative = false }: {
  name: GlassIconName;
  size?: number | string;
  decorative?: boolean;
}) {
  const id = useId();
  const { label, palette, rear, face, mark, glint, motion } = drawings[name];
  const [light, body, dark, pearl] = palettes[palette];
  return <svg viewBox="0 0 96 96" width={size} height={size} data-glass-motion={motion}
    role={decorative ? undefined : "img"} aria-label={decorative ? undefined : label} aria-hidden={decorative || undefined}
    style={{ display: "block", maxWidth: "100%", overflow: "visible" }}>
    <defs>
      <linearGradient id={id+"-rear"} x1="0" y1="0" x2=".78" y2="1">
        <stop stopColor={light}/><stop offset=".42" stopColor={body}/><stop offset="1" stopColor={dark}/>
      </linearGradient>
      <linearGradient id={id+"-glass"} x1="0" y1=".05" x2=".9" y2=".9">
        <stop stopColor={pearl} stopOpacity=".94"/><stop offset=".4" stopColor={light} stopOpacity=".85"/>
        <stop offset=".74" stopColor={body} stopOpacity=".9"/><stop offset="1" stopColor={light} stopOpacity=".98"/>
      </linearGradient>
      <linearGradient id={id+"-rim"} x1=".12" y1="0" x2=".8" y2="1">
        <stop stopColor="white" stopOpacity=".95"/><stop offset=".54" stopColor={pearl} stopOpacity=".7"/><stop offset="1" stopColor={dark} stopOpacity=".5"/>
      </linearGradient>
    </defs>
    <g data-glass-rear="" fillRule="evenodd"><path d={rear} fill={`url(#${id}-rear)`} stroke={dark} strokeOpacity=".2" strokeWidth="1.2"/></g>
    <g data-glass-face="" fillRule="evenodd">
      <path d={face} fill={dark} opacity=".24" transform="translate(0 1.4)"/>
      <path d={face} fill={`url(#${id}-glass)`} stroke={`url(#${id}-rim)`} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d={glint} fill="none" stroke="#fff" opacity=".52" strokeWidth="1.65" strokeLinecap="round"/>
      <g color={dark} opacity=".56" transform="translate(0 1.6)" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">{mark}</g>
      <g color="#fffdfb" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">{mark}</g>
    </g>
  </svg>;
}

const gestures = {
  spring: ["translateY(0)", "translateY(-6px) scale(.97,1.045)", "translateY(1px) scale(1.035,.97)", "none"],
  sway: ["rotate(0deg)", "rotate(-9deg)", "rotate(4deg)", "rotate(0deg)"],
  beat: ["scale(1)", "scale(1.12)", "scale(.98)", "scale(1)"],
  glide: ["translateX(0)", "translateX(5px) rotate(3deg)", "translateX(-1.5px)", "none"],
};

function moveGlass(icon: SVGSVGElement, delay = 0) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const kind = icon.dataset.glassMotion as keyof typeof gestures;
  const options = { duration: 590, delay, easing: "cubic-bezier(.22,.74,.28,1)" };
  const layers = [
    [icon.querySelector<SVGGElement>("[data-glass-face]"), gestures[kind]],
    [icon.querySelector<SVGGElement>("[data-glass-rear]"), ["none", "translate(2px,-3px) rotate(5deg)", "rotate(-1deg)", "none"]],
  ] as const;
  for (const [layer, transforms] of layers) {
    if (!layer) continue;
    layer.getAnimations().forEach(animation => animation.cancel());
    layer.style.transformBox = "fill-box";
    layer.style.transformOrigin = "center";
    layer.animate(transforms.map(transform => ({ transform })), options);
  }
}

const sheetStyles = `
  .hyper-glass-set { width:100%; color:#423c45; background:#fcfafb; font:inherit; }
  .hyper-glass-mini { height:100%; min-height:0; display:grid; place-items:center; container-type:size; }
  .hyper-glass-mini-grid { display:grid; grid-template-columns:repeat(3,1fr); place-items:center; width:min(90%, 124cqh); gap:2cqh 4%; }
  .hyper-glass-mini-grid svg { width:min(100%,35cqh); height:auto; }
  .hyper-glass-detail { overflow:auto; max-height:100%; padding:clamp(14px,3%,28px); box-sizing:border-box; container-type:inline-size; }
  .hyper-glass-actions { max-width:620px; margin:0 auto 8px; display:flex; justify-content:flex-end; }
  .hyper-glass-replay { display:inline-flex; align-items:center; gap:6px; color:#454049; border:1px solid #dbd7dd; border-radius:999px; background:#fff; padding:7px 13px; cursor:pointer; font:inherit; font-size:12px; font-weight:600; }
  .hyper-glass-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); max-width:620px; margin:auto; gap:8px 5px; }
  .hyper-glass-tile { display:grid; justify-items:center; gap:2px; align-content:center; min-width:0; border:1px solid transparent; border-radius:12px; padding:6px 0; background:transparent; color:#48444c; font:inherit; font-weight:550; font-size:12px; cursor:pointer; }
  .hyper-glass-tile svg { width:min(84px,86%); height:auto; }
  .hyper-glass-tile:hover,.hyper-glass-tile:focus-visible { background:#fff; border-color:#e8e1e7; }
  .hyper-glass-set button:focus-visible { outline:2px solid #626175; outline-offset:1px; }
  @container(max-width:315px){.hyper-glass-grid {grid-template-columns:repeat(3,minmax(0,1fr));}}
`;

export function GlassIcons({ fullSize = false }: { fullSize?: boolean }) {
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = sheet.current;
    if (!node || !fullSize) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => node.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    const preferenceChanged = () => { if (reduced.matches) stop(); };
    reduced.addEventListener("change", preferenceChanged);
    return () => { reduced.removeEventListener("change", preferenceChanged); stop(); };
  }, [fullSize]);
  function animateButton(button: HTMLButtonElement) {
    const icon = button.querySelector("svg");
    if (icon) moveGlass(icon);
  }
  return <div ref={sheet} className={`hyper-glass-set ${fullSize ? "hyper-glass-detail" : "hyper-glass-mini"}`}>
    <style>{sheetStyles}</style>
    {fullSize ? <>
      <div className="hyper-glass-actions"><button type="button" className="hyper-glass-replay" onClick={() => {
        sheet.current?.querySelectorAll<SVGSVGElement>("[data-glass-motion]").forEach((icon, index) => moveGlass(icon, index * 32));
      }}><span aria-hidden="true">↻</span> Replay all</button></div>
      <div className="hyper-glass-grid" role="group" aria-label="Animated glass icons">{names.map(name => <button key={name}
        type="button" className="hyper-glass-tile" aria-label={`Animate ${drawings[name].label}`}
        onPointerEnter={event => { if (event.pointerType === "mouse") animateButton(event.currentTarget); }}
        onFocus={event => animateButton(event.currentTarget)} onClick={event => animateButton(event.currentTarget)}>
        <GlassIcon name={name} decorative/><span>{drawings[name].label}</span>
      </button>)}</div>
    </> : <div className="hyper-glass-mini-grid" aria-hidden="true">{thumbnail.map(name => <GlassIcon key={name} name={name} decorative/>)}</div>}
  </div>;
}
