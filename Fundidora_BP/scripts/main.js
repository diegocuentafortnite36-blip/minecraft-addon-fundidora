import { world, system, ItemStack } from "@minecraft/server";

const IRON = "minecraft:raw_iron";
const COAL = "minecraft:coal";
const BOTTLE = "minecraft:glass_bottle";
const MOLTEN_BOTTLE = "mi_addon:botella_hierro_fundido";
const state = new Map();

world.beforeEvents.worldInitialize.subscribe((event) => {
  event.blockComponentRegistry.registerCustomComponent("mi_addon:fundidora", {
    onPlayerInteract(event) {
      const { block, player } = event;
      const key = `${block.dimension.id}:${block.location.x},${block.location.y},${block.location.z}`;
      const data = state.get(key) ?? { rawIron: 0, fuel: 0, moltenIron: 0, ticks: 0 };
      const inventory = player.getComponent("minecraft:inventory").container;
      const held = player.getComponent("minecraft:equippable").getEquipment("Mainhand");

      if (held?.typeId === IRON) {
        if (data.rawIron < 8) {
          consumeOne(inventory);
          data.rawIron++;
          player.onScreenDisplay.setActionBar(`Hierro en bruto: ${data.rawIron}/8`);
        } else {
          player.onScreenDisplay.setActionBar("La fundidora está llena de hierro");
        }
      } else if (held?.typeId === COAL) {
        if (data.fuel < 8) {
          consumeOne(inventory);
          data.fuel++;
          player.onScreenDisplay.setActionBar(`Combustible: ${data.fuel}/8`);
        } else {
          player.onScreenDisplay.setActionBar("La fundidora tiene suficiente combustible");
        }
      } else if (held?.typeId === BOTTLE) {
        if (data.moltenIron > 0) {
          consumeOne(inventory);
          data.moltenIron--;
          inventory.addItem(new ItemStack(MOLTEN_BOTTLE, 1));
          player.onScreenDisplay.setActionBar("Has recogido hierro fundido");
        } else {
          player.onScreenDisplay.setActionBar("No hay hierro fundido listo");
        }
      }
      state.set(key, data);
    }
  });
});

system.runInterval(() => {
  for (const data of state.values()) {
    if (data.rawIron > 0 && data.fuel > 0) {
      data.ticks++;
      if (data.ticks >= 100) {
        data.ticks = 0;
        data.rawIron--;
        data.fuel--;
        data.moltenIron++;
      }
    }
  }
}, 20);

function consumeOne(container) {
  const slot = container.selectedSlot;
  const stack = container.getItem(slot);
  if (!stack) return;
  if (stack.amount > 1) {
    stack.amount--;
    container.setItem(slot, stack);
  } else {
    container.setItem(slot, undefined);
  }
}
