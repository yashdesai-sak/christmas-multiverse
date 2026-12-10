import { CUSTOMIZATION } from '../config/customization.js';

export const ENDINGS = [
  {
    id: 'secret_developer',
    number: 14,
    title: 'Secret Developer Ending',
    badge: '💻✨',
    atmosphere: 'romantic-starlight',
    kittyAnim: 'surprised',
    music: 'romance',
    hint: 'Find at least 2 hidden secrets (such as the Secret Blueprint, Hidden Memory Card, or secret objects) and poke Kitty 10+ times.',
    summary: 'Kitty breaks the fourth wall completely and shows you the developer’s secret source-code confession.',
    story: (s) => [
      `Wait... STOP EVERYTHING. Kitty stares straight through your screen, past the 3D shaders and fairy lights.`,
      `"How did you find ${s.secretsFound.length} secrets AND poke me ${s.kittyStats.clicks} times?! You literally broke into the developer's hidden branch!"`,
      `The Christmas Star reboots—not with magic, but with a glowing commit message written by ${CUSTOMIZATION.myName} for ${CUSTOMIZATION.girlfriendName}.`,
      `"Okay fine, I admit it," Kitty grins. "The person who coded this entire multiverse only built it to see you smile."`
    ]
  },
  {
    id: 'impossible',
    number: 11,
    title: 'Impossible Ending',
    badge: '🌀🌌',
    atmosphere: 'aurora-prism',
    kittyAnim: 'celebrating',
    music: 'castle',
    hint: 'Achieve extreme Chaos (8+) AND extreme Kindness (8+) at the same time, while letting Kitty decide at the Star Altar.',
    summary: 'You broke the alignment matrix by being an unstoppable agent of both pure chaos and pure kindness.',
    story: () => [
      'The Christmas Star tries to weigh your heart: Pure Chaos vs. Pure Kindness. The celestial scale shatters into rainbow snow!',
      '"Wait, that is mathematically illegal!" Kitty shouts as candy canes float upside down across the castle.',
      'Somehow, every broken tree is fixed, every reindeer gets sunglasses, and the Star clones itself into twelve mini-stars.',
      'You did the impossible—and honestly, Christmas has never looked cooler.'
    ]
  },
  {
    id: 'perfect_christmas',
    number: 12,
    title: 'Perfect Christmas Ending',
    badge: '🌟👑',
    atmosphere: 'golden-palace',
    kittyAnim: 'dancing',
    music: 'romance',
    hint: 'Earn Gold in Gift Catcher (300+), complete Frozen Memories with 0 mistakes, and finish with high Kindness & Love.',
    summary: 'Flawless reflexes, flawless memory, and a heart full of warmth—an immaculate holiday victory.',
    story: (s) => [
      `Every bell in the North Pole rings in perfect harmony! With a high score of ${s.scores.giftCatcherHighScore} and zero memory mistakes, the Star ignites brighter than ever.`,
      'Santa wipes away a tear of joy, the reindeer form a glowing honor guard, and Kitty performs a victory backflip.',
      `"Look at those stats, ${CUSTOMIZATION.girlfriendName}! Honestly, I'm framing this save file," Kitty cheers.`,
      'The entire Christmas Multiverse shines in warm gold—and one special gift awaits just for you.'
    ]
  },
  {
    id: 'true_love',
    number: 1,
    title: 'True Love Ending',
    badge: '❤️🌹',
    atmosphere: 'romantic-rose',
    kittyAnim: 'clapping',
    music: 'romance',
    hint: 'Find the hidden 17th Memory Card, build high Love (8+), and choose with your heart in the final chapter.',
    summary: 'The Star reveals its true power wasn’t magic dust—it was love all along.',
    story: () => [
      'As you hold the Hidden Memory Locket close to the faded Star, warm pastel-pink light floods the Ice Castle.',
      'Kitty steps back quietly, beaming with a soft smile. "Okay, I’ll stop roasting you for five seconds. Look around."',
      'Floating snowflakes turn into glowing hearts, spelling out a path toward one very real, very personal surprise.',
      `Because in every universe, ${CUSTOMIZATION.girlfriendName}, the brightest light is love.`
    ]
  },
  {
    id: 'secret_star',
    number: 5,
    title: 'Secret Star Ending',
    badge: '🌠🔮',
    atmosphere: 'midnight-aurora',
    kittyAnim: 'pointing',
    music: 'forest',
    hint: 'Choose to search for a hidden solution at the Star Altar while carrying at least one secret collectible.',
    summary: 'You refused the obvious sacrifice and uncovered the ancient hidden backup star.',
    story: () => [
      'Instead of giving up everything, you trusted your curiosity—and your secret clues paid off!',
      'Behind the castle’s frozen throne, a concealed crystal vault slides open, revealing the Original Backup Star.',
      '"WAIT. YOU ACTUALLY FOUND THE BACKUP?!" Kitty gasps. "Santa told me that was just a rumor!"',
      'You restore the sky without losing a single gift, proving cleverness beats panic every time.'
    ]
  },
  {
    id: 'betrayal',
    number: 9,
    title: 'Betrayal Ending',
    badge: '🗡️❄️',
    atmosphere: 'shadow-crimson',
    kittyAnim: 'facepalm',
    music: 'castle',
    hint: 'Side against Santa in the castle when tempted with the Dark Crown.',
    summary: 'You claimed the Christmas Star’s power for yourself—leaving Santa stunned and Kitty dramatic.',
    story: () => [
      'When the Castle Shadow offers you the Star’s crown instead of returning it to Santa, you smile and say, "I’m the captain now."',
      'Kitty drops to her knees in sheer theatrical shock. "GIRL?! AFTER EVERYTHING WE WENT THROUGH?!"',
      'Santa sighs from the balcony while you rename the North Pole "Cozy Winter Headquarters."',
      'At least you let Kitty keep her red bow... mostly because she threatened to delete your save file.'
    ]
  },
  {
    id: 'grinch_was_right',
    number: 13,
    title: 'The Grinch Was Right Ending',
    badge: '💚📉',
    atmosphere: 'emerald-irony',
    kittyAnim: 'laughing',
    music: 'workshop',
    hint: 'Keep Chaos and Mischief high while rejecting overtime, doubting Santa, and picking cynical answers.',
    summary: 'After seeing Santa’s overtime policies and workshop chaos, you decide the Grinch actually had some solid points.',
    story: () => [
      'You stare at the exhausted elves, the exploding toy conveyor, and Santa asking for unpaid holiday overtime.',
      'Slowly, you nod. "Wait... was the Grinch just protesting terrible working conditions?"',
      'Kitty pulls out tiny reading glasses. "Honestly? Looking at the labor laws here... yeah, valid."',
      'You unionize the elves, cancel midnight shifts, and turn Christmas into a cozy pajama-only holiday.'
    ]
  },
  {
    id: 'grinch',
    number: 3,
    title: 'Grinch Ending',
    badge: '😈🎄',
    atmosphere: 'wicked-green',
    kittyAnim: 'crying',
    music: 'castle',
    hint: 'Maintain very low Kindness (3 or less) and high Mischief/Chaos through the adventure.',
    summary: 'You sabotaged the holiday spirit so thoroughly that even the snow turned slightly judgmental.',
    story: () => [
      'Every time someone needed help, you chose chaos. Every time Santa dropped gifts, you cheered.',
      'By the time you reach the Castle, the Star takes one look at your Mischief score and goes into hibernation.',
      'Kitty dramatically sobs into her elf hat. "You literally stole Christmas! Are you happy?!"',
      'Deep down though, a mysterious final gift box still waits for you—even Grinches deserve love.'
    ]
  },
  {
    id: 'chaos_queen',
    number: 4,
    title: 'Chaos Queen Ending',
    badge: '🔥👑',
    atmosphere: 'electric-crimson',
    kittyAnim: 'dancing',
    music: 'arcade',
    hint: 'Rack up 9+ Chaos across the workshop and castle decisions.',
    summary: 'You didn’t quietly save Christmas—you set off festive fireworks inside Santa’s castle.',
    story: () => [
      'Why walk politely when you can ride a runaway sleigh through the throne room?',
      'With Chaos overflowing, the Star explodes into confetti, glitter, and synchronized candy-cane fireworks!',
      'Kitty puts on invisible sunglasses. "Okay, I take it back. Being chaotic with you is iconic."',
      'Santa’s eyebrows are slightly singed, yet somehow the whole village is cheering your name.'
    ]
  },
  {
    id: 'kitty_favourite',
    number: 6,
    title: "Kitty's Favourite Ending",
    badge: '🎀🐱',
    atmosphere: 'pastel-pink',
    kittyAnim: 'jumping',
    music: 'romance',
    hint: 'Click Kitty often (6+ times), let Kitty decide at key moments, and keep high Love.',
    summary: 'You and Kitty became unstoppable besties—so she hijacked the ending just to celebrate you.',
    story: () => [
      'Forget Santa’s formal ceremony—Kitty grabs the microphone and declares YOU the official Queen of the North Pole!',
      '"Wait, did you think this story was about Santa? Please. It’s the Kitty & You Show now!"',
      'She sprinkles pastel pink sparkles over the entire castle and hands you a lifetime supply of peppermint cocoa.',
      'Best elf companion ever? Confirmed.'
    ]
  },
  {
    id: 'golden_present',
    number: 8,
    title: 'Golden Present Ending',
    badge: '🎁🪙',
    atmosphere: 'golden-shine',
    kittyAnim: 'celebrating',
    music: 'arcade',
    hint: 'Achieve Gold Rank (300+ pts) in Catch the Christmas Gifts and carry the Golden Ornament to the end.',
    summary: 'Your legendary gift-catching skills forged a brand-new Star out of pure golden presents.',
    story: (s) => [
      `Remember that wild ${s.scores.giftCatcherHighScore}-point arcade run? Those golden presents weren't ordinary decorations!`,
      'When you open your bag at the altar, the Golden Gift Ornament rises and fuses with the fading Star!',
      '"Wait—you literally speedran the economy of Christmas?!" Kitty laughs in disbelief.',
      'Gifts rain softly across every chimney in the world.'
    ]
  },
  {
    id: 'santas_approval',
    number: 7,
    title: "Santa's Approval Ending",
    badge: '🎅📜',
    atmosphere: 'warm-hearth',
    kittyAnim: 'clapping',
    music: 'menu',
    hint: 'Ask Santa for help, keep Kindness high (7+), and carry the Angel Gingerbread Badge or Cocoa Mug.',
    summary: 'Santa personally awards you the Golden Nice-List Certificate and honors your kindness.',
    story: () => [
      'Rather than going rogue, you humbly asked Santa for guidance—and Santa arrived riding a Comet-led sleigh!',
      'Together, you combine your kindness with old-fashioned North Pole magic to rekindle the Star.',
      'Santa places you at the very top of the Permanent Nice List, while Kitty salutes like a proud little elf.',
      'Warm fireplace light fills the sky.'
    ]
  },
  {
    id: 'the_real_gift',
    number: 15,
    title: 'The Real Gift Ending',
    badge: '💌✨',
    atmosphere: 'romantic-starlight',
    kittyAnim: 'waving',
    music: 'romance',
    hint: 'Sacrifice all your collected presents at the Star Altar out of pure selflessness.',
    summary: 'You gave up every treasure you earned—discovering the real gift was waiting beneath the surface.',
    story: () => [
      'At the Star Altar, you empty your entire inventory without hesitating. Every ornament, every treat—given away so Christmas lives.',
      'Kitty wipes a tiny tear. "Wait... you really gave up everything? Even the cookies?"',
      'As the Star beams back to life, a single radiant gift box materializes in front of you—carrying a love letter meant only for one person.',
      'You gave everything, and received something priceless.'
    ]
  },
  {
    id: 'lonely_christmas',
    number: 10,
    title: 'Lonely Christmas Ending',
    badge: '❄️🕯️',
    atmosphere: 'frosted-blue',
    kittyAnim: 'sitting',
    music: 'forest',
    hint: 'Ignore Kitty, avoid building Love or Kindness, and walk away quietly in the final chapter.',
    summary: 'You chose solitude in the quiet snow—until one warm surprise reminds you that you are never truly alone.',
    story: () => [
      'The castle grows quiet as you step away from the crowd and watch the snowflakes drift in silence.',
      'Kitty sits beside you softly without making a single joke. "Hey... even quiet Christmases deserve warmth, okay?"',
      'Far above, a single gentle star flickers back to life—just enough light to guide you to one last heartfelt surprise.',
      'Sometimes the quietest nights hold the deepest feelings.'
    ]
  },
  {
    id: 'christmas_hero',
    number: 2,
    title: 'Christmas Hero Ending',
    badge: '🦸‍♀️🎄',
    atmosphere: 'festive-classic',
    kittyAnim: 'celebrating',
    music: 'menu',
    hint: 'Save Christmas through balanced bravery, solid scores, and heroic decisions.',
    summary: 'The classic heroic triumph: you conquered every challenge, saved the Star, and rescued Christmas!',
    story: () => [
      'Through puzzles, falling snow, and tough decisions, you never gave up on the holiday spirit.',
      'The Christmas Star rises high above the village once again, painting the night sky in red, green, and gold.',
      `"THAT'S MY GIRL! I knew you could save Christmas!" Kitty cheers, waving her little elf hat.`,
      'The village erupts in celebration—and Santa left one special box just for you.'
    ]
  }
];

