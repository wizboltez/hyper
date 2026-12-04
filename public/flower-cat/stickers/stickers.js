(() => {
  const names = ["Green headphones", "Blonde devil", "Silver star antennae", "Blue cap and sunglasses", "Black hair and star clips", "Red spikes", "Pink sunglasses and horns", "Pink beanie and headphones", "Orange star antennae"];
  const centers = [[248,249],[590,245],[946,238],[250,589],[592,598],[950,583],[246,950],[590,946],[946,945]];
  const tilts = [-5, 4, -3, 4, -2, 5, -4, 3, -3];
  const motions = new Map();
  const cutouts = [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = (w, h) => Object.assign(document.createElement("canvas"), {width:w, height:h});

  function makeSticker(image, cx, cy) {
    const width = 320, height = 276;
    const crop = canvas(width, height);
    const ctx = crop.getContext("2d", {willReadFrequently:true});
    ctx.drawImage(image, cx-width/2, cy-height/2, width, height, 0, 0, width, height);
    const pixels = ctx.getImageData(0, 0, width, height);
    const rgba = pixels.data;
    const outside = new Uint8Array(width * height);
    const queue = new Int32Array(width * height);
    let head = 0, tail = 0;
    function visit(i) {
      if (outside[i]) return;
      const p = i*4;
      if (Math.min(rgba[p],rgba[p+1],rgba[p+2]) < 205) return;
      outside[i] = 1;
      queue[tail++] = i;
    }
    for (let x=0;x<width;x++) { visit(x); visit((height-1)*width + x); }
    for (let y=0;y<height;y++) { visit(y*width); visit(y*width+width-1); }
    // Only exterior paper is transparent. Whites inside eyes and headphones stay opaque.
    while (head < tail) {
      const i = queue[head++], x = i%width;
      if (x) visit(i-1);
      if (x+1<width) visit(i+1);
      if (i>=width) visit(i-width);
      if (i+width<outside.length) visit(i+width);
    }
    let left=width, top=height, right=0, bottom=0;
    for (let i=0;i<outside.length;i++) {
      if (outside[i]) { rgba[i*4+3]=0; continue; }
      const x=i%width,y=Math.floor(i/width);
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    ctx.putImageData(pixels,0,0);
    const result = canvas(right-left+27,bottom-top+27);
    const out = result.getContext("2d");
    const ox=13-left, oy=13-top;
    // A white, rounded vinyl edge follows the source silhouette at its native resolution.
    for (let n=0;n<24;n++) {
      const a=2*Math.PI*n/24;
      out.drawImage(crop, ox + 7*Math.cos(a), oy + 7*Math.sin(a));
    }
    out.globalCompositeOperation="source-in";
    out.fillStyle="#fffdfb";
    out.fillRect(0,0,result.width,result.height);
    out.globalCompositeOperation="source-over";
    out.drawImage(crop,ox,oy);
    return result;
  }
  function peel(art, index, delay=0) {
    if (reduced.matches) return;
    motions.get(art)?.cancel();
    const tilt=tilts[index], side=index%2 ? 1 : -1;
    const base="rotate("+tilt+"deg)";
    const animation = art.animate([
      {transform:base,offset:0},
      {transform:base+" translateY(2px) scale(1.025,.972)",offset:.12},
      {transform:"translateY(-13px) rotate("+(tilt+side*10)+"deg) rotateY("+(side*16)+"deg) scale(1.07)",offset:.42,filter:"drop-shadow(2px 14px 6px #4e3c6048)"},
      {transform:"translateY(-2px) rotate("+(tilt-side*3)+"deg) scale(1.015)",offset:.72},
      {transform:base+" translateY(1px) scale(1.012,.986)",offset:.86},
      {transform:base,offset:1}
    ],{duration:720,easing:"cubic-bezier(.26,.61,.38,1)",delay});
    motions.set(art,animation);
  }
  const image = new Image();
  image.onload = () => {
    for (const [index, [cx,cy]] of centers.entries()) {
      const art = makeSticker(image,cx,cy);
      const tile = document.createElement("button");
      tile.className="sticker";
      tile.type="button";
      tile.setAttribute("aria-label","Peel sticker: "+names[index]);
      tile.style.setProperty("--tilt",tilts[index]+"deg");
      tile.append(art);
      tile.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse") peel(art,index);});
      tile.addEventListener("click",()=>peel(art,index));
      document.getElementById("sheet").append(tile);
      cutouts.push(art);
    }
    document.getElementById("peel").disabled=false;
  };
  image.src = window.stickerSheetImage;
  document.getElementById("peel").addEventListener("click",()=>cutouts.forEach((art,i)=>peel(art,i,i*57)));
  reduced.addEventListener("change",()=>{if(reduced.matches) for(const a of motions.values()) a.cancel();});
})();
