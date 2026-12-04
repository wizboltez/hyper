(() => {
  const desk=document.getElementById("desk"), paper=document.getElementById("paper");
  const select=document.getElementById("face"), clip=document.getElementById("clip"), status=document.getElementById("status");
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const faces=["happy","sad","wink","surprised","neutral","happy","wink"];
  const looseStarts=[[.19,.25],[.69,.28],[.81,.34],[.73,.56],[.88,.64],[.68,.79],[.62,.47]];
  const angles=[-10,-31,22,10,-17,34,-16], pitches=[6,38,53,12,40,54,13];
  let width=0,height=0,size=0,z=4,paperX=0,paperY=0,selected=6,drag=null;
  const coins=[];

  function drawFace(canvas,expression) {
    const ctx=canvas.getContext("2d");
    ctx.clearRect(0,0,25,25);
    ctx.fillStyle="#171017";
    for(let y=0;y<25;y++) for(let x=0;x<25;x++) {
      const d=Math.hypot(x-12,y-12);
      if(d>10.3&&d<=11.5) ctx.fillRect(x,y,1,1);
    }
    if(expression==="wink") ctx.fillRect(6,9,4,1);
    else ctx.fillRect(7,8,2,3);
    ctx.fillRect(16,8,2,3);
    const mouth={
      happy:[[6,14,2,2],[8,16,2,1],[10,17,5,1],[15,16,2,1],[17,14,2,2]],
      wink:[[7,15,2,1],[9,16,6,1],[15,15,2,1],[17,13,1,2]],
      sad:[[6,17,2,2],[8,16,2,1],[10,15,5,1],[15,16,2,1],[17,17,2,2]],
      neutral:[[8,16,9,2]],surprised:[[10,14,5,1],[9,15,2,3],[14,15,2,3],[10,18,5,1]]
    };
    for(const block of mouth[expression]) ctx.fillRect(...block);
  }
  function paperPoint(coin) {
    const w=paper.offsetWidth,h=paper.offsetHeight;
    if(coin.edge==="top"||coin.edge==="bottom") return [paperX+coin.offset*w,paperY+(coin.edge==="bottom"?h:0)];
    return [paperX+(coin.edge==="right"?w:0),paperY+coin.offset*h];
  }
  function render() {
    paper.style.left=paperX+"px";paper.style.top=paperY+"px";
    for(const c of coins) {
      if(c.edge) [c.x,c.y]=paperPoint(c);
      c.el.style.left=c.x+"px";c.el.style.top=c.y+"px";
      c.el.dataset.attached=String(Boolean(c.edge));
      c.el.style.setProperty("--angle",(c.edge?{top:0,right:90,bottom:180,left:-90}[c.edge]+c.angle*.22:c.angle)+"deg");
      c.el.style.setProperty("--pitch",(c.edge?5:c.pitch)+"deg");
    }
  }
  function controls() {
    const c=coins[selected];
    for(const item of coins) {
      item.el.setAttribute("aria-pressed",String(item===c));
      item.el.setAttribute("aria-label",(item.lime?"Lime":"Pink")+" "+item.face+" coin, "+(item.edge?"clipped":"loose"));
    }
    select.value=c.face;clip.textContent=c.edge?"Unclip":"Attach to paper";
    status.textContent=c.edge?"Clipped to the "+c.edge+" edge":"Loose clip";
  }
  function nearest(c) {
    const w=paper.offsetWidth,h=paper.offsetHeight;
    const u=clamp((c.x-paperX)/w,.04,.96),v=clamp((c.y-paperY)/h,.04,.96);
    return [["top",u,paperX+u*w,paperY],["bottom",u,paperX+u*w,paperY+h],["left",v,paperX,paperY+v*h],["right",v,paperX+w,paperY+v*h]]
      .map(([edge,offset,x,y])=>({edge,offset,distance:Math.hypot(x-c.x,y-c.y)})).sort((a,b)=>a.distance-b.distance)[0];
  }
  function choose(i) {selected=i;coins[i].el.style.zIndex=String(++z);controls();}
  function toggleClip() {
    const c=coins[selected];
    if(c.edge){c.edge=null;c.x=clamp(c.x+size*.55,size/2,width-size/2);c.y=clamp(c.y-size*.45,size/2,height-size/2);}
    else {const near=nearest(c);c.edge=near.edge;c.offset=near.offset;}
    render();controls();
  }
  function positionPaper(x,y) {
    const pad=size*.55;
    paperX=clamp(x,pad,width-paper.offsetWidth-pad);
    paperY=clamp(y,pad,height-paper.offsetHeight-pad);
  }
  function layout() {
    const ow=width,oh=height;
    width=desk.clientWidth;height=desk.clientHeight;size=clamp(width*.12,55,110);
    desk.style.setProperty("--size",size+"px");
    positionPaper(ow?paperX/ow*width:width*.095,oh?paperY/oh*height:height*.20);
    coins.forEach((c,i)=>{
      c.x=clamp(ow?c.x/ow*width:looseStarts[i][0]*width,size/2,width-size/2);
      c.y=clamp(oh?c.y/oh*height:looseStarts[i][1]*height,size/2,height-size/2);
    });
    render();
  }
  function start(event, index) {
    if(event.button!==0||drag)return;
    const el=event.currentTarget;
    if(index!==null) choose(index);
    const c=coins[index];
    drag={el,index,id:event.pointerId,px:event.clientX,py:event.clientY,x:c?c.x:paperX,y:c?c.y:paperY,moved:false};
    el.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if(!drag||event.pointerId!==drag.id)return;
    const dx=event.clientX-drag.px,dy=event.clientY-drag.py;
    if(!drag.moved && Math.hypot(dx,dy)<4)return;
    drag.moved=true; drag.el.classList.add("dragging");
    if(drag.index===null) positionPaper(drag.x+dx,drag.y+dy);
    else {
      const c=coins[drag.index];
      c.edge=null;c.x=clamp(drag.x+dx,size/2,width-size/2);c.y=clamp(drag.y+dy,size/2,height-size/2);
    }
    render();
  }
  function end(event) {
    if(!drag||event.pointerId!==drag.id)return;
    if(drag.moved&&drag.index!==null&&event.type==="pointerup"){
      const c=coins[drag.index],near=nearest(c);
      if(near.distance<size*.6) {c.edge=near.edge;c.offset=near.offset;}
    }
    drag.el.classList.remove("dragging");drag=null;render();controls();
  }
  for(let i=0;i<faces.length;i++){
    const el=document.createElement("button");
    el.type="button";el.className="coin"+(i===6?" lime":"");el.style.zIndex=String(++z);
    el.innerHTML='<span class="hardware"><span class="wire"></span><span class="disc"><canvas width="25" height="25" aria-hidden="true"></canvas></span></span>';
    const canvas=el.querySelector("canvas");
    coins.push({el,canvas,face:faces[i],angle:angles[i],pitch:pitches[i],lime:i===6,edge:i===0?"top":null,offset:.26});
    drawFace(canvas,faces[i]);desk.append(el);
    el.addEventListener("pointerdown",e=>start(e,i));
    el.addEventListener("click",()=>choose(i));
  }
  paper.addEventListener("pointerdown",e=>start(e,null));
  paper.addEventListener("keydown",e=>{
    const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!v)return;e.preventDefault();positionPaper(paperX+v[0]*12,paperY+v[1]*12);render();
  });
  desk.addEventListener("pointermove",move);
  desk.addEventListener("pointerup",end);desk.addEventListener("pointercancel",end);desk.addEventListener("lostpointercapture",end);
  select.addEventListener("change",()=>{const c=coins[selected];c.face=select.value;drawFace(c.canvas,c.face);controls();});
  clip.addEventListener("click",toggleClip);
  layout();controls();new ResizeObserver(layout).observe(desk);
})();
