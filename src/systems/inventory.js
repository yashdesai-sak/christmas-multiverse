import { gameState } from '../core/gameState.js';
import { audio } from './audio.js';

export const ITEMS = {
  // Naughty or Nice collectibles
  halo_cookie: {
    id: 'halo_cookie',
    name: 'Angel Gingerbread Badge',
    icon: '😇',
    desc: 'Awarded for suspiciously wholesome workshop behavior.'
  },
  chaos_bell: {
    id: 'chaos_bell',
    name: 'Jingle Bell of Pure Chaos',
    icon: '🔔',
    desc: 'Rings wildly whenever trouble is nearby. Kitty loves it.'
  },
  cocoa_mug: {
    id: 'cocoa_mug',
    name: 'Infinite Peppermint Cocoa',
    icon: '☕',
    desc: 'Never runs dry. Keeps elf morale high.'
  },
  secret_blueprint: {
    id: 'secret_blueprint',
    name: 'Workshop Blueprint #25',
    icon: '📜',
    desc: 'A hidden diagram from Santa’s secret room.'
  },

  // Arcade collectibles
  golden_ornament: {
    id: 'golden_ornament',
    name: 'Golden Gift Ornament',
    icon: '🎁',
    desc: 'Earned by showing heroic reflexes in the snowy village.'
  },
  royal_ribbon: {
    id: 'royal_ribbon',
    name: 'Kitty’s Spare Red Bow',
    icon: '🎀',
    desc: 'A lucky ribbon gifted for top gift-catching scores.'
  },

  // Frozen Memories collectibles
  ice_crystal: {
    id: 'ice_crystal',
    name: 'Heart of Frost Crystal',
    icon: '💎',
    desc: 'A glowing prism from the enchanted frozen forest.'
  },
  love_locket: {
    id: 'love_locket',
    name: 'Hidden Memory Locket',
    icon: '💝',
    desc: 'Found inside the secret 17th card. Glows softly near you.'
  },

  // Secret clickable objects around the 3D scenes
  star_dust: {
    id: 'star_dust',
    name: 'Bottled Stardust',
    icon: '✨',
    desc: 'Discovered by clicking a secret shimmering star in the world.'
  },
  candy_key: {
    id: 'candy_key',
    name: 'Peppermint Skeleton Key',
    icon: '🍬',
    desc: 'A mysterious candy cane key tucked behind the snow.'
  }
};

export function giveCollectible(itemId, notifyToast) {
  const item = ITEMS[itemId];
  if (!item) return false;
  const added = gameState.addItem(itemId);
  if (added) {
    audio.playSfx('sparkle');
    if (typeof notifyToast === 'function') {
      notifyToast({
        icon: item.icon,
        title: `Collected: ${item.name}`,
        subtitle: item.desc,
        variant: 'item'
      });
    }
  }
  return added;
}
