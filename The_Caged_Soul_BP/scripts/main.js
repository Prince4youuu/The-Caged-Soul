import { world, system } from "@minecraft/server";

const INTRO_FLAG = "tcs_intro_seen";

world.afterEvents.playerSpawn.subscribe((event) => {
  if (!event.initialSpawn) return;
  const player = event.player;

  system.runTimeout(() => {
    try {
      if (player.getDynamicProperty(INTRO_FLAG) === true) return;
      player.setDynamicProperty(INTRO_FLAG, true);
      player.sendMessage("§8[The Caged Soul] §7The village is quiet. Too quiet.");
      player.sendMessage("§fA voice whispers: §o\"You finally came back.\"");
      player.sendMessage("§7Find the village. Someone is waiting for you.");
    } catch (error) {
      console.warn(`[The Caged Soul] Intro error: ${error}`);
    }
  }, 40);
});

world.afterEvents.scriptEventReceive.subscribe((event) => {
  if (event.id !== "tcs:status") return;
  const source = event.sourceEntity;
  if (source?.typeId === "minecraft:player") {
    source.sendMessage("§5The Caged Soul §7| Story framework loaded.");
    source.sendMessage("§7Milestone 0.1.0 — opening message system online.");
  }
});

console.warn("[The Caged Soul] Story framework loaded.");
