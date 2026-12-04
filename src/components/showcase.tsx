"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Copy, Globe, Grid2X2, Home, Layers2, Menu, Star, Type, User, X } from "lucide-react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { DirectoryColor } from "./ui/directory-color";
import { DirectorySelect } from "./ui/directory-select";
import { Button, buttonVariants } from "@/components/ui/button";
import { DigitalKaleidoscope, scopePresets } from "./experiments/DigitalKaleidoscope";
import { BreathingBandsFooter, type BandPalette } from "./experiments/BreathingBandsFooter";
import { PrismDrift, driftPalettes } from "./experiments/PrismDrift";
import { CutInkFooter, printInks } from "./experiments/CutInkFooter";
import { SpectrumType } from "./experiments/SpectrumType";
import { MagneticSticker, type StickerCut } from "./experiments/MagneticSticker";
import { AfterglowFooter, afterglowColors } from "./experiments/AfterglowFooter";
import { HalftoneButterfly } from "./experiments/HalftoneButterfly";
import { ButterflyMeadow } from "./experiments/ButterflyMeadow";
import { MeadowFooter } from "./experiments/MeadowFooter";
import { PaperNoticeboard } from "./experiments/PaperNoticeboard";
import { InkFusion } from "./experiments/InkFusion";
import { HalftoneSticker } from "./experiments/HalftoneSticker";
import { HalftoneVoiceBlob } from "./experiments/HalftoneVoiceBlob";
import { FrostedTileFooter } from "./experiments/FrostedTileFooter";
import { VoiceBlob } from "./experiments/VoiceBlob";
import { CardCascade } from "./experiments/CardCascade";
import { BlockType, IsoBlockType } from "./experiments/BlockType";
import { ProceduralTree, treeDesigns, type TreeDesign } from "./experiments/ProceduralTree";
import { LuminousSurface, lightFinishes, type LightFinish } from "./experiments/LuminousSurface";
import { GlassBubble } from "./experiments/GlassBubble";
import { JellyAvatar } from "./experiments/JellyAvatar";
import { EmbossedBadge, badgeFinishes, type BadgeFinish } from "./experiments/EmbossedBadge";
import { MotionBadge, badgeKinds, type BadgeKind } from "./experiments/MotionBadge";
import { FolderSticker } from "./experiments/GradientObjects";
import { GradientFolder, folderColors, type FolderColor } from "./experiments/GradientFolder";
import { PocketSampler } from "./experiments/PocketSampler";
import { VoxelSticker, stickerNames, type StickerName } from "./experiments/VoxelSticker";
import { KawaiiFace } from "./experiments/KawaiiFace";
import { KawaiiControls, initialFace, kawaiiPrompt } from "./kawaii-kit";
import { PixelCharacter } from "./experiments/PixelCharacter";
import { PixelControls, defaultPixel, pixelPrompt } from "./pixel-settings";
import { DemoVideo } from "./demo-video";
import { GlassIcons } from "./experiments/GlassIcons";
import { FaceStickers } from "./experiments/FaceStickers";
import { FlowerCat } from "./experiments/FlowerCat";
import { MoodClips } from "./experiments/MoodClips";
import { RippleDemo, ripplePrompt, type RippleDemoMode } from "@/components/ripple-demo";
import type { Token } from "@/lib/highlight";

const MotionButton = motion.create(Button);
const buttonGestures = {
  whileHover: { y: -1 },
  whileTap: { y: 0, scale: 0.97 },
};

function CopyAction({label,copied,onCopy}:{label:string;copied:boolean;onCopy:()=>void}){
  const reduced=useReducedMotion();
  const diameter=32, restingWidth=label==="Copy prompt"?118:104;
  return <span style={{display:"flex",justifyContent:"flex-end",width:restingWidth,flexShrink:0}}>
    <MotionButton className="prompt-action" aria-label={label} onClick={onCopy}
      style={{position:"relative",overflow:"hidden",height:diameter,padding:0}}
      initial={false} animate={{width:copied&&!reduced?diameter:restingWidth}}
      transition={{duration:reduced?0:.24,ease:[.32,0,.16,1]}}>
      <motion.span aria-hidden="true" initial={false} animate={{opacity:copied?0:1}}
        transition={{duration:reduced?0:.1,delay:copied||reduced?0:.12}}
        style={{display:"inline-flex",alignItems:"center",gap:6,whiteSpace:"nowrap"}}>
        <Copy/>{label}
      </motion.span>
      <svg aria-hidden="true" viewBox="0 0 24 24" style={{position:"absolute",width:18,height:18,color:"#7ce4a0"}}>
        <motion.path d="m4 12 5 5L20 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          initial={false} animate={{pathLength:copied?1:0,opacity:copied?1:0}}
          transition={{duration:reduced?0:copied?.19:.08,delay:copied&&!reduced?.24:0}}/>
      </svg>
    </MotionButton>
  </span>;
}

function KineticVideo({ fullSize = false }: { fullSize?: boolean }) {
  const base = fullSize ? "/kinetic-paragraph/preview-hd" : "/kinetic-paragraph/preview";
  return (
    <video autoPlay muted loop playsInline width={720} height={720}
      src={base + ".mp4"} poster={fullSize ? base + ".webp" : "/kinetic-paragraph/poster.webp"}
      aria-label="Kinetic paragraph animation" />
  );
}

function GlobeDemo({ fullSize = false }: { fullSize?: boolean }) {
  const base = "/motif-globe/preview" + (fullSize ? "-hd" : "");
  return <DemoVideo upperHemisphere={!fullSize} base={base} width={1440} height={1440} label="Rotating globe of morphing geometric marks"/>;
}

function RippleThumbnail() { return <RippleDemo mode="frame"/>; }

function PixelThumbnail() {
  return <PixelCharacter size={168}/>;
}


function KawaiiThumbnail() { return <KawaiiFace size={180} expression="pleased"/>; }

function StickerThumbnail() { return <VoxelSticker size={186}/>; }