/**
 * Deterministic ending evaluator based on player stats, decisions, scores, collectibles, and secrets.
 */
export function evaluateEnding(state) {
  const { stats, decisions, scores, inventory, secretsFound, kittyStats } = state;

  // 14. Secret Developer Ending
  if (secretsFound.length >= 2 && kittyStats.clicks >= 10) {
    return ENDINGS.find((e) => e.id === 'secret_developer');
  }

  // 11. Impossible Ending
  if (stats.chaos >= 8 && stats.kindness >= 8 && decisions.letKittyDecide) {
    return ENDINGS.find((e) => e.id === 'impossible');
  }

  // 12. Perfect Christmas Ending
  if (
    scores.giftCatcherHighScore >= 300 &&
    scores.frozenMemoriesPerfect &&
    stats.kindness >= 6 &&
    stats.love >= 5
  ) {
    return ENDINGS.find((e) => e.id === 'perfect_christmas');
  }

  // 1. True Love Ending
  if (scores.foundHiddenMemoryCard && stats.love >= 8 && !decisions.betrayedSanta) {
    return ENDINGS.find((e) => e.id === 'true_love');
  }

  // 5. Secret Star Ending
  if (decisions.foundHiddenSolution && (secretsFound.length >= 1 || inventory.includes('secret_blueprint'))) {
    return ENDINGS.find((e) => e.id === 'secret_star');
  }

  // 9. Betrayal Ending
  if (decisions.betrayedSanta) {
    return ENDINGS.find((e) => e.id === 'betrayal');
  }

  // 13. The Grinch Was Right Ending
  if (stats.chaos >= 5 && stats.mischief >= 6 && stats.kindness <= 4) {
    return ENDINGS.find((e) => e.id === 'grinch_was_right');
  }

  // 3. Grinch Ending
  if (stats.kindness <= 3 && (stats.mischief >= 5 || stats.chaos >= 5)) {
    return ENDINGS.find((e) => e.id === 'grinch');
  }

  // 4. Chaos Queen Ending
  if (stats.chaos >= 9) {
    return ENDINGS.find((e) => e.id === 'chaos_queen');
  }

  // 6. Kitty's Favourite Ending
  if (kittyStats.clicks >= 6 && (decisions.letKittyDecide || decisions.helpedKittyFirst) && stats.love >= 5) {
    return ENDINGS.find((e) => e.id === 'kitty_favourite');
  }

  // 8. Golden Present Ending
  if (scores.giftCatcherHighScore >= 300 && inventory.includes('golden_ornament')) {
    return ENDINGS.find((e) => e.id === 'golden_present');
  }

  // 7. Santa's Approval Ending
  if (decisions.askedSanta && stats.kindness >= 7) {
    return ENDINGS.find((e) => e.id === 'santas_approval');
  }

  // 15. The Real Gift Ending
  if (decisions.sacrificedPresents) {
    return ENDINGS.find((e) => e.id === 'the_real_gift');
  }

  // 10. Lonely Christmas Ending
  if (stats.love <= 2 && stats.kindness <= 4 && kittyStats.clicks <= 1) {
    return ENDINGS.find((e) => e.id === 'lonely_christmas');
  }

  // 2. Christmas Hero Ending (default heroic completion)
  return ENDINGS.find((e) => e.id === 'christmas_hero');
}
