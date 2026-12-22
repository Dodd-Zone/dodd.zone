const galleryChapters = [
  {
    id: "context",
    nodes: [
      {"id": "agents", "title": "Coding agents", "detail": "Claude Code · Codex · Antigravity", "icon": "terminal", "state": ""},
      {"id": "lookup", "title": "Project lookup", "detail": "MCP · key, task or path", "icon": "search", "state": ""},
      {"id": "workspace", "title": "Dōdd workspace", "detail": "Authorized sources", "icon": "mark", "state": "key"},
      {"id": "repo", "title": "Repository", "detail": "Machine-local binding", "icon": "branch", "state": ""},
      {"id": "rules", "title": "Project guide", "detail": "Rules, notes and profiles", "icon": "file", "state": ""},
      {"id": "task", "title": "Linked work", "detail": "Tasks and session notes", "icon": "list", "state": ""}
    ],
    edges: [["agents", "lookup"], ["lookup", "workspace"], ["workspace", "repo"], ["workspace", "rules"], ["workspace", "task"]],
    wide: [["agents", "lookup", "workspace", "repo"], [null, null, null, "rules"], [null, null, null, "task"]],
    phone: [["agents", "lookup"], ["workspace", null], ["repo", "rules"], ["task", null]]
  },
  {
    id: "plan",
    nodes: [
      {"id": "capture", "title": "Quick capture", "detail": "A note or request", "icon": "mail", "state": ""},
      {"id": "triage", "title": "Triage inbox", "detail": "Decide what needs action", "icon": "branch", "state": ""},
      {"id": "task", "title": "Linked task", "detail": "Owner, evidence and next step", "icon": "check", "state": "key"},
      {"id": "mission", "title": "Mission", "detail": "Scope and intended outcome", "icon": "flag", "state": ""},
      {"id": "roadmap", "title": "Roadmap", "detail": "Steps and blockers", "icon": "route", "state": ""}
    ],
    edges: [["capture", "triage"], ["triage", "task"], ["mission", "roadmap"], ["roadmap", "task"]],
    wide: [["capture", "triage", "task"], ["mission", "roadmap", null]],
    phone: [["capture", "triage"], ["mission", "roadmap"], ["task", null]]
  },
  {
    id: "parallel",
    nodes: [
      {"id": "plan", "title": "Release task", "detail": "Scope and acceptance checks", "icon": "flag", "state": ""},
      {"id": "build", "title": "Migration worktree", "detail": "Rehearsal notes", "icon": "branch", "state": ""},
      {"id": "tests", "title": "Test worktree", "detail": "Suite results", "icon": "terminal", "state": ""},
      {"id": "review", "title": "Review together", "detail": "Read the diff and checks", "icon": "check", "state": "key"},
      {"id": "pr", "title": "GitHub Inbound", "detail": "Review requests and PRs", "icon": "mail", "state": ""},
      {"id": "decision", "title": "Owner question", "detail": "Confirm next action", "icon": "ask", "state": "decision"}
    ],
    edges: [["plan", "build"], ["plan", "tests"], ["build", "review"], ["tests", "review"], ["pr", "review"], ["review", "decision"]],
    wide: [["plan", "build", null, "review"], [null, "tests", "pr", "decision"]],
    phone: [["plan", null], ["build", "tests"], ["pr", "review"], ["decision", null]]
  },
  {
    id: "handoff",
    nodes: [
      {"id": "first", "title": "First session", "detail": "Runs task and checks", "icon": "terminal", "state": ""},
      {"id": "result", "title": "Verified result", "detail": "Checks and evidence links", "icon": "check", "state": ""},
      {"id": "save", "title": "Summary or handoff", "detail": "Changes, proof and next action", "icon": "file", "state": "key"},
      {"id": "next", "title": "Next session", "detail": "Read linked records", "icon": "terminal", "state": ""},
      {"id": "verify", "title": "Verify again", "detail": "Check current branch and CI", "icon": "search", "state": ""}
    ],
    edges: [["first", "result"], ["result", "save"], ["save", "next"], ["next", "verify"]],
    wide: [["first", "result", "save", null], [null, null, "next", "verify"]],
    phone: [["first", "result"], ["save", null], ["next", "verify"]]
  },
  {
    id: "review",
    nodes: [
      {"id": "source", "title": "Session or review", "detail": "Record a repeated problem", "icon": "file", "state": ""},
      {"id": "lesson", "title": "Lesson candidate", "detail": "Review wording and triggers", "icon": "layers", "state": ""},
      {"id": "edit", "title": "Knowledge proposal", "detail": "Review reason and exact diff", "icon": "file", "state": ""},
      {"id": "owner", "title": "Owner decision", "detail": "Accept, apply or defer", "icon": "ask", "state": "decision"},
      {"id": "hook", "title": "Matching hook", "detail": "Supply an approved lesson", "icon": "route", "state": "key"},
      {"id": "apply", "title": "Apply revision", "detail": "Write the reviewed change", "icon": "check", "state": ""},
      {"id": "follow", "title": "Follow-up idea", "detail": "Triage as follow-up work", "icon": "list", "state": ""}
    ],
    edges: [["source", "lesson"], ["source", "edit"], ["source", "follow"], ["lesson", "owner"], ["edit", "owner"], ["owner", "hook"], ["owner", "apply"]],
    wide: [["source", "lesson", "owner", "hook"], [null, "edit", null, "apply"], [null, "follow", null, null]],
    phone: [["source", null], ["lesson", "edit"], ["owner", "follow"], ["hook", "apply"]]
  },
  {
    id: "read",
    nodes: [
      {"id": "files", "title": "Workspace records", "detail": "Tasks, documents and logs", "icon": "folder", "state": "key"},
      {"id": "today", "title": "Today", "detail": "Agenda and owner decisions", "icon": "ask", "state": "decision"},
      {"id": "library", "title": "Library", "detail": "Search and read records", "icon": "search", "state": ""},
      {"id": "activity", "title": "Activity and Sessions", "detail": "Find work and outcomes", "icon": "clock", "state": ""},
      {"id": "report", "title": "Project report", "detail": "View Kit components", "icon": "panel", "state": ""}
    ],
    edges: [["files", "today"], ["files", "library"], ["files", "activity"], ["files", "report"]],
    wide: [["today", "files", "library"], ["activity", null, "report"]],
    phone: [["files", null], ["today", "library"], ["activity", "report"]]
  },
  {
    id: "extend",
    nodes: [
      {"id": "host", "title": "Workspace pack host", "detail": "Compatible extensions", "icon": "mark", "state": "key"},
      {"id": "gh", "title": "GitHub", "detail": "Review requests and PRs", "icon": "branch", "state": ""},
      {"id": "wt", "title": "Worktrees", "detail": "Separate checkouts", "icon": "route", "state": ""},
      {"id": "agents", "title": "Agent integration", "detail": "Set up supported harnesses", "icon": "terminal", "state": ""},
      {"id": "auto", "title": "Workspace Automation", "detail": "Scheduled content commits", "icon": "clock", "state": ""},
      {"id": "widget", "title": "Windows widget", "detail": "Local health at a glance", "icon": "panel", "state": ""}
    ],
    edges: [["host", "gh"], ["host", "wt"], ["host", "agents"], ["host", "auto"], ["host", "widget"]],
    wide: [["gh", "host", "wt"], ["agents", "auto", "widget"]],
    phone: [["host", null], ["gh", "wt"], ["agents", "auto"], ["widget", null]]
  },
  {
    id: "operate",
    nodes: [
      {"id": "job", "title": "Enabled job", "detail": "Configured schedule", "icon": "clock", "state": ""},
      {"id": "scheduler", "title": "Scheduler", "detail": "Dashboard or standalone run", "icon": "layers", "state": ""},
      {"id": "log", "title": "Run history", "detail": "Result and diagnostics", "icon": "file", "state": ""},
      {"id": "release", "title": "Core release", "detail": "Platform artifact and checksum", "icon": "layers", "state": ""},
      {"id": "verify", "title": "Verify release", "detail": "Manifest and artifact checks", "icon": "check", "state": "key"},
      {"id": "versions", "title": "Installed versions", "detail": "Update or roll back", "icon": "route", "state": ""}
    ],
    edges: [["job", "scheduler"], ["scheduler", "log"], ["release", "verify"], ["verify", "versions"]],
    wide: [["job", "scheduler", "log"], ["release", "verify", "versions"]],
    phone: [["job", "scheduler"], ["log", null], ["release", "verify"], ["versions", null]]
  }
];