function SkillExamples() {
  const tiles = [
    ["turntable", 3, 6, 24, 43], ["speaker", 32, 2, 14, 44],
    ["sampler", 50, 7, 25, 43], ["handheld", 80, 5, 16, 45],
    ["cassette", 9, 55, 21, 39], ["camera", 36, 50, 24, 47],
    ["keyboard", 65, 54, 29, 39],
  ] as const;
  return <figure aria-label="Axonometric icon collage" style={{position:"relative",width:"100%",height:"100%",minHeight:0,margin:0,containerType:"size"}}>
    {tiles.map(([name,x,y,w,h]) => <div key={name} style={{position:"absolute",left:x+"%",top:y+"%",width:w+"%",height:h+"%",display:"grid",placeItems:"center"}}>
      {name==="sampler" ? <div style={{width:"min(100%, 32cqh)"}}><PocketSampler size="100%"/></div> :
        <img src={`/skills/axonometric-icons/examples/${name}.svg`} alt={name} style={{width:"100%",height:"100%",objectFit:"contain"}}/>}
    </div>)}
  </figure>;
}
function GradientObjectsDemo() {
  return <div className="material-objects" style={{width:"94%",height:"96%",display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gridTemplateRows:"repeat(2,minmax(0,1fr))",justifyItems:"center",alignItems:"center",containerType:"size"}}>
    <FolderSticker kind="progress" size="min(96%, 48cqh)"/><FolderSticker kind="receipts" size="min(96%, 49cqh)"/>
    <FolderSticker kind="scripts" size="min(96%, 49cqh)"/><FolderSticker kind="files" size="min(96%, 49cqh)"/>
  </div>;
}
function BadgeSheet({choose}:{choose?:(kind:BadgeKind)=>void}) {
  return <div style={{display:"grid",gap:14,justifyItems:"start",gridTemplateColumns:choose?"1fr":"repeat(2,auto)"}}>
    {badgeKinds.map(kind=><MotionBadge key={kind} kind={kind} onClick={choose?()=>choose(kind):undefined}/>)}
  </div>;
}
function EmbossedSheet({choose}:{choose?:(finish:BadgeFinish)=>void}) {
  return <div style={{display:"grid",justifyItems:"center",gap:14}}>
    {badgeFinishes.map((finish,i)=><div key={finish} style={{transform:`rotate(${[4,-6,-2][i]}deg)`}}>
      <EmbossedBadge finish={finish} onClick={choose?()=>choose(finish):undefined}/>
    </div>)}
  </div>;
}
function JellyThumbnail() { return <JellyAvatar size={176}/>; }
function GlassConversation({compact=false}:{compact?:boolean}) {
  const [largeIndex,setLargeIndex] = useState(1);
  useEffect(() => { setLargeIndex(Math.floor(Math.random() * (compact ? 2 : 3))); }, [compact]);
  return <div style={{width:"86%",maxWidth:compact?290:440,display:"flex",flexDirection:"column",gap:compact?9:14,fontSize:compact?14:18}}>
    {(compact ? ["What are we making?", "A little light in glass."] : ["What are we making?", "A little light in glass.", "Let’s try it."]).map((message,i) =>
      <GlassBubble key={message} side={i%2 ? "outgoing" : "incoming"} >{message}{i===largeIndex && [" I was thinking of something that catches the afternoon light.", " See how the blue deepens near the middle?", " I’ll send you a preview once it’s ready."][i]}</GlassBubble>
    )}
  </div>;
}
function GlassThumbnail() { return <GlassConversation compact/>; }
function LightSheet({choose}:{choose?:(finish:LightFinish)=>void}) {
  return <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",width:"86%",maxWidth:450,gap:8,fontSize:choose?16:10,textAlign:"center"}}>
    {lightFinishes.map(finish=><LuminousSurface key={finish} finish={finish} style={{padding:0}}>
      {choose?<button style={{width:"100%",padding:"1.5em 0",textTransform:"capitalize"}} onClick={()=>choose(finish)}>{finish}</button>:<span style={{display:"block",padding:"1em",textTransform:"capitalize"}}>{finish}</span>}
    </LuminousSurface>)}
  </div>;
}
function TreeThumbnail() {return <ProceduralTree seed={19}/>;}
function InkStickerSheet() {
  return <div className="ink-sticker-sheet">{(["disc","arrow","spark","bow","vase","cube"] as const).map(shape=><HalftoneSticker key={shape} shape={shape}/>)}</div>;
}
function FusionSample({fullSize=false}: {fullSize?:boolean} = {}) {
  return <InkFusion className="fusion-sample" style={{width:fullSize?"100%":168,height:fullSize?"100%":undefined,maxWidth:"100%",aspectRatio:"16 / 15",background:"#c9cec3"}} role="img" aria-label="Interactive ink dot pattern" tabIndex={0}/>;
}
function NoticeboardSample() { return <PaperNoticeboard/>; }
function MeadowSample({fullSize=false}: {fullSize?:boolean} = {}) {
  if(!fullSize)return <MeadowFooter groups={[]} description="" credit=""/>;
  return <div className="meadow-scrollport" data-meadow-scroll="" role="region" aria-label="Scrollable meadow footer preview" tabIndex={0}>
    <div className="meadow-runway"><MeadowFooter/></div>
  </div>;
}
const magneticSheet: [StickerCut,number,number,number,number][]=[
  ["ticket",6,13,37,-5],["seal",49,9,16,8],["pass",71,9,22,3],
  ["tabs",7,46,30,4],["coupon",34,65,33,-6],["strip",52,33,7,11],
];
function MagneticSheet(){
  return <div style={{position:"relative",width:"min(100%,640px)",aspectRatio:"1.65"}}>
    {magneticSheet.map(([cut,left,top,width,angle])=><div key={cut} style={{position:"absolute",left:left+"%",top:top+"%",width:width+"%",transform:`rotate(${angle}deg)`}}><MagneticSticker cut={cut}/></div>)}
  </div>;
}
function shuffleDriftPalettes():typeof driftPalettes {
  const warm=325+Math.random()*40, cool=162+Math.random()*36;
  const step=13+Math.random()*8, saturation=.72+Math.random()*.22;
  function ink(hue:number,light:number) {
    const channels=[0,8,4].map(offset=>{
      const k=(offset+hue/30)%12;
      const channel=light-saturation*Math.min(light,1-light)*Math.max(-1,Math.min(k-3,9-k,1));
      return Math.round(channel*255).toString(16).padStart(2,"0");
    });
    return "#"+channels.join("");
  }
  return {
    warm:[ink(warm+3*step,.72),ink(warm+2*step,.59),ink(warm,.50),ink(warm+step,.38),ink(warm+4*step,.62)],
    cool:[ink(cool,.74),ink(cool+step,.57),ink(cool+2*step,.46),ink(cool+4*step,.34),ink(cool+3*step,.50)],
  };
}
function shuffleScopeColors(){
  const base=Math.random()*360,step=95+Math.random()*60;
  return [22,72,49,35,62,81,52].map((light,i)=>{
    const hue=Math.round((base+i*step+Math.random()*26)%360);
    return `hsl(${hue} ${72+Math.floor(Math.random()*25)}% ${light}%)`;
  });
}
function PrismDriftSample(){return <PrismDrift style={{width:"100%",height:"100%"}}/>;}

