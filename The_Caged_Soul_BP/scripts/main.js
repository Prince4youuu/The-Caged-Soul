import { world, system } from "@minecraft/server";

const TAG_INTRO = "tcs_intro_seen";
const TAG_MIRA_MET = "tcs_mira_met";
const TAG_TASK = "tcs_task_started";
const STORY = { center: undefined };

function msg(p, s) { try { p.sendMessage("§5§lTHE CAGED SOUL §r§8» §f" + s); } catch {} }
function cmd(p, s) { try { p.runCommand(s); } catch (e) { console.warn("[TCS command]", s, e); } }
function title(p, a, b = "") {
  cmd(p, "title @s times 10 55 15");
  cmd(p, "title @s title " + a);
  if (b) cmd(p, "title @s subtitle " + b);
}
function sound(p, id, volume = 0.8, pitch = 1) {
  cmd(p, "playsound " + id + " @s ~ ~ ~ " + volume + " " + pitch);
}
function particle(dim, id, pos) {
  try { dim.spawnParticle(id, pos); } catch {}
}
function block(dim, x, y, z, id) {
  try { dim.getBlock({ x: Math.floor(x), y: Math.floor(y), z: Math.floor(z) })?.setType(id); } catch {}
}
function fill(dim, x1, y1, z1, x2, y2, z2, id) {
  for (let x=x1; x<=x2; x++) for (let y=y1; y<=y2; y++) for (let z=z1; z<=z2; z++) block(dim,x,y,z,id);
}
function buildVillage(p) {
  const dim=p.dimension, l=p.location;
  const x=Math.floor(l.x)+12, y=Math.floor(l.y)-1, z=Math.floor(l.z)+8;
  // central crossroad and plaza
  fill(dim,x-9,y,z-2,x+9,y,z+2,"minecraft:stone_bricks");
  fill(dim,x-2,y,z-9,x+2,y,z+9,"minecraft:stone_bricks");
  fill(dim,x-5,y,z-5,x+5,y,z+5,"minecraft:polished_deepslate");
  // four cottages, each with floor, walls, roof, door and windows
  const homes=[[-7,-7],[7,-7],[-7,7],[7,7]];
  for (const [hx,hz] of homes) {
    fill(dim,x+hx-2,y+1,z+hz-2,x+hx+2,y+1,z+hz+2,"minecraft:spruce_planks");
    for(let yy=2;yy<=4;yy++){
      for(let xx=-2;xx<=2;xx++) for(let zz=-2;zz<=2;zz++)
        if(Math.abs(xx)===2||Math.abs(zz)===2) block(dim,x+hx+xx,y+yy,z+hz+zz,"minecraft:oak_planks");
    }
    fill(dim,x+hx-3,y+5,z+hz-3,x+hx+3,y+5,z+hz+3,"minecraft:spruce_stairs");
    block(dim,x+hx,y+2,z+hz-2,"minecraft:air");
    block(dim,x+hx,y+3,z+hz-2,"minecraft:air");
    block(dim,x+hx-2,y+3,z+hz,"minecraft:glass_pane");
    block(dim,x+hx+2,y+3,z+hz,"minecraft:glass_pane");
    block(dim,x+hx,y+2,z+hz+2,"minecraft:lantern");
  }
  // sealed shrine at the far end of the path
  const sx=x, sz=z-15;
  fill(dim,sx-4,y,sz-4,sx+4,y,sz+4,"minecraft:polished_deepslate");
  for(let yy=1;yy<=6;yy++) for(const [dx,dz] of [[-3,-3],[3,-3],[-3,3],[3,3]])
    block(dim,sx+dx,y+yy,sz+dz,"minecraft:deepslate_bricks");
  for(let dx=-2;dx<=2;dx++) for(let yy=2;yy<=5;yy++) block(dim,sx+dx,y+yy,sz-3,"minecraft:iron_bars");
  block(dim,sx,y+2,sz-2,"minecraft:crying_obsidian");
  block(dim,sx,y+3,sz-2,"minecraft:purple_stained_glass");
  block(dim,sx,y+7,sz,"minecraft:sea_lantern");
  for(const [dx,dz] of [[-5,0],[5,0],[0,-5],[0,5]]) {
    block(dim,sx+dx,y+1,sz+dz,"minecraft:chiseled_deepslate");
    block(dim,sx+dx,y+2,sz+dz,"minecraft:soul_lantern");
  }
  // little market stalls and garden
  fill(dim,x-2,y+1,z+5,x+2,y+1,z+7,"minecraft:oak_planks");
  block(dim,x-2,y+2,z+6,"minecraft:oak_fence");
  block(dim,x+2,y+2,z+6,"minecraft:oak_fence");
  block(dim,x-3,y+1,z+10,"minecraft:composter");
  block(dim,x+3,y+1,z+10,"minecraft:hay_block");
  return {x,y:y+1,z,sx,sz};
}
function spawnSafe(dim,id,loc) {
  try { return dim.spawnEntity(id,loc); } catch(e) { console.warn("[TCS spawn]",id,e); return undefined; }
}
function name(entity, text) { if(entity) { try { entity.nameTag=text; } catch {} } }
function placeCharacters(p,c) {
  const dim=p.dimension;
  let mira=dim.getEntities({type:"tcs:mira",location:{x:c.x,y:c.y,z:c.z},maxDistance:48})[0];
  if(!mira) mira=spawnSafe(dim,"tcs:mira",{x:c.x+1,y:c.y,z:c.z+2});
  name(mira,"§dMira");
  // Supporting villagers are deliberately ordinary villagers for broad Bedrock compatibility.
  const friend1=spawnSafe(dim,"minecraft:villager",{x:c.x-5,y:c.y,z:c.z+3});
  const friend2=spawnSafe(dim,"minecraft:villager",{x:c.x+5,y:c.y,z:c.z+3});
  name(friend1,"§bEren"); name(friend2,"§aNila");
  if(friend1) try { friend1.addTag("tcs_illusion_friend"); } catch {}
  if(friend2) try { friend2.addTag("tcs_illusion_friend"); } catch {}
  return mira;
}
function cutscene(p,c) {
  title(p,"THE CAGED SOUL","Chapter I • The Village That Remembers");
  sound(p,"ambient.cave",0.9,0.65);
  // short cinematic camera sweep; fallback is still the title-card sequence if camera commands are unavailable
  cmd(p,"camera @s set minecraft:free ease 2 linear pos "+(c.x+7)+" "+(c.y+5)+" "+(c.z+12)+" rot 18 35");
  system.runTimeout(()=>{ title(p,"A village without footsteps","Every window is watching you."); sound(p,"mob.warden.heartbeat",0.7,0.7); },50);
  system.runTimeout(()=>{ title(p,"Something is sealed below","And someone has been waiting."); particle(p.dimension,"minecraft:basic_flame_particle",{x:c.sx,y:c.y+4,z:c.sz}); },115);
  system.runTimeout(()=>{ cmd(p,"camera @s set minecraft:free ease 2 linear pos "+(c.x+2)+" "+(c.y+3)+" "+(c.z+5)+" rot 12 0"); title(p,"MIRA","Please... don't leave me here."); sound(p,"random.ambient.cave",0.8,0.8); },180);
  system.runTimeout(()=>{ cmd(p,"camera @s clear"); title(p,"FIND MIRA","Speak to her near the village square."); msg(p,"Follow the stone path. Find Mira and interact with her."); },250);
}
function start(p) {
  if(p.hasTag(TAG_INTRO)) return;
  p.addTag(TAG_INTRO);
  const c=buildVillage(p); STORY.center=c;
  placeCharacters(p,c);
  cutscene(p,c);
}
world.afterEvents.playerSpawn.subscribe(ev=>{
  if(!ev.initialSpawn) return;
  system.runTimeout(()=>{ try { start(ev.player); } catch(e) { console.warn("[TCS intro]",e); msg(ev.player,"The story could not start. Check that both packs are enabled."); } },50);
});
world.afterEvents.playerInteractWithEntity.subscribe(ev=>{
  const p=ev.player, e=ev.target;
  if(e.typeId==="tcs:mira") {
    if(!p.hasTag(TAG_MIRA_MET)) {
      p.addTag(TAG_MIRA_MET);
      title(p,"MIRA","You can hear it too, can't you?");
      msg(p,"§dMira: §fI woke beside the old shrine. Something took a part of me.");
      system.runTimeout(()=>msg(p,"§dMira: §fThe temple door is sealed by three forgotten signs. Find the first sign in the shrine garden."),45);
      system.runTimeout(()=>msg(p,"§dMira: §fPlease... don't trust the people who have no shadows."),90);
      sound(p,"random.orb",0.9,0.8);
    } else {
      msg(p,"§dMira: §fThe first sign is hidden among the old shrine stones. Look for the glowing purple glass.");
    }
    return;
  }
  if(e.typeId==="minecraft:villager" && e.hasTag("tcs_illusion_friend")) {
    msg(p,"§bVillager: §fWe have always lived here. Haven't we?");
    system.runTimeout(()=>msg(p,"§8For a moment, their eyes flicker violet..."),30);
  }
});
world.afterEvents.playerBreakBlock.subscribe(ev=>{
  const p=ev.player, b=ev.block;
  if(!p.hasTag(TAG_MIRA_MET) || p.hasTag(TAG_TASK)) return;
  // The first mythical token is a dropped amethyst shard near the shrine's purple glass.
  const c=STORY.center;
  if(!c) return;
  const dx=b.location.x-c.sx, dz=b.location.z-c.sz;
  if(Math.abs(dx)<=3 && Math.abs(dz)<=3 && b.typeId==="minecraft:purple_stained_glass") {
    p.addTag(TAG_TASK);
    msg(p,"§dThe first seal cracks. §fA fragment of memory has been released.");
    title(p,"MEMORY FRAGMENT","The first seal is broken.");
    sound(p,"random.levelup",1,0.7);
    try { p.dimension.spawnItem(new (/** @type {any} */ (globalThis)).ItemStack("minecraft:amethyst_shard",1),{x:b.location.x,y:b.location.y,z:b.location.z}); } catch {}
  }
});
world.afterEvents.scriptEventReceive.subscribe(ev=>{
  if(ev.id==="tcs:status" && ev.sourceEntity?.typeId==="minecraft:player") {
    msg(ev.sourceEntity,"Chapter I story director loaded. Intro, hamlet, Mira dialogue and first seal are active.");
  }
});
console.warn("[The Caged Soul] Chapter I story director loaded.");