const ns = "http://www.w3.org/2000/svg";
const icons = {
  // The primary logo on its 96 grid, in its own colours: a platinum ring with a green bar.
  mark: '<g transform="translate(-2.4 -2.1) scale(.3)" stroke-linecap="square"><circle cx="48" cy="54" r="25" stroke="#DFEAE8" stroke-width="10"/><path d="M35.5 14H60.5" stroke="#42DDA0" stroke-width="8"/></g>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 8 3 3-3 3m6 0h4"/>',
  search: '<circle cx="10" cy="10" r="5"/><path d="m14 14 5 5"/>',
  branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10m0-3c0-4 12-1 12-5"/>',
  file: '<path d="M6 3h8l4 4v14H6Zm8 0v5h4M9 12h6m-6 4h6"/>',
  list: '<path d="M9 6h11m-11 6h11m-11 6h11M4 6h1m-1 6h1m-1 6h1"/>',
  folder: '<path d="M3 6h7l3 3h8v10H3Z"/>',
  mail: '<path d="M3 6h18v12H3Zm0 0 9 7 9-7"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 12 3 3 5-6"/>',
  flag: '<path d="M5 21V4m0 1h13l-2 4 2 4H5"/>',
  route: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h10a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h10"/>',
  ask: '<path d="M4 5h16v12h-9l-4 4v-4H4Z"/><path d="M10 9a2 2 0 1 1 3 2c-1 0-1 1-1 2m0 2h.01"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>'
};