const collection = [
  {title:"Digital Kaleidoscope",description:"Drag across the glass or use the arrow keys to turn the mirrored pattern.",slug:"digital-kaleidoscope", category:"Procedural art",component:"DigitalKaleidoscope",icon:Grid2X2,preview:()=> <DigitalKaleidoscope/>},
  {title:"Breathing Bands",description:"A single ribbon of stepped color expands and settles in a slow rhythm.",slug:"breathing-bands", category:"Footers",component:"BreathingBandsFooter",icon:Layers2,preview:()=> <BreathingBandsFooter/>},
  {title:"Prism Drift",description:"Uneven vertical slices carry a rising color wave from citrus and pink into turquoise and violet.",slug:"prism-drift", category:"Procedural art",component:"PrismDrift",icon:Layers2,preview:PrismDriftSample},
  {title:"Cut Ink Footer",description:"Cut-paper letters overlap in four grainy inks. Change the word or mix your own palette.",slug:"cut-ink-footer", category:"Footers",component:"CutInkFooter",icon:Layers2,preview:()=> <CutInkFooter/>},
  {title:"Spectrum Type",description:"Turn the angle to cast a tapered spectrum from the letters. Depth sets how far the color travels.",slug:"spectrum-type", category:"Type & lettering",component:"SpectrumType",icon:Type,preview:()=> <SpectrumType/>},
  {title:"Magnetic Stickers",description:"Six paper cuts lean toward your pointer and spring back into place when you leave.",slug:"magnetic-stickers", category:"Icons & stickers",component:"MagneticSticker",icon:Layers2,preview:MagneticSheet},
  {title:"Afterglow Footer",description:"A soft horizon and fine guide lines frame a word edged in fluorescent light.",slug:"afterglow-footer", category:"Footers",component:"AfterglowFooter",icon:Layers2,preview:()=> <AfterglowFooter/>},
  {title:"Halftone Butterfly",description:"Five butterflies glide on separate paths. Shuffle their wings for new palettes and dot patterns.",slug:"halftone-butterfly", category:"Procedural art",component:"HalftoneButterfly",icon:Layers2,preview:()=> <HalftoneButterfly/>},
  {title:"Butterfly Meadow",description:"Six butterflies roam independently, alternating quick wingbeats with short glides. Move close to one to change its course.",slug:"butterfly-meadow", category:"Procedural art",component:"ButterflyMeadow",icon:Layers2,preview:()=> <ButterflyMeadow/>},
  {title:"Meadow Footer",description:"Scroll inside the landscape to reveal the river and farm beyond the fields.",slug:"meadow-footer", category:"Footers",component:"MeadowFooter",icon:Layers2,preview:MeadowSample},
  {title:"Paper Noticeboard",description:"Four die-cut paper pieces hold a short set of notices. Give each piece a heading, a detail, and an optional link.",slug:"paper-noticeboard", category:"Interface elements",component:"PaperNoticeboard",icon:Layers2,preview:NoticeboardSample},
  {title:"Ink Fusion",description:"Move the pointer across the print. Nearby dots draw together and fuse, then release as you pass.",slug:"ink-fusion", category:"Procedural art",component:"InkFusion",icon:Layers2,preview:FusionSample},
  {title:"Parallax Ink Stickers",description:"Move across a sticker to slide its dot screen over the yellow print.",slug:"parallax-ink-stickers", category:"Icons & stickers",component:"HalftoneSticker",icon:Layers2,preview:InkStickerSheet},
  {title:"Halftone Voice Blob",description:"Speech stirs the colored ink dots. Pause and they swirl into a spinning ring before drifting back.",slug:"halftone-voice-blob", category:"Avatars & voice",component:"HalftoneVoiceBlob",icon:Layers2,preview:()=> <HalftoneVoiceBlob microphone={false} size={180}/>},
  {title:"Frosted Tile Footer",description:"A single wash of color passes through two rows of straight-edged glass tiles.",slug:"frosted-tile-footer", category:"Footers",component:"FrostedTileFooter",icon:Layers2,preview:()=> <FrostedTileFooter/>},
  {title:"Voice Blob",description:"Pigments drift through a single blob. Louder syllables accelerate the color changes; vocal tone shifts the core. Enable the microphone to shape it with sound; audio stays in your browser.",slug:"voice-blob", category:"Avatars & voice",component:"VoiceBlob",icon:Layers2,preview:()=> <VoiceBlob microphone={false} size={175}/>},
  {title:"Card Cascade",description:"Cards bounce across the felt, leaving a trail of frozen frames. Replay to clear the table.",slug:"card-cascade", category:"Procedural art",component:"CardCascade",icon:Layers2,preview:()=> <CardCascade/>},
  {title:"Isometric Block Type",description:"Cube-built pieces tumble onto an isometric plane and assemble into your text.",slug:"isometric-block-type", category:"Type & lettering",component:"IsoBlockType",icon:Type,preview:()=> <IsoBlockType/>},
  {title:"Block Type",description:"Falling pieces turn and lock into letterforms. Change the text to build a new word.",slug:"block-type", category:"Type & lettering",component:"BlockType",icon:Type,preview:()=> <BlockType/>},
  {title:"Procedural Tree", description:"Angular stems grow from a single root. Change the branching depth or seed to grow another tree.",slug:"procedural-tree", category:"Procedural art",component:"ProceduralTree",icon:Layers2,preview:TreeThumbnail},
  {title:"Luminous Surfaces", description:"A frosted rim surrounds a pool of color. Move across a surface to shift its light, or select a finish to copy it.",slug:"luminous-surfaces", category:"Interface elements",component:"LuminousSurface",icon:Layers2,preview:LightSheet},
  {title:"Glass Bubbles", description:"Frosted edges catch the light around a pool of blue. The corner turns toward the sender as the message grows.", slug:"glass-bubbles", category:"Interface elements", component:"GlassBubble", icon:Layers2, preview:GlassThumbnail},
  {title:"Jelly Avatar", description:"A translucent avatar flows from a blue scallop to a pink ripple and a mint clover. Its color moves with its silhouette.", slug:"jelly-avatar", category:"Avatars & voice",component:"JellyAvatar",icon:Layers2,preview:JellyThumbnail},
  {title:"Embossed Badges", description:"Three softly beveled labels with engraved marks. Select a finish to copy its usage.", slug:"embossed-badges", category:"Interface elements", component:"EmbossedBadge", icon:Layers2, preview:EmbossedSheet},
  {title:"Motion Badges", description:"Six pastel badges with a gesture for each icon. Select a badge to use it in your prompt.", slug:"motion-badges", category:"Interface elements", component:"MotionBadge", icon:Layers2, preview:BadgeSheet},
  {title:"Gradient Stickers", description:"Four folder stickers for projects, receipts, scripts, and documents. Hover to peek inside, or tap to pin one open.", slug:"gradient-objects", category:"Icons & stickers", component:"SKILL", icon:Layers2, preview:GradientObjectsDemo},
  {title:"Gradient Folder", description:"Hover to fan the pages, or click to pin the folder open.", slug:"gradient-folder", category:"Icons & stickers", component:"GradientFolder", icon:Layers2, preview:() => <GradientFolder size={195}/>},
  {title:"Axonometric Icons", description:"A reusable skill for drawing isometric and dimetric SVG objects. Copy the instructions into your agent, then describe the object you want.", slug:"axonometric-icons", category:"Icons & stickers", component:"SKILL", icon:Layers2, preview:SkillExamples},
  {title:"Voxel Stickers", description:"Ten miniature objects built from colored blocks. Pick a sticker to see its raised details and copy its source.", slug:"voxel-stickers", category:"Icons & stickers", component:"VoxelSticker", icon:Layers2, preview:StickerThumbnail},
  { title: "Kawaii Face Kit", description: "A blushing face for a conversation. Pick an expression, then mix the eyes, mouth, and cheek color.", slug: "kawaii-face-kit", category:"Avatars & voice", component: "KawaiiFace", icon: Grid2X2, preview: KawaiiThumbnail },
  { title: "Pixel Character", description: "A little portrait built from colored squares. It glances to one side, tilts its head, and bobs back into place.", slug: "pixel-character", category:"Avatars & voice", component: "PixelCharacter", icon: Grid2X2, preview: PixelThumbnail },
  { title: "Motif Globe", description: "Continents turn across a field of shifting geometric marks. A band of teal, gold, and coral travels over the surface as the globe rotates.", slug: "motif-globe", category:"Procedural art", component: "MotifGlobe", icon: Globe, preview: GlobeDemo },
  { title: "Image Ripple Loader", description: "A grid of tiny marks lights up in passing waves. Watch the rings travel outward in a disc, or follow a band of color across the full frame.", slug: "image-ripple-loader", category:"Interface elements", component: "ImageRippleLoader", icon: Layers2, preview: RippleThumbnail },
  { title: "Kinetic paragraph", description: "A single word opens into a paragraph. Colored highlights mark the rhythm as the words move across the page.", slug: "kinetic-paragraph", category:"Type & lettering", component: "KineticParagraph", icon: Type, preview: KineticVideo },
  { title: "Glass Icons", description: "Hover, focus, or tap an icon to move its translucent layers.", slug: "glass-icons", category: "Icons & stickers", component: "GlassIcons", icon: Grid2X2, preview: GlassIcons,
    usage: "Render <GlassIcons fullSize /> for the interactive collection, or import GlassIcon for an individual scalable icon." },
  { title: "Face Stickers", description: "Drag any face anywhere on the board. Select it to change its hair, skin, or accent color. Use the arrow keys to fine-tune its position.", slug: "face-stickers", category: "Icons & stickers", component: "FaceStickers", icon: Layers2, preview: FaceStickers,
    usage: "Render <FaceStickers fullSize /> for the editable board. Import the named FaceSticker export to use an individual face with your own design, hair, skin, accent, and size props." },
  { title: "Flowercat", description: "Miso carries her flower as she wanders. Click the garden to call her over, or choose a color for her flower petals.", slug: "flowercat", category: "Avatars & voice", component: "FlowerCat", icon: Star, preview: FlowerCat,
    usage: "Extract art.js, meow-data.js and pose-data.js from the companion archive into public/flower-cat/extension/, then render <FlowerCat fullSize />. Preserve the drawn poses, flower colors, pause control and reduced-motion behavior." },
  { title: "Mood Clips", description: "Drag a clip onto a paper edge. Move the paper to carry its clips, or select a clip to change its expression.", slug: "mood-clips", category: "Interface elements", component: "MoodClips", icon: Layers2, preview: MoodClips,
    usage: "Render <MoodClips fullSize /> for a movable note with magnetic clips. Each clip can attach to any paper edge or be moved freely." },
];

