import { CUSTOMIZATION } from '../config/customization.js';
import { gameState } from './gameState.js';

/**
 * Story chapters & cinematic prologue helper.
 * Connects Mini-Games 1-4 into a cohesive narrative ("THE CHRISTMAS MISSION").
 */
export const CHAPTER_META = {
  menu: { label: 'Main Menu', progress: 0 },
  intro: { label: 'Prologue: The Missing Star', progress: 10 },
  game1: { label: 'Ch. 1 · Naughty or Nice', progress: 25 },
  game2: { label: 'Ch. 2 · Gift Catcher Arcade', progress: 50 },
  game3: { label: 'Ch. 3 · Frozen Memories', progress: 75 },
  game4: { label: 'Ch. 4 · Save Christmas', progress: 90 },
  ending: { label: 'Ending Sequence', progress: 100 },
  finale: { label: 'One Last Surprise', progress: 100 }
};

export function getPrologueSlides() {
  const name = CUSTOMIZATION.girlfriendName || 'Player';
  return [
    {
      title: 'THE CHRISTMAS MISSION',
      speaker: 'Narrator',
      kittyAnim: 'surprised',
      text: 'Deep in the snowy Christmas Multiverse, disaster has struck. Santa’s Magical Christmas Star—the source of all holiday warmth, cocoa, and fairy lights—has mysteriously vanished.'
    },
    {
      title: 'AN UNEXPECTED GUIDE',
      speaker: 'Kitty 🎀',
      kittyAnim: 'waving',
      text: `WAITTT! ${name}! You're finally here! I've been waiting for you forever! Look, Santa is panicking, the reindeer are unionizing, and the Star is gone.`
    },
    {
      title: 'FOUR CHALLENGES AHEAD',
      speaker: 'Kitty 🎀',
      kittyAnim: 'pointing',
      text: 'I hacked the game script and picked YOU as our hero. Complete 4 challenges across the Workshop, Village, Frozen Forest, and Ice Castle. Also—careful what you choose. Every decision changes our ending!'
    },
    {
      title: 'PSST... A SECRET',
      speaker: 'Kitty 🎀',
      kittyAnim: 'laughing',
      text: 'Oh, and you can click me anytime if you want advice, sarcasm, or moral support. Ready? Let’s save Christmas!'
    }
  ];
}

export function getChapterTransitionSummary() {
  const s = gameState.get();
  return {
    kindness: s.stats.kindness,
    chaos: s.stats.chaos,
    love: s.stats.love,
    mischief: s.stats.mischief,
    items: s.inventory.length,
    achievements: s.achievements.length
  };
}
