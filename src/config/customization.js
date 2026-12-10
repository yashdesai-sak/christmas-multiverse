/**
 * ============================================================================
 * PERSONALIZATION & ROMANTIC FINALE CONFIGURATION
 * ============================================================================
 * Customized for Sak ❤️
 */

export const CUSTOMIZATION = {
  // Her name (shown in dialogues, personality report, and the love letter)
  girlfriendName: 'Sak',

  // Your name / alias (used in secret developer dialogues)
  myName: 'Your Secret Santa',

  // Short subtitle shown on the romantic gift screen
  christmasMessage: 'Every timeline in this multiverse leads right back to you.',

  // Personalized love letter
  loveLetter: [
    '💌 To my Sak,',
    '',
    'Hey pretty girl ❤️',
    '',
    "If you're reading this, it means you've made it through all the games, survived Kitty's nonsense and finally unlocked your last surprise.",
    '',
    "But honestly, the biggest gift isn't inside this box. It's you.",
    '',
    "I don't know what the future has planned for us, and I don't know where life will take us. But there's one thing I want you to know.",
    '',
    "No matter what happens, whether life makes us friends or lovers, whether things are easy or difficult, I want us to stay in each other's lives for as long as we can.",
    '',
    "I don't want us to become strangers. I don't want the little memories, silly conversations, random laughs and all those tiny moments to become things we only remember from a distance.",
    '',
    'I want us to keep choosing each other, keep understanding each other and keep making memories, in whatever way life allows us to.',
    '',
    'And Sak, please never forget how special you are to me. You deserve all the happiness, all the love and all the beautiful things this world has to offer.',
    '',
    "If I could make one Christmas wish, it wouldn't be for presents, money or anything magical.",
    '',
    'It would simply be to see you happy, to see you smile and to be someone who gets to be a part of that happiness.',
    '',
    "So here's my little promise: no matter what chapter of life we're in, I'll always be grateful that I got to know you.",
    '',
    'Merry Christmas, Sak. 🎄❤️',
    '',
    'And one last thing...',
    '',
    'I LOVE YOU ❤️'
  ].join('\n'),

  // Photo Gallery (stored in public/assets/images/)
  photos: [
    {
      src: './assets/images/photo-1.jpg',
      caption: 'Us ✨',
      date: 'Memory 01'
    },
    {
      src: './assets/images/photo-2.jpg',
      caption: 'Misty forest together 🌲',
      date: 'Memory 02'
    },
    {
      src: './assets/images/photo-3.jpg',
      caption: 'Rainy day smiles 💖',
      date: 'Memory 03'
    },
    {
      src: './assets/images/photo-4.jpg',
      caption: 'Cozy laughs & good food ❤️',
      date: 'Memory 04'
    }
  ],

  // Optional custom romantic song for the finale:
  // Place an MP3/OGG in `public/assets/music/our-song.mp3` and set the path below,
  // or leave as `null` to play the built-in Web Audio romantic Christmas music box!
  optionalSongUrl: null,

  // Optional custom music overrides per scene (leave null to use built-in procedural tracks)
  sceneMusicUrls: {
    menu: null,
    workshop: null,
    arcade: null,
    forest: null,
    castle: null,
    romance: null
  }
};