function svgElement(tag, attrs = {}) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

const measure = document.createElement("canvas").getContext("2d");

function flowRanks(edges) {
  const ranks = new Map();
  for (let pass = 0; pass < edges.length; pass++) {
    for (const [from,to] of edges) {
      ranks.set(to, Math.max(ranks.get(to) || 0, (ranks.get(from) || 0) + 1));
    }
  }
  return ranks;
}

function lineWrap(text, width, font) {
  measure.font = font;
  const result = [""];
  for (const word of text.split(" ")) {
    const last = result.length - 1;
    const newLine = [result[last], word].filter(Boolean).join(" ");
    if (result[last] && measure.measureText(newLine).width > width) result.push(word);
    else result[last] = newLine;
  }
  return result;
}

function roundRoute(points) {
  let d = "M" + points[0].join(" ");
  for (let i = 1; i < points.length - 1; i++) {
    const [x,y] = points[i], [px,py] = points[i-1], [qx,qy] = points[i+1];
    const r = Math.min(8, Math.hypot(x-px,y-py)/2, Math.hypot(qx-x,qy-y)/2);
    d += " L" + [x - Math.sign(x-px)*r, y - Math.sign(y-py)*r].join(" ");
    d += " Q" + [x,y,x + Math.sign(qx-x)*r,y + Math.sign(qy-y)*r].join(" ");
  }
  return d + " L" + points.at(-1).join(" ");
}

function nodePath(from, to, boxes, size, height) {
  const across = from.centerX <= to.centerX;
  const down = from.centerY <= to.centerY;
  const hx = across ? from.right : from.left;
  const tx = across ? to.left-4 : to.right+4;
  const vy = down ? from.bottom : from.top;
  const ty = down ? to.top-4 : to.bottom+4;
  const horizontal = [hx,from.centerY], horizontalEnd = [tx,to.centerY];
  const vertical = [from.centerX,vy], verticalEnd = [to.centerX,ty];
  const candidates = [];
  if(Math.abs(from.centerX-to.centerX)>10){
    for(const x of [(hx+tx)/2,hx+(across?7:-7),tx+(across?-7:7)]){
      candidates.push([horizontal,[x,from.centerY],[x,to.centerY],horizontalEnd]);
    }
  }
  if(Math.abs(from.centerY-to.centerY)>10){
    for(const y of [(vy+ty)/2,vy+(down?8:-8),ty+(down?-8:8)]){
      candidates.push([vertical,[from.centerX,y],[to.centerX,y],verticalEnd]);
    }
  }
  for(const x of [7,size-7]){
    const left=x<from.centerX;
    candidates.push([[left?from.left:from.right,from.centerY],[x,from.centerY],[x,to.centerY],[left?to.left-4:to.right+4,to.centerY]]);
  }
  for(const y of [7,height-7]){
    const above=y<from.centerY;
    candidates.push([[from.centerX,above?from.top:from.bottom],[from.centerX,y],[to.centerX,y],[to.centerX,above?to.top-4:to.bottom+4]]);
  }
  const obstacles=[...boxes.values()].filter(box=>box!==from&&box!==to);
  function cost(points){
    let score=0;
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[nx,ny]=points[i];
      score+=Math.abs(x-nx)+Math.abs(y-ny)+8;
      for(const box of obstacles){
        if(Math.max(x,nx)>=box.left-6&&Math.min(x,nx)<=box.right+6&&Math.max(y,ny)>=box.top-6&&Math.min(y,ny)<=box.bottom+6)score+=2500;
      }
    }
    return score;
  }
  const best=candidates.reduce((a,b)=>cost(a)<=cost(b)?a:b);
  return roundRoute(best.filter((point,i)=>!i||point[0]!==best[i-1][0]||point[1]!==best[i-1][1]));
}

