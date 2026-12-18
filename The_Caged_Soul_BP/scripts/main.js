import { world, system } from "@minecraft/server";

const INTRO_TAG = "tcs_ch1_intro_done";
const MIRA_TAG = "tcs_mira_story_npc";
const STORY_RADIUS = 18;

function safeCommand(entity, command) {
  try { entity.runCommand(command); } catch (e) { console.warn("[TCS] command: " + e); }
}
function tell(player, text) { try { player.sendMessage("§5[The Caged Soul] §r" + text); } catch {} }
function title(player, main, sub = "") {
  safeCommand(player, "title @s times 10 50 15");
  safeCommand(player, "title @s title " + JSON.stringify(main));
  if (sub) safeCommand(player, "title @s subtitle " + JSON.stringify(sub));
}
function sound(player, id, volume = 0.8, pitch = 1) {
  safeCommand(player, "playsound " + id + " @s ~ ~ ~ " + volume + " " + pitch);
}
function setBlock(dim, x, y, z, type) {
  try { dim.getBlock({x: Math.floor(x), y: Math.floor(y), z: Math.floor(z)})?.setType(type); } catch {}
}
function buildStarterHamlet(player) {
  const dim = player.dimension;
  const p = player.location;
  const ox = Math.floor(p.x) + 10, oz = Math.floor(p.z) + 8, y = Math.floor(p.y) - 1;
  // A small, guaranteed starter set-piece village around the player's arrival point.
  for (let x=-8; x<=8; x++) for (let z=-6; z<=6; z++) {
    if (Math.abs(x) < 2 || Math.abs(z) < 2) setBlock(dim,ox+x,y,oz+z,"minecraft:stone_bricks");
  }
  // Caged-soul shrine.
  for (let x=-2; x<=2; x++) for (let z=-2; z<=2; z++) setBlock(dim,ox+x,y+1,oz+z,"minecraft:polished_deepslate");
  for (let h=0; h<5; h++) for (const [x,z] of [[-2,-2],[2,-2],[-2,2],[2,2]]) setBlock(dim,ox+x,y+2+h,oz+z,"minecraft:iron_bars");
  setBlock(dim,ox,y+2,oz,"minecraft:crying_obsidian");
  setBlock(dim,ox,y+3,oz,"minecraft:purple_stained_glass");
  // Two small cottages.
  for (const [hx,hz] of [[-6,-4],[6,4]]) {
    for(let yy=1;yy<=3;yy++) for(let xx=-2;xx<=2;xx++) for(let zz=-2;zz<=2;zz++) {
      if(xx===-2||xx===2||zz===-2||zz===2) setBlock(dim,ox+hx+xx,y+yy,oz+hz+zz,"minecraft:oak_planks");
    }
    for(let xx=-2;xx<=2;xx++) for(let zz=-2;zz<=2;zz++) setBlock(dim,ox+hx+xx,y+4,oz+hz+zz,"minecraft:spruce_planks");
    setBlock(dim,ox+hx,y+2,oz+hz-2,"minecraft:air");
    setBlock(dim,ox+hx,y+2,oz+hz+2,"minecraft:glass_pane");
    setBlock(dim,ox+hx,y+1,oz+hz-2,"minecraft:air");
  }
  // Lanterns and a little grave marker hinting at the story.
  for (const [x,z] of [[-4,0],[4,0],[0,-4],[0,4]]) setBlock(dim,ox+x,y+3,oz+z,"minecraft:lantern");
  setBlock(dim,ox+1,y+1,oz+1,"minecraft:polished_blackstone");
  setBlock(dim,ox+1,y+2,oz+1,"minecraft:purple_candle");
  return {x:ox,y:y+1,z:oz};
}
function findOrSpawnMira(player, center) {
  const dim=player.dimension;
  const nearby=dim.getEntities({type:"tcs:mira",location:center,maxDistance:STORY_RADIUS});
  if(nearby.length) return nearby[0];
  try {
    const mira=dim.spawnEntity("tcs:mira",{x:center.x+2,y:center.y,z:center.z+1});
    mira.addTag(MIRA_TAG);
    mira.nameTag="§dMira";
    return mira;
  } catch(e) { tell(player,"Mira couldn't appear. Check whether both packs are enabled. ("+e+")"); return undefined; }
}
function startOpening(player) {
  if(player.hasTag(INTRO_TAG)) return;
  player.addTag(INTRO_TAG);
  const center=buildStarterHamlet(player);
  findOrSpawnMira(player,center);
  title(player,"THE CAGED SOUL","Chapter I — The Village That Remembers");
  sound(player,"ambient.cave",0.8,0.7);
  system.runTimeout(()=>title(player,"A village with no footsteps","Yet someone has been waiting."),80);
  system.runTimeout(()=>{ title(player,"You finally came back.","A voice from the sealed shrine."); sound(player,"mob.warden.heartbeat",0.6,0.7); },170);
  system.runTimeout(()=>{ title(player,"Find Mira.","She knows the way to the temple."); tell(player,"A strange village has appeared nearby. Follow the stone path and speak to Mira."); },260);
}
world.afterEvents.playerSpawn.subscribe(ev=>{
  if(!ev.initialSpawn) return;
  const player=ev.player;
  system.runTimeout(()=>{ try { startOpening(player); } catch(e) { console.warn("[TCS] intro error: "+e); } },40);
});

world.afterEvents.playerInteractWithEntity.subscribe(ev=>{
  const player=ev.player, entity=ev.target;
  if(entity.typeId!=="tcs:mira") return;
  tell(player,"§dMira: §fYou heard it too, didn't you? The voice beneath the village.");
  system.runTimeout(()=>tell(player,"§dMira: §fThe temple is sealed. I saw a light move behind the bars... but it had no shadow."),35);
  system.runTimeout(()=>tell(player,"§dMira: §fPlease, help me find what was taken from me."),75);
  sound(player,"random.orb",0.8,0.8);
  try { player.addTag("tcs_mira_met"); } catch {}
});

world.afterEvents.scriptEventReceive.subscribe(ev=>{
  if(ev.id==="tcs:status" && ev.sourceEntity?.typeId==="minecraft:player") {
    const p=ev.sourceEntity;
    tell(p,"Chapter I alpha systems loaded. Use /summon tcs:mira to test Mira.");
  }
});
console.warn("[The Caged Soul] Chapter I alpha story systems loaded.");
