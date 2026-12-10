import { CUSTOMIZATION } from '../config/customization.js';

/**
 * Fourth-wall-breaking contextual and random dialogue pools for Kitty.
 * Edit lines here to customize Kitty's personality and jokes!
 */
export const KITTY_DIALOGUES = {
  gameStart: [
    "WAITTT! You're finally here! I've been waiting for you forever!",
    `Oh thank goodness, ${CUSTOMIZATION.girlfriendName} is here! Now I don't have to carry this whole plot alone.`
  ],
  explainingControls: [
    "Girl, focus. Even I can't save you if you don't understand the controls.",
    'Left/Right arrows or A/D on desktop—or just swipe with your finger on mobile. Even Santa figured it out!'
  ],
  playerLoses: [
    'HAHAHA. Sorry. That was supposed to be supportive.',
    'Okay, dramatic pause... let’s pretend that round was just a warm-up!'
  ],
  playerWins: [
    "THAT'S MY GIRL! I KNEW YOU COULD DO IT!",
    'Main character energy! Wait until Santa hears about this!'
  ],
  secretFound: [
    "WAIT. YOU WEREN'T SUPPOSED TO FIND THAT!",
    'Excuse me?! Who gave you the developer debug radar?!'
  ],
  clickSpam: [
    "Girl, I'm a character, not a stress ball.",
    'Excuse me, personal space?! My bow is delicate!',
    'Keep poking me and I’m charging you 50 candy canes per boop.',
    'Wait... are you just testing my animations? Fine. Look how cute I am.'
  ],
  idleTooLong: [
    'Are we playing a game or admiring the snow?',
    'Hello?? Earth to hero?? The Christmas Star isn’t going to find itself!'
  ],
  badDecision: [
    "Okay... I'm not judging. Actually, I am.",
    'Bold strategy. Let’s see how badly that ruins our ending!'
  ],
  secretDeveloper: [
    'By the way, I think the person who made this game has a massive crush on you.',
    `Psst... between you and me, ${CUSTOMIZATION.myName} spent way too long making sure the snow sparkles just right for you.`,
    'Don’t tell the narrator, but every ending secretly leads to something written just for you.'
  ],
  randomChats: [
    { text: 'Do you ever feel like we’re being rendered at 60 frames per second?', anim: 'lookingAtPlayer' },
    { text: 'My elf boots have zero arch support, by the way.', anim: 'sitting' },
    { text: 'If you unlock the Chaos Queen ending, I promise I’ll cheer for you.', anim: 'dancing' },
    { text: 'Reminder: there are 15 different endings hidden in this multiverse!', anim: 'pointing' },
    { text: 'Have you tried clicking glowing objects in the 3D background? Just saying...', anim: 'waving' },
    { text: 'Santa says I’m "too sarcastic for a Christmas elf." Rude.', anim: 'facepalm' },
    { text: 'Look at me! Look at my little bow! Worth every polygon.', anim: 'celebrating' }
  ],
  continueWelcome: [
    'OH! You came back! My save-file anxiety is cured!',
    'Welcome back, hero! I kept your seat warm in LocalStorage.'
  ]
};

export function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
