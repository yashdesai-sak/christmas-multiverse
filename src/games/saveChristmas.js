import { gameState } from '../core/gameState.js';
import { audio } from '../systems/audio.js';
import { evaluateStatAchievements } from '../systems/achievements.js';

/**
 * MINI-GAME 4: SAVE CHRISTMAS (Branching Castle Finale)
 * 9 connected scenes in the Magical Christmas Castle referencing prior stats,
 * collectibles, high scores, and Kitty affinity, feeding deterministically into 15+ endings.
 */
function buildCastleNodes(state) {
  const hasBlueprint = state.inventory.includes('secret_blueprint');
  const hasLocket = state.inventory.includes('love_locket');
  const hasGolden = state.inventory.includes('golden_ornament');
  const highScore = state.scores.giftCatcherHighScore;

  return [
    {
      id: 'castle_gates',
      title: '1. The Frozen Castle Gates',
      text: `You and Kitty arrive at the shimmering Ice Castle. The sky above is dark—the Christmas Star is completely gone. ${
        highScore >= 210
          ? `Your heroic ${highScore}-point Gift Catcher run lit up the village lanterns behind you!`
          : 'The village lanterns flicker weakly behind you in the snow.'
      }`,
      kittyLine: "Alright, final dungeon! Whatever happens inside, don't press any suspicious glowing red buttons.",
      kittyAnim: 'pointing',
      choices: [
        {
          id: 'knock_politely',
          label: 'Knock politely and announce you’re here to help Santa.',
          effects: { kindness: 2 },
          reaction: 'The ice doors chime warmly and swing open.',
          kittyLine: 'Polite to a giant magical castle? Weirdly effective.',
          kittyAnim: 'clapping'
        },
        {
          id: 'kick_door',
          label: 'Kick the frost doors open like an action movie hero!',
          effects: { chaos: 2, mischief: 1 },
          reaction: 'Icicles rattle dramatically as you stride in!',
          kittyLine: 'OKAY MAIN CHARACTER! That entrance was cinematic!',
          kittyAnim: 'jumping'
        },
        {
          id: 'check_kitty',
          label: 'Wrap your scarf briefly around Kitty so she isn’t cold first.',
          effects: { love: 2, kindness: 1 },
          flag: 'helpedKittyFirst',
          reaction: 'Kitty’s ears perk up happily as the doors thaw open.',
          kittyLine: 'Wait... you noticed I was shivering?! Okay, I’m loyal forever.',
          kittyAnim: 'waving'
        }
      ]
    },
    {
      id: 'hall_of_echoes',
      title: '2. Hall of Workshop Echoes',
      text: `Ice mirrors reflect your earlier adventure: "${
        state.decisions.naughtyNiceReport || 'Festive Traveler'
      }". ${
        hasBlueprint
          ? 'The Secret Workshop Blueprint in your bag begins glowing softly against the wall!'
          : 'A faint chime echoes from deep inside the throne room.'
      }`,
      kittyLine: 'Whoa, the castle remembers everything you did in Chapter 1!',
      kittyAnim: 'surprised',
      choices: [
        ...(hasBlueprint
          ? [
              {
                id: 'follow_blueprint',
                label: '[Blueprint Secret] Follow the hidden passage drawn on Blueprint #25.',
                effects: { secrets: 1, love: 1 },
                secretId: 'castle_secret_passage',
                reaction: 'A hidden spiral staircase opens behind an ice tapestry!',
                kittyLine: "WAIT. YOU ACTUALLY USED THE SECRET BLUEPRINT?! Speedrunner behavior!",
                kittyAnim: 'surprised'
              }
            ]
          : []),
        {
          id: 'head_throne',
          label: 'March straight down the grand carpet toward the Star Altar.',
          effects: { kindness: 1 },
          reaction: 'You step boldly into the heart of the castle.',
          kittyLine: 'Straight to the final boss room. Respect.',
          kittyAnim: 'walking'
        },
        {
          id: 'ice_slide',
          label: 'Slide across the polished crystal floor at full speed!',
          effects: { chaos: 2, mischief: 2 },
          reaction: 'You crash harmlessly into a pile of velvet pillows.',
          kittyLine: '10/10 for style, 2/10 for braking.',
          kittyAnim: 'laughing'
        }
      ]
    },
    {
      id: 'shadow_temptation',
      title: '3. The Whispering Crown',
      text: 'Before you reach the Altar, a Frost Shadow holds out a glittering Dark Crown. "Why give the Star back to Santa? Take its power and rule winter yourself!"',
      kittyLine: 'GIRL. DO NOT LISTEN TO THE SPOOKY ICE GHOST. Wait... does the crown come with free cocoa?',
      kittyAnim: 'facepalm',
      choices: [
        {
          id: 'refuse_crown',
          label: '"No way! Christmas belongs to everyone, not just one ruler."',
          effects: { kindness: 2, love: 1 },
          reaction: 'The Frost Shadow hisses and dissolves into harmless snow.',
          kittyLine: 'Heroic AND incorruptible. Look at you!',
          kittyAnim: 'clapping'
        },
        {
          id: 'roast_shadow',
          label: '"Nice monologue, shadow guy, but your fashion sense is tragic."',
          effects: { chaos: 2, mischief: 2 },
          reaction: 'The Shadow gets offended and vanishes dramatically.',
          kittyLine: 'HAHAHA! You literally bullied a villain out of the cutscene!',
          kittyAnim: 'laughing'
        },
        {
          id: 'claim_crown',
          label: 'Take the Dark Crown. "Actually... I’d make a pretty iconic ruler."',
          effects: { chaos: 3, mischief: 3 },
          flag: 'betrayedSanta',
          reaction: 'Dark violet lightning crackles around your fingertips!',
          kittyLine: 'WAIT—ARE WE DOING A VILLAIN ARC RIGHT NOW?!',
          kittyAnim: 'crying'
        }
      ]
    },
    {
      id: 'memory_bridge',
      title: '4. Bridge of Frozen Memories',
      text: `${
        hasLocket
          ? 'The Hidden Memory Locket warms in your pocket as you cross the crystal bridge.'
          : 'Starlight dust swirls beneath a bridge made of glowing ice.'
      } A lost baby reindeer is shivering halfway across.`,
      kittyLine: 'Aww, look at the tiny reindeer! What’s the play here?',
      kittyAnim: 'lookingAtPlayer',
      choices: [
        {
          id: 'rescue_reindeer',
          label: 'Carry the little reindeer gently to safety.',
          effects: { kindness: 3, love: 2 },
          reaction: 'It nuzzles your cheek and trots happily toward Santa’s stables.',
          kittyLine: 'My heart! That’s +100 karma right there.',
          kittyAnim: 'clapping'
        },
        {
          id: 'teach_slide',
          label: 'Show the reindeer how to belly-slide across the bridge with you!',
          effects: { chaos: 2, love: 1 },
          reaction: 'You both zoom across giggling into a snowdrift.',
          kittyLine: 'Okay, that looked genuinely fun. My turn next!',
          kittyAnim: 'jumping'
        },
        {
          id: 'ignore_reindeer',
          label: 'Keep walking quietly—there’s no time to waste.',
          effects: { mischief: 1 },
          reaction: 'The bridge turns chilly and silent behind your footsteps.',
          kittyLine: 'Oof... cold shoulder in an ice castle. Literally.',
          kittyAnim: 'sitting'
        }
      ]
    },
    {
      id: 'grinch_debate',
      title: '5. Santa’s Ledger Room',
      text: 'You pass Santa’s giant floating Naughty/Nice ledger. You notice elves pulling triple shifts next to a statue of the Grinch.',
      kittyLine: 'Wait a second... why does Santa have 400 overdue overtime tickets?',
      kittyAnim: 'surprised',
      choices: [
        {
          id: 'defend_magic',
          label: 'Write a kind note reminding Santa to give every elf a paid vacation.',
          effects: { kindness: 2, love: 1 },
          reaction: 'The ledger glows gold with your thoughtful suggestion.',
          kittyLine: 'Kind AND socially conscious? Icon.',
          kittyAnim: 'waving'
        },
        {
          id: 'side_with_grinch',
          label: 'Nod slowly: "Honestly? Maybe the Grinch had a point about all this noise."',
          effects: { mischief: 3, chaos: 2 },
          reaction: 'A green sparkle pops above the Grinch statue!',
          kittyLine: 'Plot twist! Are we writing a Grinch apology essay?',
          kittyAnim: 'laughing'
        },
        {
          id: 'doodle_hearts',
          label: 'Doodle tiny hearts and Kitty ears in the margins of the ledger.',
          effects: { love: 2, mischief: 1 },
          reaction: 'The ledger blushes pastel pink.',
          kittyLine: 'Okay, those Kitty doodles are actually flattering.',
          kittyAnim: 'dancing'
        }
      ]
    },
    {
      id: 'golden_test',
      title: '6. The Vault of Sparkles',
      text: `${
        hasGolden
          ? 'Your Golden Gift Ornament chimes loudly in resonance with the Star Chamber!'
          : 'Rows of shimmering holiday memories line the final hallway.'
      } Kitty pauses and looks straight at you.`,
      kittyLine: 'Hey... before the final altar, tell me honestly: why did you really keep playing?',
      kittyAnim: 'lookingAtPlayer',
      choices: [
        {
          id: 'for_love',
          label: '"Because someone special made this adventure for me, and I wanted to see every part of it."',
          effects: { love: 4, kindness: 1 },
          reaction: 'Warm rose-gold sparkles swirl gently around both of you.',
          kittyLine: 'STOPPP. You’re going to make a 3D kitten cry happy tears!',
          kittyAnim: 'crying'
        },
        {
          id: 'for_christmas',
          label: '"Because Christmas deserves a hero—and I never leave a quest unfinished!"',
          effects: { kindness: 2, love: 1 },
          reaction: 'A heroic trumpet chime echoes through the chamber.',
          kittyLine: 'THAT’S MY GIRL! Hero mode locked in!',
          kittyAnim: 'celebrating'
        },
        {
          id: 'for_chaos',
          label: '"Mostly to see how chaotic I can make Kitty’s dialogue!"',
          effects: { chaos: 3, mischief: 2 },
          reaction: 'Fireworks pop unexpectedly behind the chandelier!',
          kittyLine: 'I KNEW IT! You’re literally chaos-farming my script!',
          kittyAnim: 'facepalm'
        }
      ]
    },
    {
      id: 'star_altar',
      title: '7. The Shattered Star Altar',
      text: 'At last, you stand before the Star Altar. The Magical Christmas Star hovers dimly—it can only be restored through one decisive choice!',
      kittyLine: 'This is it! Every choice and collectible led right here. Choose carefully!',
      kittyAnim: 'pointing',
      choices: [
        {
          id: 'sacrifice_presents',
          label: 'A. Give up all collected presents & treasures to ignite the Star.',
          effects: { kindness: 3, love: 2 },
          flag: 'sacrificedPresents',
          reaction: 'Your inventory rises in a radiant spiral, pouring pure warmth into the Star!',
          kittyLine: 'You gave up everything?! Even your shiny collectibles?!',
          kittyAnim: 'surprised'
        },
        {
          id: 'ask_santa',
          label: 'B. Call upon Santa and combine his magic with your journey.',
          effects: { kindness: 2 },
          flag: 'askedSanta',
          reaction: 'Bells jingle overhead as Santa’s lantern light answers your call!',
          kittyLine: 'Santa’s sleigh just parked on the roof! Teamwork!',
          kittyAnim: 'clapping'
        },
        {
          id: 'hidden_solution',
          label: 'C. Search the altar runes for a hidden secret solution.',
          effects: { secrets: 1, mischief: 1 },
          flag: 'foundHiddenSolution',
          secretId: 'altar_hidden_rune',
          reaction: 'You press a concealed star-shaped switch behind the pedestal!',
          kittyLine: "WAIT. YOU FOUND ANOTHER SECRET?! Who taught you this?!",
          kittyAnim: 'surprised'
        },
        {
          id: 'let_kitty_decide',
          label: 'D. Step back and trust Kitty to make the final call!',
          effects: { love: 2, chaos: 1 },
          flag: 'letKittyDecide',
          reaction: 'Kitty gasps, adjusts her red bow, and leaps onto the altar!',
          kittyLine: 'ME?! YOU TRUST ME WITH THE ENDING?! Hold my cocoa!!',
          kittyAnim: 'jumping'
        }
      ]
    },
    {
      id: 'final_resonance',
      title: '8. The Sky’s Answer',
      text: 'The Christmas Star pulses brightly, reading every stat, secret, achievement, and memory you carry across the multiverse.',
      kittyLine: 'Here it comes... brace yourself for our true ending!',
      kittyAnim: 'celebrating',
      choices: [
        {
          id: 'embrace_light',
          label: 'Reach out together with Kitty and welcome the Christmas Star!',
          effects: { love: 1 },
          reaction: 'A burst of holiday starlight illuminates the entire multiverse!',
          kittyLine: '3... 2... 1... MERRY CHRISTMAS!!',
          kittyAnim: 'celebrating'
        }
      ]
    }
  ];
}

