import { gameState } from '../core/gameState.js';
import { audio } from '../systems/audio.js';
import { giveCollectible } from '../systems/inventory.js';
import { evaluateStatAchievements } from '../systems/achievements.js';
import { KITTY_DIALOGUES, pickRandom } from '../kitty/dialogue.js';

const QUESTIONS = [
  {
    id: 'dropped_presents',
    prompt: '1. Santa trips over a candy cane and drops 100 presents across the workshop floor! What do you do?',
    choices: [
      {
        id: 'help_stack',
        label: 'Help Santa stack every single box neatly by color.',
        effects: { kindness: 3, love: 1 },
        kittyText: 'Look at you being employee of the century. Santa is literally crying happy tears.',
        kittyAnim: 'clapping'
      },
      {
        id: 'slide_boxes',
        label: 'Turn the pile into a giant present fort and slide across the floor!',
        effects: { chaos: 3, mischief: 2 },
        kittyText: 'YES! Box fort! Wait—Santa is glaring at us. Worth it!',
        kittyAnim: 'jumping'
      },
      {
        id: 'pocket_one',
        label: 'Help Santa... while casually sliding the shiniest box behind your back.',
        effects: { mischief: 3, kindness: 1 },
        kittyText: "Okay... I'm not judging. Actually, I am. Did it rattle like chocolate?",
        kittyAnim: 'laughing'
      },
      {
        id: 'hug_santa',
        label: 'Check if Santa is okay first and offer him warm cocoa.',
        effects: { kindness: 2, love: 3 },
        kittyText: 'Aww, you’re genuinely too sweet for this chaotic North Pole.',
        kittyAnim: 'waving'
      }
    ]
  },
  {
    id: 'mystery_gift',
    prompt: '2. A mysterious vibrating gift marked "DO NOT SHAKE" sits on the workbench. Do you open it?',
    choices: [
      {
        id: 'rip_open',
        label: 'Rip the ribbon immediately. Rules are just suggestions!',
        effects: { chaos: 3, mischief: 2 },
        kittyText: 'BOOM—confetti everywhere! Wait, why are the reindeer wearing party hats now?',
        kittyAnim: 'surprised'
      },
      {
        id: 'leave_it',
        label: 'Respect the label and place it safely in the VIP vault.',
        effects: { kindness: 2 },
        kittyText: 'Responsible?! In MY video game? Who raised you—an angel?',
        kittyAnim: 'lookingAtPlayer'
      },
      {
        id: 'peek_corner',
        label: 'Carefully peel back one tiny corner when nobody is looking.',
        effects: { mischief: 2, secrets: 1 },
        secretId: 'mystery_gift_peek',
        kittyText: "WAIT. YOU WEREN'T SUPPOSED TO SEE THAT! It's a tiny prototype bow!",
        kittyAnim: 'surprised'
      }
    ]
  },
  {
    id: 'christmas_wish',
    prompt: '3. A golden wish-bell rings! You get one Christmas wish right now. What do you choose?',
    choices: [
      {
        id: 'wish_love',
        label: 'Wish for endless cozy nights with the person who made this game.',
        effects: { love: 4, kindness: 1 },
        kittyText: 'STOPPP! My tiny polygon heart just melted! Cute alert!!',
        kittyAnim: 'dancing'
      },
      {
        id: 'wish_peace',
        label: 'Wish that everyone in the village has a warm, joyful holiday.',
        effects: { kindness: 3, love: 1 },
        kittyText: 'Pure hero energy. Santa just added three gold stars next to your name.',
        kittyAnim: 'clapping'
      },
      {
        id: 'wish_chaos',
        label: 'Wish for infinite snowballs and zero bedtime rules!',
        effects: { chaos: 3, mischief: 2 },
        kittyText: 'Now THAT is a wish I can get behind! Duck—snowball incoming!',
        kittyAnim: 'laughing'
      },
      {
        id: 'wish_kitty',
        label: 'Wish for Kitty to get a matching pair of cozy snow-boots.',
        effects: { love: 3, kindness: 2 },
        flag: 'helpedKittyFirst',
        kittyText: 'WAIT—FOR ME?! Girl, I’m never roasting you again. (Okay, maybe just a little.)',
        kittyAnim: 'celebrating'
      }
    ]
  },
  {
    id: 'overtime',
    prompt: '4. Santa nervously asks: "Could you work unpaid Christmas Eve overtime?"',
    choices: [
      {
        id: 'cheerful_yes',
        label: '"Of course, Santa! Anything to save Christmas!"',
        effects: { kindness: 3 },
        kittyText: 'You said yes to unpaid overtime?! Blink twice if Santa is behind the camera.',
        kittyAnim: 'facepalm'
      },
      {
        id: 'negotiate_cookies',
        label: '"Only if I get paid in warm chocolate-chip cookies and cocoa."',
        effects: { mischief: 2, love: 1 },
        kittyText: 'Smart negotiation! Always secure the cookie bag first.',
        kittyAnim: 'pointing'
      },
      {
        id: 'unionize',
        label: '"No way! Elves deserve cocoa breaks and labor rights!"',
        effects: { chaos: 2, mischief: 3 },
        kittyText: 'YESSS! Viva la Elf Revolution! Santa is sweating right now!',
        kittyAnim: 'celebrating'
      }
    ]
  },
  {
    id: 'kitty_tree',
    prompt: '5. Kitty sneezes on a fairy light and accidentally knocks over a 12-foot Christmas tree! What do you do?',
    choices: [
      {
        id: 'take_blame',
        label: 'Tell Santa it was your fault so Kitty doesn’t get grounded.',
        effects: { kindness: 3, love: 3 },
        flag: 'helpedKittyFirst',
        kittyText: 'Wait... you covered for me?! Bestie status: PERMANENT.',
        kittyAnim: 'crying'
      },
      {
        id: 'blame_reindeer',
        label: 'Point at Rudolph and yell "IT WAS THE REINDEER!"',
        effects: { mischief: 3, chaos: 2 },
        kittyText: 'HAHAHA! Rudolph looks so betrayed! Brilliant cover story!',
        kittyAnim: 'laughing'
      },
      {
        id: 'fix_together',
        label: 'Team up with Kitty to rebuild it cooler with extra pink ornaments.',
        effects: { kindness: 2, love: 2 },
        kittyText: 'Honestly? It looks ten times better sideways with glitter on it.',
        kittyAnim: 'clapping'
      }
    ]
  },
  {
    id: 'secret_room',
    prompt: '6. Behind a rotating bookshelf, you spot a hidden door labeled "PROJECT MULTIVERSE."',
    choices: [
      {
        id: 'investigate',
        label: 'Sneak inside and inspect the glowing blueprint table.',
        effects: { secrets: 1, mischief: 1, love: 1 },
        secretId: 'workshop_secret_room',
        giveItem: 'secret_blueprint',
        kittyText: "WAIT. YOU WEREN'T SUPPOSED TO FIND THAT! Look at that blueprint!",
        kittyAnim: 'surprised'
      },
      {
        id: 'close_door',
        label: 'Politely close it—some secrets belong to Santa.',
        effects: { kindness: 2 },
        kittyText: 'Wait, you DIDN’T go inside?! Where is your gamer curiosity?!',
        kittyAnim: 'facepalm'
      },
      {
        id: 'paint_mustache',
        label: 'Leave a sticky note saying "KITTY WAS HERE" and sprint away.',
        effects: { chaos: 3, mischief: 2 },
        kittyText: 'WHY DID YOU PUT MY NAME ON IT?! I’m getting framed!',
        kittyAnim: 'crying'
      }
    ]
  },
  {
    id: 'gift_with_name',
    prompt: '7. Tucked under the tree is a velvet box with YOUR name written in gold ink!',
    choices: [
      {
        id: 'hold_close',
        label: 'Hold it gently—you know someone special left this for later.',
        effects: { love: 3, kindness: 1 },
        kittyText: pickRandom(KITTY_DIALOGUES.secretDeveloper),
        kittyAnim: 'lookingAtPlayer'
      },
      {
        id: 'shake_violently',
        label: 'Shake it like a maraca to guess what’s inside!',
        effects: { mischief: 2, chaos: 2 },
        kittyText: 'Careful! What if it’s fragile?! Or worse—socks!',
        kittyAnim: 'surprised'
      },
      {
        id: 'share_kitty',
        label: 'Promise to open it together with Kitty at the end of the journey.',
        effects: { love: 2, kindness: 2 },
        kittyText: 'Deal! Saving the best cutscene for last!',
        kittyAnim: 'jumping'
      }
    ]
  },
  {
    id: 'reindeer_snacks',
    prompt: '8. Final workshop check! The enchanted reindeer carrots look suspiciously like gourmet cupcakes.',
    choices: [
      {
        id: 'feed_reindeer',
        label: 'Feed them properly to the hardworking reindeer.',
        effects: { kindness: 2 },
        kittyText: 'The reindeer salute you. That’s +10 flying speed right there.',
        kittyAnim: 'clapping'
      },
      {
        id: 'eat_one',
        label: 'Take a massive bite. Quality control is serious business!',
        effects: { chaos: 2, mischief: 2 },
        kittyText: 'Wait—those have glitter frosting! Are your ears glowing?!',
        kittyAnim: 'laughing'
      },
      {
        id: 'share_everyone',
        label: 'Split them into cute mini-bites for Santa, Kitty, and the reindeer.',
        effects: { kindness: 2, love: 2 },
        kittyText: 'Okay, sharing cupcakes with a 3D kitten elf? Elite tier.',
        kittyAnim: 'dancing'
      }
    ]
  }
];