function nodeLayout(entry, width) {
  const small = width < 130, large = width > 190;
  const titleStep = large?19:15, detailStep = large?18:15;
  const titleLines = lineWrap(entry.title,small?width-18:width-(large?62:52),`600 ${large?17:14}px "Space Grotesk"`);
  const detailLines = lineWrap(entry.detail,width-(large?30:22),`500 ${large?13.5:12}px Inter`);
  const titleTop = small?41:large?32:26;
  const detailTop = titleTop+(titleLines.length-1)*titleStep+(large?28:20);
  const height = Math.max(large?98:91, Math.ceil(detailTop+(detailLines.length-1)*detailStep+(large?18:14)));
  return {titleLines,detailLines,titleTop,detailTop,titleStep,detailStep,height};
}

function nodeBox(entry, bounds) {
  const {left,top,width,height} = bounds;
  const small = width < 130, large = width > 190;
  const group = svgElement("g", {class:"graph-node " + entry.state + (large?" large":""), transform:"translate(" + left + " " + top + ")"});
  group.append(svgElement("rect", {width,height,rx:6,class:"node-body"}));
  const key = svgElement("rect",{x:small?9:large?14:11,y:small?7:large?13:10,width:small?18:large?28:24,height:small?18:large?28:24,rx:5,class:"node-mark"});
  group.append(key);
  const icon = svgElement("svg",{x:small?12:large?19:15,y:small?10:large?18:14,width:small?12:large?18:16,height:small?12:large?18:16,viewBox:"0 0 24 24",class:"node-icon"});
  icon.innerHTML=icons[entry.icon] || icons.file;
  group.append(icon);
  const layout = nodeLayout(entry, width);
  layout.titleLines.forEach((txt,i)=>{
    const line=svgElement("text",{x:small?9:large?52:42,y:layout.titleTop+i*layout.titleStep,class:"node-title"});
    line.textContent=txt;
    group.append(line);
  });
  layout.detailLines.forEach((txt,i)=>{
    const line=svgElement("text",{x:large?15:11,y:layout.detailTop+i*layout.detailStep,class:"node-detail"});
    line.textContent=txt;
    group.append(line);
  });
  return group;
}