const directorySections = [...new Set(collection.map(item => item.category))].map(category => ({
  category, items: collection.filter(item => item.category === category),
}));

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
const snapshot = () => window.location.hash === "#agent-portrait" ? "kawaii-face-kit" : window.location.hash === "#frosted-tile-button" ? "frosted-tile-footer" : window.location.hash.slice(1);
const home = () => "";

function Detail({ index, source, lines, composition }: { composition: string; index: number; source: string; lines: Token[][] }) {
  const item = collection[index];
  const Preview = item.preview;
  const isFolder = item.slug === "gradient-folder";
  const [folderColor,setFolderColor] = useState<FolderColor>("persimmon");
  const isoBlock = item.slug === "isometric-block-type";
  const [prismText,setPrismText]=useState("Prism");
  const [prismAngle,setPrismAngle]=useState(70),[prismDepth,setPrismDepth]=useState(155);
  const [printWord,setPrintWord]=useState("Bloom");
  const [pigments,setPigments]=useState<[string,string,string,string]>([...printInks]);
  const [driftColors,setDriftColors]=useState(driftPalettes);
  const [driftSpeed,setDriftSpeed]=useState(1);
  const [scope,setScope]=useState({variant:"Prism" as keyof typeof scopePresets,seed:0,colors:undefined as string[]|undefined,...scopePresets.Prism});
  const [bandPalette,setBandPalette]=useState<BandPalette>("citrus");
  const [glowWord,setGlowWord]=useState("hyperion");
  const [glowColors,setGlowColors]=useState(afterglowColors);
  const [wingSeed,setWingSeed]=useState(0);
  const [patternSeed,setPatternSeed]=useState(0);
  const isFrost = item.slug === "frosted-tile-footer";
  const [tileLabel,setTileLabel]=useState("Bloom");
  const [tileColors,setTileColors]=useState<[string,string,string]>(["#287940","#65db13","#d4ee16"]);
  const isVoice = item.slug === "voice-blob";
  const isCascade = item.slug === "card-cascade";
  const [paused,setPaused]=useState(false);
  const [deal,setDeal]=useState(0);
  const isBlock = isoBlock || item.slug === "block-type";
  const TextDemo = isoBlock ? IsoBlockType : BlockType;
  const [word,setWord]=useState("Hype");
  const [draftWord,setDraftWord]=useState("Hype");
  useEffect(() => {
    if (draftWord === word) return;
    const timer = window.setTimeout(() => setWord(draftWord), 300);
    return () => window.clearTimeout(timer);
  }, [draftWord, word]);
  const [drop,replayDrop]=useState(0);
  const isTree = item.slug === "procedural-tree";
  const [design,setDesign]=useState<TreeDesign>("Indigo pinwheel");
  const [tree,setTree] = useState({depth:3,seed:19});
  useEffect(()=>{if(isTree)setTree(t=>({...t,seed:Math.floor(Math.random()*1000)}));},[isTree]);
  const [growth,regrow] = useState(0);
  const isLight = item.slug === "luminous-surfaces";
  const [light,setLight] = useState<LightFinish>("bloom");
  const isGlass = item.slug === "glass-bubbles";
  const isJelly = item.slug === "jelly-avatar";
  const isEmbossed = item.slug === "embossed-badges";
  const [finish,setFinish] = useState<BadgeFinish>("branding");
  const isBadge = item.slug === "motion-badges";
  const [badge,setBadge] = useState<BadgeKind>("Digital");
  const isGradientSkill = item.slug === "gradient-objects";
  const isSkill = isGradientSkill || item.slug === "axonometric-icons";
  const isVoxel = item.slug === "voxel-stickers";
  const [sticker,setSticker] = useState<StickerName>("Globe");
  const isKawaii = item.slug === "kawaii-face-kit";
  const [face, setFace] = useState(initialFace);
  const isPixel = item.slug === "pixel-character";
  const [pixel, setPixel] = useState(defaultPixel);
  const isGlobe = item.slug === "motif-globe";
  const isRipple = item.slug === "image-ripple-loader";
  const [previewHue,setPreviewHue]=useState(0);
  const paletteInstruction=previewHue ? `Wrap the rendered preview in a div with style={{filter:"hue-rotate(${previewHue}deg)"}} to reproduce the selected colors.` : "";
  const [mode, setMode] = useState<RippleDemoMode>("disc");
  const [feedback, setFeedback] = useState("");
  const [manual, setManual] = useState("");
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  async function copy(kind: "code" | "prompt") {
    const text = kind === "code" ? source : item.usage ? [item.usage, "```tsx", source, "```"].join("\n\n") : item.slug === "digital-kaleidoscope" ? [`Render the supplied <DigitalKaleidoscope {...${JSON.stringify(scope)}} /> in a sized container. Preserve drag and keyboard controls and reduced-motion support.`, "```tsx", source, "```"].join("\n\n") : item.slug === "breathing-bands" ? [`Render <BreathingBandsFooter palette="${bandPalette}"/> as a single responsive band. Pass footer links or credits as children beneath the artwork. Preserve the breathing cycle and reduced-motion still.`, "```tsx", source, "```"].join("\n\n") : item.slug === "prism-drift" ? [`Use the supplied <PrismDrift speed={${driftSpeed}} palettes={${JSON.stringify(driftColors)}}> inside a hero, footer, or panel. Pass content as children or give an empty instance a height. Preserve the selected colors, speed and reduced-motion support.`, "```tsx", source, "```"].join("\n\n") : item.slug === "cut-ink-footer" ? [`Render the supplied <CutInkFooter word={${JSON.stringify(printWord)}} inks={${JSON.stringify(pigments)}} /> at the bottom of your page. Preserve the overprint blending and grain.`, "```tsx", source, "```"].join("\n\n") : item.slug === "spectrum-type" ? [`Render the supplied <SpectrumType text={${JSON.stringify(prismText)}} angle={${prismAngle}} depth={${prismDepth}} /> as a hero heading. Angle is clockwise in degrees from right. Depth sets the projected distance in SVG units.`, "```tsx", source, "```"].join("\n\n") : item.slug === "magnetic-stickers" ? ["Use MagneticSticker in a sized container with Motion for React installed. Choose ticket, seal, pass, tabs, coupon, or strip via cut. Customize the short label and paper color. Preserve the pointer springs and reduced-motion support.", "```tsx", source, "```"].join("\n\n") : item.slug === "afterglow-footer" ? [`Place the supplied AfterglowFooter at the bottom of the page. Render <AfterglowFooter word={${JSON.stringify(glowWord)}} colors={${JSON.stringify(glowColors)}} />. Use heading to customize the smaller line of text.`, "```tsx", source, "```"].join("\n\n") : item.slug === "halftone-butterfly" ? [`Render the supplied <HalftoneButterfly seed={${wingSeed}} patternSeed={${patternSeed}} /> in a responsive container to reproduce the selected wing palettes and patterns. Preserve its dotted wings, cycling ink colors, flutter, and reduced-motion still.`, "```tsx", source, "```"].join("\n\n") : item.slug === "butterfly-meadow" ? ["Render the supplied ButterflyMeadow React component in a responsive container. Preserve its continuous roaming flight, pointer interaction and reduced-motion support.", "```tsx", source, "```"].join("\n\n") : item.slug === "meadow-footer" ? ["Use the supplied MeadowFooter at the bottom of the page. Pass brand, description, credit and groups of real navigation links. Preserve scroll parallax and reduced-motion behavior.", "```tsx", source, "```"].join("\n\n") : item.slug === "paper-noticeboard" ? ["Use the supplied PaperNoticeboard React component for four related pieces of website information. Pass a descriptive label and a notices tuple with title, detail, and optional href for each piece. Keep text selectable and preserve the responsive layout.", "```tsx", source, "```"].join("\n\n") : item.slug === "ink-fusion" ? ["Use the supplied InkFusion wrapper around your component. Give the wrapper dimensions or let its children size it. Set ink to customize the dot color. Keep the decorative layer behind content; transparent surfaces reveal it. Retain hover, focus and reduced-motion behavior.", "```tsx", source, "```"].join("\n\n") : item.slug === "parallax-ink-stickers" ? ["Use the supplied HalftoneSticker React component inside a sized container. Choose spark, disc, cube, bow, arrow or vase with the shape prop. Set base and ink colors as needed. Preserve pointer parallax on the ink layer and reduced-motion support.", "```tsx", source, "```"].join("\n\n") : item.slug === "halftone-voice-blob" ? ["Render the supplied HalftoneVoiceBlob with opt-in microphone input. Set microphone={false} for an ambient thumbnail. Preserve local voice analysis and microphone cleanup.", "```tsx", source, "```"].join("\n\n") : isFrost ? [
      `Integrate the supplied FrostedTileFooter. Render <FrostedTileFooter label={${JSON.stringify(tileLabel)}} colors={${JSON.stringify(tileColors)}} /> at the bottom of the page. Pass footer links or secondary content as children if needed.`, "```tsx", source, "```",
    ].join("\n\n") : isVoice ? [
      "Use the named VoiceBlob client component below. Render <VoiceBlob /> to offer opt-in microphone input, or <VoiceBlob microphone={false}/> for an ambient preview. Keep processing local, handle denied permission, and release the stream on stop or unmount.", "```tsx", source, "```",
    ].join("\n\n") : isCascade ? [
      "Use the supplied CardCascade React canvas component in a client boundary. Render <CardCascade/>. Toggle paused to pause or resume and increment replay to clear the trails. Preserve the reduced-motion still and offscreen pause.", "```tsx", source, "```",
    ].join("\n\n") : isBlock ? [
      `Integrate the named ${item.component} React component in a client boundary. Render <${item.component} text={${JSON.stringify(word)}} />. Increment its replay prop to restart the drop. Keep the reduced-motion still and accessible text label.`, "```tsx", source, "```",
    ].join("\n\n") : isTree ? [
      `Use the named ProceduralTree export in a React project. Render <ProceduralTree design="${design}" depth={${tree.depth}} seed={${tree.seed}} />. Keep seeded geometry, parent-before-child animation and reduced-motion behavior. In Next.js import from a client boundary.`,
      "```tsx", source, "```",
    ].join("\n\n") : isLight ? [
      `Use the named LuminousSurface React export in a client boundary. Wrap your content with <LuminousSurface finish="${light}">…</LuminousSurface>. Preserve the frosted rim, pointer lighting, focus feedback, and reduced-motion fallback.`, "```tsx", source, "```",
    ].join("\n\n") : isGlass ? [
      'Use the supplied GlassBubble React component in a column flex container. Render <GlassBubble side="incoming">Incoming message</GlassBubble> or <GlassBubble side="outgoing">Outgoing message</GlassBubble>. Preserve its layered radial gradients, shaded rim, readable text, and responsive wrapping. It requires only React.',
      "```tsx", source, "```",
    ].join("\n\n") : isJelly ? [
      'Save the complete source as JellyAvatar.tsx and import its named JellyAvatar export. Render <JellyAvatar size={240} cycleSeconds={12} />. Keep the shape and color tracks synchronized, scoped SVG definitions, and reduced-motion fallback. Set animated={false} for a static avatar.',
      "```tsx", source, "```",
    ].join("\n\n") : isEmbossed ? [
      `Use the complete EmbossedBadge React component with motion/react. Render <EmbossedBadge finish="${finish}" />. Preserve its matching face, bevel, engraved text and icon treatments. Use label for custom copy and onClick for an interactive badge.`, "```tsx", source, "```",
    ].join("\n\n") : isBadge ? [
      `Integrate the named MotionBadge React export below using motion/react. Render <MotionBadge kind="${badge}" />. Pass label to customize the text or onClick for an actionable badge. Preserve reduced-motion support.`,
      "```tsx", source, "```",
    ].join("\n\n") : isFolder ? [
      `Integrate the supplied GradientFolder named React export with motion/react from the motion package. Use a client boundary. Render <GradientFolder color="${folderColor}" label="Field notes" />. Preserve its layered gradients, staggered springs, keyboard focus and touch interaction, and reduced-motion handling.`,
      "GradientFolder.tsx (complete source):", "```tsx", source, "```",
    ].join("\n\n") : isGradientSkill ? "Use this skill to design a gradient object. Ask which object and palette if unspecified.\n\n" + source : isSkill ? "Create an isometric or dimetric SVG icon using the skill below. If I have not named the object yet, ask which object to draw.\n\n" + source : isVoxel ? [
      "Use the named React export VoxelSticker from the complete source below. Preserve its transparent background, block geometry, and shading. It needs React only.",
      `Save as VoxelSticker.tsx, import { VoxelSticker } from "./VoxelSticker", and render <VoxelSticker name="${sticker}" size={240} />.`,
      "```tsx", source, "```",
    ].join("\n\n") : isKawaii ? kawaiiPrompt(face, source) : isGlobe ? [
      "Integrate the named React export MotifGlobe using the complete component below. Save it as MotifGlobe.tsx in a client boundary. It imports three, including when using its software renderer. Use the project's package manager to provide three and matching TypeScript declarations if needed.",
      "Mount the globe in a responsive square. Preserve the built-in geographic mask, reduced-motion still, offscreen pause, and cleanup. Leave phase unset for animation; choose a fixed phase in [0,1) only for a still. Use a descriptive label for meaningful content or decorative for a purely decorative placement.",
      'Example usage:\n```tsx\nimport { MotifGlobe } from "./MotifGlobe";\n\nexport function Preview() {\n  return <MotifGlobe aspectRatio={1} period={5} renderer="software" background="#0B1011" colors={["#5EA79D", "#EFD38E", "#FFB49F"]} outline="#75928A" idleColor="#1E302F" label="Rotating motif globe" />;\n}\n```',
      paletteInstruction, "MotifGlobe.tsx (complete source):", "```tsx", source, "```",
    ].join("\n\n") : isRipple ? [paletteInstruction,ripplePrompt(mode, source)].filter(Boolean).join("\n\n") : [
      "Use the named export KineticParagraph from the full component below in a Remotion composition. Keep its existing animation. Return ready-to-use TSX for the composition.",
      "The example uses an original paragraph beginning with a word that stands alone. Pass it through text. Set background for the canvas, ink for text and outlines, and blue and yellow for the two highlights. Keep these prop names. If adapting the palette, keep ink legible on all three surfaces.",
      "Use one complete 5.6-second cycle with durationInFrames={Math.round(fps * durationSeconds)}. Register the composition in the project's Remotion root.",
      "Root.tsx (complete example):", "```tsx", composition, "```",
      "KineticParagraph.tsx (complete source):", "```tsx", source, "```",
    ].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      window.clearTimeout(copyTimer.current);
      setFeedback(kind);
      copyTimer.current = window.setTimeout(() => setFeedback(""), 1000);
      setManual("");
    } catch {
      setFeedback("");
      setManual(text);
    }
  }
  return <>
    <header className="detail-head">
      <h1>{item.title}</h1>
      <div className="detail-actions"><RepositoryAction/>
        <CopyAction label="Copy prompt" copied={feedback==="prompt"} onCopy={()=>copy("prompt")}/>
      </div>
    </header>
    <p className="component-description">{item.description}</p>
    {item.slug === "halftone-butterfly" && <div className="demo-modes">
      <Button variant="outline" onClick={()=>setWingSeed(crypto.getRandomValues(new Uint32Array(1))[0] || 1)}>Shuffle wings</Button>
      <Button variant="outline" onClick={()=>setPatternSeed(crypto.getRandomValues(new Uint32Array(1))[0] || 1)}>Randomize markings</Button>
      <Button variant="outline" disabled={wingSeed===0 && patternSeed===0} onClick={()=>{setWingSeed(0);setPatternSeed(0)}}>Reset wings</Button>
    </div>}
    {(isGlobe||isRipple) && <div className="demo-modes" role="group" aria-label="Preview controls">
      {isRipple && (["disc", "frame"] as const).map(value => <MotionButton {...buttonGestures} variant="outline" key={value} aria-pressed={mode === value} onClick={() => setMode(value)}>{value === "disc" ? "Disc ripple" : "Full-frame sweep"}</MotionButton>)}
      <Button variant="outline" onClick={()=>setPreviewHue(hue=>(hue+45+Math.floor(Math.random()*271))%360)}>Shuffle colors</Button>
    </div>}
    {item.slug === "flowercat" ? <FlowerCat fullSize/> : item.slug === "face-stickers" ? <FaceStickers fullSize/> : item.slug === "mood-clips" ? <MoodClips fullSize/> : item.slug === "glass-icons" ? <GlassIcons fullSize/> : <section style={(isGlobe||isRipple)&&previewHue ? {filter:`hue-rotate(${previewHue}deg)`} : undefined} data-mode={isRipple ? mode : undefined} className={'stage art-' + item.slug} aria-label={item.title + " preview"}>
      {item.slug === "digital-kaleidoscope" ? <DigitalKaleidoscope {...scope}/> : item.slug === "breathing-bands" ? <BreathingBandsFooter palette={bandPalette}/> : item.slug === "prism-drift" ? <PrismDrift speed={driftSpeed} palettes={driftColors} style={{width:"100%",height:"100%"}}/> : item.slug === "cut-ink-footer" ? <CutInkFooter word={printWord} inks={pigments}/> : item.slug === "spectrum-type" ? <SpectrumType text={prismText} angle={prismAngle} depth={prismDepth}/> : item.slug === "afterglow-footer" ? <AfterglowFooter word={glowWord} colors={glowColors}/> : item.slug === "halftone-butterfly" ? <HalftoneButterfly seed={wingSeed} patternSeed={patternSeed}/> : item.slug === "halftone-voice-blob" ? <HalftoneVoiceBlob size="min(64vw, 260px)"/> : isFrost ? <FrostedTileFooter label={tileLabel} colors={tileColors}/> : isVoice ? <VoiceBlob size="min(63vw, 280px)"/> : isCascade ? <CardCascade paused={paused} replay={deal}/> : isBlock ? <TextDemo text={word} replay={drop}/> : isTree ? <ProceduralTree key={growth} design={design} {...tree}/> : isLight ? <LightSheet choose={setLight}/> : isGlass ? <GlassConversation/> : isJelly ? <JellyAvatar size="min(85%, 360px)"/> : isEmbossed ? <EmbossedSheet choose={setFinish}/> : isBadge ? <BadgeSheet choose={setBadge}/> : isFolder ? <GradientFolder color={folderColor} size="min(85%, 360px)"/> : isGradientSkill ? <GradientObjectsDemo/> : isSkill ? <SkillExamples/> : isVoxel ? <VoxelSticker name={sticker} size="min(80%, 340px)"/> : isKawaii ? <KawaiiFace expression={face.expression} eyes={face.eyes || undefined} mouth={face.mouth || undefined} blush={face.blush} size="min(78%, 320px)"/> : isPixel ? <PixelCharacter {...pixel} size="min(75%, 336px)"/> : isRipple ? <RippleDemo mode={mode} fullSize/> : <Preview fullSize/>}
    </section>}
    {item.slug === "afterglow-footer" && <div className="pixel-controls afterglow-controls">
      <label>Word<input value={glowWord} onChange={e=>setGlowWord(e.target.value)}/></label>
      {(Object.keys(afterglowColors) as (keyof typeof afterglowColors)[]).map(key=><DirectoryColor key={key} label={key} value={glowColors[key]} onChange={hex=>setGlowColors({...glowColors,[key]:hex})}/>)}
    </div>}
    {item.slug==="spectrum-type" && <div className="pixel-controls">
      <label>Hero text<input value={prismText} onChange={e=>setPrismText(e.target.value)}/></label>
      <label>Angle · {prismAngle}°<input type="range" min="0" max="360" value={prismAngle} onChange={e=>setPrismAngle(e.target.valueAsNumber)}/></label>
      <label>Depth · {prismDepth}<input type="range" min="0" max="280" value={prismDepth} onChange={e=>setPrismDepth(e.target.valueAsNumber)}/></label>
    </div>}
    {item.slug==="cut-ink-footer" && <div className="pixel-controls afterglow-controls">
      <label>Word<input value={printWord} onChange={e=>setPrintWord(e.target.value)}/></label>
      {pigments.map((ink,i)=><DirectoryColor key={i} label={`Ink ${i+1}`} value={ink} onChange={hex=>{
        const next:typeof pigments=[...pigments];next[i]=hex;setPigments(next);
      }}/>)}
    </div>}
    {item.slug==="prism-drift" && <div className="drift-controls">
      {(["warm","cool"] as const).map(group=><fieldset key={group}><legend>{group==="warm"?"Warm palette":"Cool palette"}</legend>
        {driftColors[group].map((ink,i)=><DirectoryColor compact key={i} label={group+" "+(i+1)} value={ink} onChange={hex=>{
          const next=[...driftColors[group]] as [string,string,string,string,string];next[i]=hex;
          setDriftColors({...driftColors,[group]:next});
        }}/>)}
      </fieldset>)}
      <div className="control-pair">
      <Button variant="outline" onClick={()=>setDriftColors(shuffleDriftPalettes())}>Shuffle colors</Button>
      <Button variant="outline" onClick={()=>setDriftColors(driftPalettes)}>Reset colors</Button>
      </div>
      <label>Speed · {driftSpeed}×<input type="range" min="0" max="3" step=".1" value={driftSpeed} onChange={e=>setDriftSpeed(e.target.valueAsNumber)}/></label>
    </div>}
    {item.slug==="digital-kaleidoscope" && <div className="scope-controls">
      <div className="scope-toolbar">
      <div className="demo-modes" role="group" aria-label="Optical preset">{(Object.keys(scopePresets) as (keyof typeof scopePresets)[]).map(variant=><Button key={variant} variant="outline" aria-pressed={scope.variant===variant} onClick={()=>setScope({variant,seed:0,colors:undefined,...scopePresets[variant]})}>{variant}</Button>)}</div>
      <div className="demo-modes" role="group" aria-label="Base pattern">
        <Button variant="outline" onClick={()=>setScope({...scope,seed:crypto.getRandomValues(new Uint32Array(1))[0]||1})}>Shuffle pattern</Button>
        <Button variant="outline" disabled={!scope.seed} onClick={()=>setScope({...scope,seed:0})}>Reset pattern</Button>
      </div>
      <div className="demo-modes" role="group" aria-label="Pattern colors">
        <Button variant="outline" onClick={()=>setScope({...scope,colors:shuffleScopeColors()})}>Shuffle colors</Button>
        <Button variant="outline" disabled={!scope.colors} onClick={()=>setScope({...scope,colors:undefined})}>Reset colors</Button>
      </div>
      </div>
      <div className="scope-dials">{([["mirrors",4,16,2],["speed",-36,36,1],["zoom",.4,2.5,.05],["drift",0,3,.05]] as const).map(([key,min,max,step])=><label key={key}>{key} <output>{scope[key]}</output><input type="range" min={min} max={max} step={step} value={scope[key]} onChange={e=>setScope({...scope,[key]:e.target.valueAsNumber})}/></label>)}</div>
    </div>}
    {item.slug==="breathing-bands" && <div className="demo-modes" role="group" aria-label="Band palette">
      {(["citrus","prism","lime"] as const).map(value=><Button key={value} variant="outline" aria-pressed={bandPalette===value} onClick={()=>setBandPalette(value)}>{value[0].toUpperCase()+value.slice(1)}</Button>)}
    </div>}
    {isFrost && <div className="pixel-controls">
      <label>Footer text<input value={tileLabel} maxLength={48} placeholder="Bloom" onChange={e=>setTileLabel(e.target.value)}/></label>
      {["Base","Midtone","Highlight"].map((name,i)=><DirectoryColor key={name} label={name} value={tileColors[i]} onChange={hex=>{
        const next: typeof tileColors=[...tileColors]; next[i]=hex; setTileColors(next);
      }}/>)}
    </div>}
    {isCascade && <div className="demo-modes"><Button variant="outline" onClick={()=>setPaused(p=>!p)}>{paused?"Resume":"Pause"}</Button><Button variant="outline" onClick={()=>{setPaused(false);setDeal(n=>n+1)}}>Replay cascade</Button></div>}
    {isBlock && <div className="pixel-controls"><label>Text<input maxLength={24} value={draftWord} onChange={e=>setDraftWord(e.target.value)} style={{border:"1px solid var(--edge)",borderRadius:6,padding:"6px 10px",color:"var(--foreground)"}}/></label><Button variant="outline" onClick={()=>{setWord(draftWord); replayDrop(n=>n+1)}}>Replay drop</Button></div>}
    {isTree && <div className="pixel-controls">
      <DirectorySelect label="Design" value={design} options={treeDesigns} onChange={setDesign}/>
      {(["depth","seed"] as const).map(k=><label key={k}>{k[0].toUpperCase()+k.slice(1)} · {tree[k]}<input type="range" min={k==="seed"?0:1} max={k==="depth"?5:999} value={tree[k]} onChange={e=>setTree({...tree,[k]:Number(e.target.value)})}/></label>)}
      <div className="control-pair">
      <Button variant="outline" onClick={()=>setTree(t=>({...t,seed:(t.seed+1+Math.floor(Math.random()*999))%1000}))}>New tree</Button>
      <Button variant="outline" onClick={()=>regrow(n=>n+1)}>Replay growth</Button>
      </div>
    </div>}
    {isFolder && <div className="demo-modes" role="group" aria-label="Folder palette">{(Object.keys(folderColors) as FolderColor[]).map(color=><Button key={color} variant="outline" aria-pressed={folderColor===color} onClick={()=>setFolderColor(color)}>{color[0].toUpperCase()+color.slice(1)}</Button>)}</div>}
    {isVoxel && <div className="face-sheet" role="group" aria-label="Sticker designs">{stickerNames.map(name =>
      <button key={name} aria-label={name} aria-pressed={name===sticker} onClick={()=>setSticker(name)}><span aria-hidden="true"><VoxelSticker name={name} size={56}/></span>{name}</button>
    )}</div>}
    {isKawaii && <KawaiiControls value={face} change={setFace}/>}
    {isPixel && <PixelControls value={pixel} change={setPixel}/>}
    {isSkill && <div style={{paddingTop:20,marginBottom:-22,paddingBottom:20}}><a className="skill-download" style={{display:"inline-flex",alignItems:"center",padding:"8px 0",margin:0}} href={`/skills/${item.slug}.zip`} download>Download skill and {isGradientSkill ? "components" : "SVG examples"} ↓</a></div>}
    {item.slug === "flowercat" && <div className="pixel-controls flowercat-files">
      <a className={buttonVariants({variant:"outline"})} href="/flower-cat/extension/poses.svg" download>Download cat artwork</a>
      <a className={buttonVariants({variant:"outline"})} href="/flower-cat/flowercat-extension.zip" download>Download browser extension</a>
      <details><summary className={buttonVariants({variant:"outline"})}>Install the extension</summary>
        <p>Unzip the download, open the Extensions page in Chrome or Edge, turn on Developer mode, and choose Load unpacked. Select the folder containing manifest.json, then refresh an open tab.</p>
      </details>
    </div>}
    <section className="source-section" aria-labelledby="source-title">
      <div className="source-heading">
        <h2 id="source-title">{isSkill?"Skill":"Code"}</h2>
        <CopyAction label={isSkill?"Copy skill":"Copy code"} copied={feedback==="code"} onCopy={()=>copy("code")}/>
      </div>
      <div className="editor-frame">
        <pre className="editor" tabIndex={0} aria-label="Scrollable source code"><code>{lines.map((tokens, i) => <span className="line" key={i}><i aria-hidden="true">{i + 1}</i><span>{tokens.map((token, j) => <span key={j} className={'tok-' + token.kind}>{token.text}</span>)}{'\n'}</span></span>)}</code></pre>
        <span className="editor-edge" aria-hidden="true"/>
      </div>
    </section>
    {manual && <label className="manual">Select and copy the text<textarea autoFocus readOnly value={manual} onFocus={e => e.target.select()}/></label>}
    <span className="sr-only" role="status">{feedback && feedback + " copied"}</span>
  </>;
}

