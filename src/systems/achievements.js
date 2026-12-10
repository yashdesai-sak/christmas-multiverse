import { gameState } from '../core/gameState.js';
import { audio } from './audio.js';

export const ACHIEVEMENTS = [
  {
    id: 'first_snowflake',
    title: 'First Snowflake',
    icon: '❄️',
    desc: 'Begin your Christmas Multiverse adventure.'
  },
  {
    id: 'gift_collector',
    title: 'Gift Collector',
    icon: '🎁',
    desc: 'Reach Bronze or higher (120+ pts) in Catch the Christmas Gifts.'
  },
  {
    id: 'santas_favourite',
    title: "Santa's Favourite",
    icon: '🎅',
    desc: 'Demonstrate high Kindness (8+) across the workshop and story.'
  },
  {
    id: 'chaos_creator',
    title: 'Chaos Creator',
    icon: '🔥',
    desc: 'Embrace festive mayhem (Chaos 7+).'
  },
  {
    id: 'memory_master',
    title: 'Memory Master',
    icon: '🧠',
    desc: 'Complete Frozen Memories with 2 or fewer mistakes.'
  },
  {
    id: 'secret_finder',
    title: 'Secret Finder',
    icon: '🔍',
    desc: 'Discover at least 2 hidden secrets across the multiverse.'
  },
  {
    id: 'kitty_best_friend',
    title: "Kitty's Best Friend",
    icon: '🎀',
    desc: 'Show Kitty plenty of affection and Love (8+ clicks or Love 8+).'
  },
  {
    id: 'christmas_legend',
    title: 'Christmas Legend',
    icon: '🌟',
    desc: 'Complete the entire adventure and unlock an ending.'
  },
  // Extra bonus achievements
  {
    id: 'golden_reflexes',
    title: 'Golden Reflexes',
    icon: '🥇',
    desc: 'Earn Gold Rank (300+ pts) in Catch the Christmas Gifts.'
  },
  {
    id: 'multiverse_traveler',
    title: 'Multiverse Traveler',
    icon: '🌌',
    desc: 'Unlock 3 or more different endings.'
  }
];

let toastHandler = null;

export function registerAchievementToast(handler) {
  toastHandler = handler;
}

export function awardAchievement(achId) {
  const ach = ACHIEVEMENTS.find((a) => a.id === achId);
  if (!ach) return false;
  const newlyUnlocked = gameState.unlockAchievement(achId);
  if (newlyUnlocked) {
    audio.playSfx('achievement');
    if (toastHandler) {
      toastHandler({
        icon: ach.icon,
        title: `Achievement Unlocked: ${ach.title}`,
        subtitle: ach.desc,
        variant: 'achievement'
      });
    }
  }
  return newlyUnlocked;
}

export function evaluateStatAchievements() {
  const s = gameState.get();
  if (s.stats.kindness >= 8) awardAchievement('santas_favourite');
  if (s.stats.chaos >= 7) awardAchievement('chaos_creator');
  if (s.secretsFound.length >= 2 || s.stats.secrets >= 2) awardAchievement('secret_finder');
  if (s.kittyStats.clicks >= 8 || s.stats.love >= 8) awardAchievement('kitty_best_friend');
  if (s.unlockedEndings.length >= 3) awardAchievement('multiverse_traveler');
}