export function renderNaughtyOrNice(container, { kitty, notifyToast, onComplete }) {
  let step = 0;
  let locked = false;
  audio.playMusic('workshop');

  kitty.say(
    "Welcome to Santa's Workshop! Answer honestly... or chaotically. I'm keeping score!",
    'pointing',
    { badge: '🎅', duration: 5000 }
  );

  const renderQuestion = () => {
    const q = QUESTIONS[step];
    container.innerHTML = `
      <section class="game-panel glass-card">
        <div class="game-header">
          <span class="chapter-badge">Chapter 1 · Santa's Workshop</span>
          <h2>🎅 Naughty or Nice</h2>
          <p class="game-subtitle">Situation ${step + 1} of ${QUESTIONS.length}</p>
          <div class="step-dots">
            ${QUESTIONS.map((_, i) => `<span class="dot ${i < step ? 'done' : i === step ? 'active' : ''}"></span>`).join('')}
          </div>
        </div>
        <div class="question-box">
          <p class="question-text">${q.prompt}</p>
        </div>
        <div class="choices-grid">
          ${q.choices
            .map(
              (c, idx) => `
            <button class="choice-btn" data-idx="${idx}">
              <span class="choice-letter">${String.fromCharCode(65 + idx)}</span>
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

        const choice = q.choices[Number(btn.dataset.idx)];
        btn.classList.add('selected');

        const s = gameState.get();
        s.decisions.naughtyNiceAnswers.push({ qId: q.id, choiceId: choice.id });
        if (choice.flag) s.decisions[choice.flag] = true;
        gameState.addStats(choice.effects);

        if (choice.secretId) {
          gameState.recordSecret(choice.secretId);
        }
        if (choice.giveItem) {
          giveCollectible(choice.giveItem, notifyToast);
        }
        evaluateStatAchievements();

        kitty.say(choice.kittyText, choice.kittyAnim, { badge: '💬', duration: 4800 });

        setTimeout(() => {
          locked = false;
          step += 1;
          if (step < QUESTIONS.length) {
            renderQuestion();
          } else {
            renderReport();
          }
        }, 900);
      });
    });
  };

  const renderReport = () => {
    const s = gameState.get();
    const { kindness, chaos, mischief, love } = s.stats;
    let verdict = 'Festive Wildcard';
    let reportDesc = 'Half angel, half menace—Santa isn’t sure whether to hug you or hide the ornaments.';
    let itemId = 'cocoa_mug';
    let kittyLine = "THAT'S MY GIRL! Honestly, this report belongs in a museum.";
    let kittyAnim = 'celebrating';

    if (chaos >= 7 || mischief >= 7) {
      verdict = 'Certified Holiday Menace (Adorable Edition)';
      reportDesc = 'You turned Santa’s quiet workshop into a comedy special. The elves will talk about you for decades.';
      itemId = 'chaos_bell';
      kittyLine = pickRandom(KITTY_DIALOGUES.badDecision);
      kittyAnim = 'laughing';
    } else if (love >= 8) {
      verdict = 'Pure Holiday Sweetheart';
      reportDesc = 'Warmth, affection, and suspiciously high romance energy. Even the candy canes are blushing.';
      itemId = 'halo_cookie';
      kittyLine = pickRandom(KITTY_DIALOGUES.playerWins);
      kittyAnim = 'dancing';
    } else if (kindness >= 8) {
      verdict = "Santa's Official Nice-List Legend";
      reportDesc = 'Every box stacked, every reindeer fed. Santa wants to put your face on the North Pole coins.';
      itemId = 'halo_cookie';
      kittyLine = pickRandom(KITTY_DIALOGUES.playerWins);
      kittyAnim = 'clapping';
    }

    s.decisions.naughtyNiceReport = verdict;
    s.completedMiniGames.game1 = true;
    gameState.notify();
    giveCollectible(itemId, notifyToast);
    evaluateStatAchievements();

    audio.playSfx('victory');
    kitty.say(kittyLine, kittyAnim, { badge: '📋', duration: 5500 });

    container.innerHTML = `
      <section class="game-panel glass-card report-card">
        <div class="game-header">
          <span class="chapter-badge">Workshop Evaluation Complete!</span>
          <h2>📜 Official Naughty-or-Nice Report</h2>
        </div>
        <div class="verdict-banner">
          <div class="verdict-title">${verdict}</div>
          <p>${reportDesc}</p>
        </div>
        <div class="report-stats-grid">
          <div class="r-stat"><span>💛 Kindness</span><strong>${kindness}</strong></div>
          <div class="r-stat"><span>💖 Love</span><strong>${love}</strong></div>
          <div class="r-stat"><span>🔥 Chaos</span><strong>${chaos}</strong></div>
          <div class="r-stat"><span>😈 Mischief</span><strong>${mischief}</strong></div>
        </div>
        <div class="panel-actions">
          <button id="btn-nn-replay" class="btn btn-secondary">↻ Replay Workshop</button>
          <button id="btn-nn-next" class="btn btn-primary">Continue to Snowy Village 🎁</button>
        </div>
      </section>
    `;

    container.querySelector('#btn-nn-replay').addEventListener('click', () => {
      audio.playSfx('click');
      step = 0;
      renderQuestion();
    });

    container.querySelector('#btn-nn-next').addEventListener('click', () => {
      audio.playSfx('click');
      onComplete();
    });
  };

  renderQuestion();

  return () => {
    locked = true;
  };
}