const repositoryUrl = process.env.NEXT_PUBLIC_GITHUB_REPO_URL || "https://github.com/yash-dot-com/hyper";

function RepositoryAction() {
  return <a className={buttonVariants({className:"repository-action prompt-action"})} href={repositoryUrl} target="_blank" rel="noopener noreferrer"><Star size={15} aria-hidden="true"/>Star on GitHub</a>;
}

export function Showcase({ sources, highlighted, composition }: { composition: string; sources: string[]; highlighted: Token[][][] }) {
  const slug = useSyncExternalStore(subscribe, snapshot, home);
  const index = collection.findIndex(item => item.slug === slug);
  const [open, setOpen] = useState(false);
  return <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 460, damping: 32 }}>
    <div className="library">
    <aside className={open ? "rail open" : "rail"}>
      <div className="rail-head"><motion.a whileHover={{ rotate: -2, scale: 1.035 }} whileTap={{ rotate: 0, scale: 0.97 }} className="wordmark" href="#home" onClick={() => setOpen(false)}>hyper</motion.a>
        <motion.button {...buttonGestures} className="menu-toggle" aria-expanded={open} aria-label="Component navigation" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</motion.button>
      </div>
      <nav aria-label="Directory navigation" onClick={event => { if ((event.target as Element).closest("a")) setOpen(false); }}>
        <a href="#home" aria-current={index === -1 && slug !== "about" ? "page" : undefined}><Home/>Home</a>
        <a href="#about" aria-current={slug === "about" ? "page" : undefined}><User/>About me</a>
        {directorySections.map(({category, items}) => <div key={category}>
          <h2>{category}</h2>
          {items.map(item => <a key={item.slug} href={'#' + item.slug} aria-current={item.slug === slug ? "page" : undefined}><item.icon/>{item.title}</a>)}
        </div>)}
      </nav>
    </aside>
    <main className="canvas" key={slug}>
      {slug !== "about" && index < 0 && <RepositoryAction/>}
      {slug === "about" ? <section className="author-profile" aria-labelledby="author-name">
        <header className="detail-head"><h1 id="author-name" className="author-block-name" aria-label="Yash Sonalekar"><BlockType text="yash sonalekar"/></h1></header>
        <div className="author-story">
          <p className="component-description">Hyper is my place to play with small details. I’ll spend an afternoon on the way a butterfly banks, two inks overlap, or a button settles after a click.</p>
          <p className="component-description">Every experiment comes with its code so you can take it apart and make it yours.</p>
          <nav className="author-links" aria-label="Social profiles and project repository">
            {[
              ["GitHub", "https://github.com/yash-dot-com"],
              ["LinkedIn", "https://www.linkedin.com/in/yash-sonalekar/"],
              ["YouTube", "https://www.youtube.com/@Yashhh02"],
            ].map(([label, href]) => <motion.a {...buttonGestures} className={buttonVariants()} key={label} href={href} target="_blank" rel="me noopener noreferrer">
              {label}<ArrowUpRight size={15} aria-hidden="true"/>
            </motion.a>)}
            <motion.a {...buttonGestures} className={buttonVariants()} href={repositoryUrl} target="_blank" rel="noopener noreferrer">
              <Star size={15} aria-hidden="true"/>Star on GitHub
            </motion.a>
          </nav>
        </div>
      </section> : index < 0 ? <>
        <header className="directory-intro">
          <p>Hyper is an open-source directory of small experiments in motion and interaction.<br/>
            Try a component, take its code, or give your coding agent one of the UI skills or prompts.
          </p>
          <p>Feel free to contribute components or AI skills.</p>
        </header>
        {directorySections.map(({category, items}) => <section className="gallery-section" key={category}>
          <h2>{category}</h2>
          <div className="gallery">{items.map(item => <article className={'tile art-' + item.slug} key={item.slug}>
          <div className="mini" inert aria-hidden="true"><item.preview/></div>
          <a href={'#' + item.slug}>{item.title}<ArrowUpRight/></a>
        </article>)}</div>
        </section>)}

      </> : <Detail composition={composition} index={index} source={sources[index]} lines={highlighted[index]}/>}
    </main>
    </div>
  </MotionConfig>;
}