function draw(host, item, size) {
  const compact=size<610, grid=compact?item.phone:item.wide;
  const cols=Math.max(...grid.map(row=>row.length));
  const pad=compact?8:14, gap=compact?24:32;
  const column=(size-pad*2)/cols;
  const bounds=new Map();
  const boxWidth = Math.min(compact ? 180 : 236,column-gap);
  const boxHeight = Math.max(91, ...item.nodes.map(node=>nodeLayout(node,boxWidth).height));
  const row = boxHeight+(compact?27:40);
  const height=grid.length*row+16;
  const svg=svgElement("svg",{viewBox:"0 0 "+size+" "+height, class:"graph-plot", "aria-hidden":"true", focusable:"false"});
  const defs=svgElement("defs");
  const markerName=item.id+"-arrow";
  const marker=svgElement("marker",{id:markerName,viewBox:"0 0 8 8",refX:6,refY:4,markerWidth:6,markerHeight:6,orient:"auto"});
  marker.append(svgElement("path",{d:"M1 1 6 4 1 7",class:"graph-arrow"}));
  defs.append(marker);
  svg.append(defs);
  grid.forEach((slots,r)=>{
    slots.forEach((id,c)=>{
      if(!id)return;
      const centerX=pad+column*(c+.5), centerY=8+row*(r+.5);
      bounds.set(id,{centerX,centerY,width:boxWidth,height:boxHeight,left:centerX-boxWidth/2,right:centerX+boxWidth/2,top:centerY-boxHeight/2,bottom:centerY+boxHeight/2});
    });
  });
  const wires=svgElement("g", {class:"graph-wires"});
  const animated=[];
  const lit=[];
  const ranks=flowRanks(item.edges);
  const period=2400+Math.max(...ranks.values())*680;
  item.edges.forEach(([start,end])=>{
    const a=bounds.get(start),b=bounds.get(end);
    const d=nodePath(a,b,bounds,size,height);
    wires.append(svgElement("path",{d,class:"graph-wire","marker-end":"url(#"+markerName+")"}));
    const signal=svgElement("path",{d,class:"graph-signal"});
    wires.append(signal);
    animated.push({signal,period,rank:ranks.get(start)||0});
  });
  svg.append(wires);
  for(const node of item.nodes){
    const box=nodeBox(node,bounds.get(node.id));
    svg.append(box);
    lit.push({body:box.firstElementChild,period,rank:ranks.get(node.id)||0});
  }
  host.replaceChildren(svg);
  return {animated,lit};
}

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const updates = [];
let still = false;
for(const host of document.querySelectorAll(".motion-figure .graph")) {
  const item = galleryChapters.find(chapter=>chapter.id===host.dataset.diagram);
  let size=0, wires=[], nodes=[], running=[], inView=false;
  function update(){
    running.forEach(animation=>animation.cancel());
    running=[];
    if(still||motion.matches||!inView||document.hidden)return;
    for(const {signal,period,rank} of wires){
      const length=signal.getTotalLength(), dash=Math.min(25,length*.35);
      signal.style.strokeDasharray=dash+" "+(length+dash*2);
      const start=rank*680/period, travel=680/period;
      running.push(signal.animate([
        {strokeDashoffset:dash,opacity:0,offset:0},
        {strokeDashoffset:dash,opacity:0,offset:start},
        {opacity:1,offset:start+travel*.12},
        {strokeDashoffset:-length,opacity:1,offset:start+travel*.81},
        {strokeDashoffset:-length-dash,opacity:0,offset:start+travel},
        {strokeDashoffset:-length-dash,opacity:0,offset:1}
      ],{duration:period,iterations:Infinity}));
    }
    // Each box lights up when the signal reaches it.
    for(const {body,period,rank} of nodes){
      const rest=getComputedStyle(body).stroke, at=Math.max(.001,rank*680/period), step=340/period;
      running.push(body.animate([
        {stroke:rest,strokeWidth:1.4,offset:0},
        {stroke:rest,strokeWidth:1.4,offset:at},
        {stroke:"#42dda0",strokeWidth:2.6,offset:at+step*.5},
        {stroke:"#42dda0",strokeWidth:2.6,offset:at+step*2},
        {stroke:rest,strokeWidth:1.4,offset:Math.min(.999,at+step*4)},
        {stroke:rest,strokeWidth:1.4,offset:1}
      ],{duration:period,iterations:Infinity}));
    }
  }
  function resize(){
    const width=host.clientWidth;
    if(!width||width===size)return;
    size=width;
    ({animated:wires,lit:nodes}=draw(host,item,width));
    update();
  }
  resize();
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(entries=>{inView=entries.at(-1).isIntersecting;update()},{threshold:.05}).observe(host);
  updates.push(update);
  motion.addEventListener("change",update);
  document.addEventListener("visibilitychange",update);
  document.fonts.ready.then(()=>{size=0;resize()});
}

const stillButton=document.querySelector(".docs-still");
stillButton.hidden=motion.matches;
stillButton.addEventListener("click",()=>{
  still=!still;
  stillButton.textContent=still?"Play motion":"Pause motion";
  updates.forEach(update=>update());
});

// The list marks the example you are reading.
const links=new Map([...document.querySelectorAll(".docs-nav li li a")].map(link=>[link.hash.slice(1),link]));
const cards=[...links.keys()].map(id=>document.getElementById(id));
function mark(){
  const line=innerHeight*.4;
  const current=cards.findLast(card=>card.getBoundingClientRect().top<line)||cards[0];
  for(const [id,link] of links){
    link.classList.toggle("here",id===current.id);
    if(id===current.id)link.setAttribute("aria-current","true");
    else link.removeAttribute("aria-current");
  }
}
addEventListener("scroll",mark,{passive:true});
addEventListener("resize",mark);
mark();