export function renderSaveChristmas(container, { kitty, onComplete }) {
  audio.playMusic('castle');
  const nodes = buildCastleNodes(gameState.get());
  let idx = 0;
  let locked = false;

  kitty.say(nodes[0].kittyLine, nodes[0].kittyAnim, { badge: '🏰', duration: 5000 });

  const renderNode = () => {
    const node = nodes[idx];
    container.innerHTML = `
      <section class="game-panel castle-panel glass-card">
        <div class="game-header">
          <span class="chapter-badge">Chapter 4 · Magical Christmas Castle</span>
          <h2>❤️ Save Christmas</h2>
          <p class="game-subtitle">${node.title} (${idx + 1}/${nodes.length})</p>
          <div class="step-dots">
            ${nodes.map((_, i) => `<span class="dot ${i < idx ? 'done' : i === idx ? 'active' : ''}"></span>`).join('')}
          </div>
        </div>

        <div class="question-box castle-story-box">
          <p class="question-text">${node.text}</p>
        </div>

        <div class="choices-grid">
          ${node.choices
            .map(
              (c, cIdx) => `
            <button class="choice-btn" data-cidx="${cIdx}">
              <span class="choice-letter">${String.fromCharCode(65 + cIdx)}</span>
              <span class="choice-label">${c.label}</span>
            </button>
          `
            )
            .join('')}
        </div>
      </section>
    `;

    container.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        audio.playSfx('click');
        btn.classList.add('selected');

        const choice = node.choices[Number(btn.dataset.cidx)];
        const s = gameState.get();
        s.decisions.castleChoices.push({ nodeId: node.id, choiceId: choice.id });
        if (choice.flag) s.decisions[choice.flag] = true;
        if (choice.secretId) gameState.recordSecret(choice.secretId);
        if (choice.effects) gameState.addStats(choice.effects);

        if (choice.flag === 'sacrificedPresents') {
          // Clear inventory items to honor the sacrifice!
          s.inventory = [];
          gameState.notify();
        }

        evaluateStatAchievements();
        kitty.say(choice.kittyLine, choice.kittyAnim, { badge: '✨', duration: 4800 });

        setTimeout(() => {
          locked = false;
          idx += 1;
          if (idx < nodes.length) {
            const nextNode = nodes[idx];
            kitty.say(nextNode.kittyLine, nextNode.kittyAnim, { badge: '🏰', duration: 4800 });
            renderNode();
          } else {
            s.completedMiniGames.game4 = true;
            gameState.notify();
            onComplete();
          }
        }, 950);
      });
    });
  };

  renderNode();

  return () => {
    locked = true;
  };
}
