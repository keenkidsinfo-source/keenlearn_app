import type { GameDefinition } from './types'

// Parcel Post: key events, glide, if/else on the costume name, a Ready flag.
// Solution: tests/fixtures/coding-games/parcel-post-solution.project.json
// (built by scripts/coding-games/build-games.mjs, which also checks taughtOpcodes).
//
// Ready is 1 only while a parcel waits on the counter. It stops the other
// arrow (or a second press) from delivering the same parcel twice, and after
// the fourth delivery it stays 0, so nothing scores after the win.

export const parcelPost: GameDefinition = {
  slug: 'parcel-post',
  title: 'Parcel Post',
  prompt: 'Press the left arrow. Does the parcel glide to the Snow bin?',
  starterUrl: '/scratch-starters/parcel-post-v1.sb3',
  coverUrl: '/images/coding/parcel-post-v1.svg',
  coverAlt: 'A parcel with a snowflake stamp sits on a post office counter, between a round Snow bin and a square Star bin.',
  spriteNames: ['Moon Bin', 'Parcel'],
  backdropName: 'Post Office',
  taughtOpcodes: [
    'control_if',
    'control_if_else',
    'control_wait_until',
    'data_changevariableby',
    'data_setvariableto',
    'event_whenflagclicked',
    'event_whenkeypressed',
    'looks_costumenumbername',
    'looks_say',
    'looks_sayforsecs',
    'looks_show',
    'looks_switchcostumeto',
    'motion_glidesecstoxy',
    'motion_gotoxy',
    'operator_equals',
    'operator_gt',
    'operator_not',
    'operator_random',
    'sensing_keypressed',
  ],
  bands: {
    // G1-2: a simpler game that fits one ~50-minute class. Kids see these steps
    // (big text, read-aloud) and the teacher demos each one on the big screen.
    // One "if" checks the stamp; no Ready lock and no win check.
    'g1-2': {
      tagline: 'Read the stamp and send each parcel to the right bin!',
      description:
        'Parcels arrive with a snowflake stamp or a star stamp. Press left to send a parcel to the round Snow bin and right for the square Star bin. A parcel in the right bin scores a point.',
      minutes: 50,
      firstPlayableAfter: 2,
      stretchFrom: 10,
      steps: [
        {
          emoji: '📮',
          title: 'Meet the post office',
          text: 'Look at the stage. The Parcel sits on the counter. The round Snow bin is on the left. The square Star bin is on the right. There is no code yet. Check: you can point to the Snow bin and the Star bin.',
          tip: 'How can you tell the bins apart? One is round, one is square.',
          introduces: [],
        },
        {
          emoji: '⬅️',
          title: 'Off to the Snow bin',
          text: 'Click the Parcel sprite. From Events, drag "when [space] key pressed" and pick left arrow: "when [left arrow] key pressed". From Motion, snap "glide (1) secs to x: (-150) y: (-70)" under it. Check: press the left arrow. Does the parcel glide to the Snow bin?',
          tip: 'If the arrow does nothing, click the stage once first.',
          introduces: ['event_whenkeypressed', 'motion_glidesecstoxy'],
        },
        {
          emoji: '🚩',
          title: 'Back to the counter',
          text: 'Make a new stack: "when green flag clicked" with "go to x: (0) y: (60)" under it. Check: press left, then click the green flag. The parcel jumps back onto the counter.',
          introduces: ['event_whenflagclicked', 'motion_gotoxy'],
        },
        {
          emoji: '🔢',
          title: 'Count the deliveries',
          text: 'Go to Variables and click Make a Variable. Name it Delivered. Snap "set [Delivered] to (0)" under "when green flag clicked". Check: click the green flag. The Delivered box shows 0.',
          introduces: ['data_setvariableto'],
        },
        {
          emoji: '🤔',
          title: 'Is it a snowflake?',
          text: 'From Control, snap "if < > then" under the glide. Put "( ) = ( )" from Operators in its hole. Drop "(costume [number])" from Looks into the left side and pick name. Type snowflake stamp on the right: "(costume [name]) = (snowflake stamp)". Check: the if block reads costume name = snowflake stamp.',
          tip: 'Type the name exactly, with the space: snowflake stamp.',
          introduces: ['control_if', 'operator_equals', 'looks_costumenumbername'],
        },
        {
          emoji: '✅',
          title: 'Score a point',
          text: 'Inside the if, snap "change [Delivered] by (1)" and "say (Delivered!) for (1) seconds". Check: click the flag, then press left. The snowflake parcel says Delivered! and Delivered shows 1.',
          introduces: ['data_changevariableby', 'looks_sayforsecs'],
        },
        {
          emoji: '📦',
          title: 'The next parcel',
          text: 'Under the if block (not inside it), snap "go to x: (0) y: (60)". Under that, snap "switch costume to (snowflake stamp)" and drop "pick random (1) to (2)" into its hole. Check: after each trip the parcel comes back to the counter with a snowflake or a star.',
          introduces: ['looks_switchcostumeto', 'operator_random'],
        },
        {
          emoji: '➡️',
          title: 'Copy it for the Star bin',
          text: 'Right-click "when [left arrow] key pressed" and pick Duplicate. In the copy, change three things: right arrow, x: (150) and star stamp. Check: star parcels sent right score a point too.',
          introduces: [],
        },
        {
          emoji: '🎮',
          title: 'Play your game',
          text: 'Click the green flag. Look at each stamp, then press left or right. Check: every parcel in the right bin adds 1 to Delivered. Can you get to 5?',
          introduces: [],
        },
        {
          emoji: '🌙',
          title: 'Bonus: the Moon bin',
          text: 'Click Moon Bin and add "when green flag clicked" and "show". On Parcel, change "pick random (1) to (2)" to 3 in both arrow stacks. Duplicate the left arrow stack again: down arrow, x: (0) y: (-85) and moon stamp. Check: moon parcels drop into the Moon bin.',
          introduces: ['looks_show'],
        },
      ],
    },
    // G3-4: kids read and build these steps themselves.
    'g3-4': {
      tagline: 'Sort the parcels by stamp, one at a time, and deliver four to win.',
      description:
        'Arrow keys send the parcel gliding to a bin. An if/else checks the stamp against the bin. A Ready variable makes sure each parcel is only delivered once, even if you hold a key or press both arrows.',
      minutes: 50,
      firstPlayableAfter: 2,
      stretchFrom: 13,
      steps: [
        {
          emoji: '📮',
          title: 'Look around',
          text: 'Load the starter. Click Parcel and open the Costumes tab: snowflake stamp, star stamp and moon stamp (the moon is for the stretch). The Moon Bin sprite is hidden for now. Back on the Code tab there are no blocks. Check: you can find the round Snow bin (left) and the square Star bin (right).',
          introduces: [],
        },
        {
          emoji: '⬅️',
          title: 'Glide left',
          text: 'On Parcel, drag "when [left arrow] key pressed" (pick left arrow in the menu). Snap "glide (1) secs to x: (-150) y: (-70)" under it. Check: press the left arrow. Does the parcel glide to the Snow bin?',
          introduces: ['event_whenkeypressed', 'motion_glidesecstoxy'],
        },
        {
          emoji: '🚩',
          title: 'Reset with the green flag',
          text: 'New stack on Parcel: "when green flag clicked", then "go to x: (0) y: (60)". Check: the green flag puts the parcel back on the counter.',
          introduces: ['event_whenflagclicked', 'motion_gotoxy'],
        },
        {
          emoji: '🔢',
          title: 'Make Delivered',
          text: 'Make a Variable called Delivered, For all sprites. Snap "set [Delivered] to (0)" under "when green flag clicked". Check: the Delivered monitor shows 0 after the flag.',
          introduces: ['data_setvariableto'],
        },
        {
          emoji: '🤔',
          title: 'Compare the stamp',
          text: 'Under the glide, snap "if < > then else". In the hole put "(costume [name]) = (snowflake stamp)": use the Looks reporter "(costume [number])" and switch its menu to name. Check: the condition reads costume name = snowflake stamp.',
          tip: 'The text must match the costume name exactly, including the space.',
          introduces: ['control_if_else', 'operator_equals', 'looks_costumenumbername'],
        },
        {
          emoji: '✅',
          title: 'Right bin, wrong bin',
          text: 'Top part: "change [Delivered] by (1)" and "say (Delivered!) for (1) seconds". Else part: "say (Oops, check the stamp!) for (2) seconds". Check: a snowflake parcel sent left adds 1 to Delivered.',
          introduces: ['data_changevariableby', 'looks_sayforsecs'],
        },
        {
          emoji: '📦',
          title: 'A new parcel',
          text: 'Below the if/else, snap "go to x: (0) y: (60)" and "switch costume to (snowflake stamp)" with "pick random (1) to (2)" dropped into the costume hole. Put a copy of that switch costume block at the end of the green flag stack too. Check: after each trip the parcel returns with a random stamp.',
          introduces: ['looks_switchcostumeto', 'operator_random'],
        },
        {
          emoji: '✋',
          title: 'Lock while moving',
          text: 'Make a Variable called Ready. Wrap everything under "when [left arrow] key pressed" in "if < > then" with "(Ready) = (1)". Make "set [Ready] to (0)" the first block inside. Check: press left. Nothing happens yet, because Ready is 0.',
          introduces: ['control_if'],
        },
        {
          emoji: '🔓',
          title: 'Unlock after you let go',
          text: 'At the end of the left arrow stack, inside the if, snap "wait until < >" with "not < >" in it and "key [left arrow] pressed?" inside the not: "wait until <not <key [left arrow] pressed?>>". Then snap "set [Ready] to (1)". Also add "set [Ready] to (1)" at the end of the green flag stack. Check: hold the left arrow down. Only one parcel moves until you let go.',
          tip: 'Ready is 1 only while a parcel waits on the counter. That is what stops one parcel being delivered twice.',
          introduces: ['control_wait_until', 'operator_not', 'sensing_keypressed'],
        },
        {
          emoji: '🏆',
          title: 'Win at four',
          text: 'Under the stamp check, snap "if < > then else" with "(Delivered) > (3)". Top part: "say (All four parcels delivered!)". Move the go to, switch costume, wait until and "set [Ready] to (1)" into the else part. Check: after four deliveries the parcel says All four parcels delivered! and the keys stop working, because Ready stays 0.',
          introduces: ['operator_gt', 'looks_say'],
        },
        {
          emoji: '➡️',
          title: 'Duplicate for the Star bin',
          text: 'Right-click "when [left arrow] key pressed" and Duplicate. In the copy change three things: right arrow (in the hat and in the key pressed block), x: (150), and star stamp. Check: star parcels sent right score; snowflake parcels sent right say Oops.',
          introduces: [],
        },
        {
          emoji: '🧪',
          title: 'Try to break it',
          text: 'Click the green flag and play. Press left and right at the same time. Hold an arrow down. Send a parcel to the wrong bin. Check: Delivered only ever goes up by 1 per correct parcel, and stops at 4.',
          introduces: [],
        },
        {
          emoji: '🌙',
          title: 'Challenge: show the Moon bin',
          text: 'Click Moon Bin. Add "when green flag clicked" and "show". Check: the arched Moon bin appears in the middle when you click the flag.',
          introduces: ['looks_show'],
        },
        {
          emoji: '🎲',
          title: 'Challenge: three stamps',
          text: 'On Parcel, change every "pick random (1) to (2)" to "pick random (1) to (3)". There are three: the green flag stack and both arrow stacks. Check: moon stamp parcels start to appear.',
          introduces: [],
        },
        {
          emoji: '⬇️',
          title: 'Challenge: down to the Moon bin',
          text: 'Duplicate the left arrow stack again. Change it to down arrow (twice), "glide (1) secs to x: (0) y: (-85)", and moon stamp. Check: every stamp has its own bin, and four correct deliveries still win.',
          introduces: [],
        },
        {
          emoji: '💨',
          title: 'Challenge: express post',
          text: 'Make the parcels faster. In every arrow stack, change "glide (1) secs to x:" to glide (0.5) secs. Check: parcels zip to the bins, and Delivered still only goes up by 1 for each right parcel.',
          introduces: [],
        },
        {
          emoji: '📝',
          title: 'Challenge: count the mistakes',
          text: 'Make a Variable called Mistakes. Snap "set [Mistakes] to (0)" in the green flag stack. In the else part of every stamp check, snap "change [Mistakes] by (1)" under the Oops message. Check: a wrong bin adds 1 to Mistakes. Can you win with 0 mistakes?',
          introduces: [],
        },
        {
          emoji: '⏱️',
          title: 'Challenge: beat the clock',
          text: 'In the green flag stack, snap "reset timer" from Sensing. In the top part of the win check, above "say (All four parcels delivered!)", snap "say (Hello!) for (3) seconds" and drop the round "(timer)" reporter into its hole. Check: when you win, the parcel shows how many seconds you took.',
          uses: ['sensing_resettimer', 'sensing_timer', 'looks_sayforsecs'],
        },
      ],
    },
  },
  teacher: {
    cue: 'Press the left arrow. Does the parcel glide to the Snow bin?',
    likelyMistake: 'Typing "snowflake" instead of the full costume name "snowflake stamp", so every parcel says Oops.',
    fix: 'Copy the name exactly as it is in the Costumes tab, space included: snowflake stamp.',
    pythonMapping: [
      'when green flag clicked → # When the green flag is clicked / def when_green_flag_clicked():',
      'when [left arrow] key pressed → def when_left_arrow_key_pressed():',
      'glide (1) secs to x: (-150) y: (-70) → sprite.glide(1, -150, -70)',
      'go to x: (0) y: (60) → sprite.go_to(0, 60)',
      'switch costume to (pick random (1) to (2)) → sprite.switch_costume(random_int(1, 2))',
      'set [Delivered] to (0) → delivered = 0',
      'change [Delivered] by (1) → delivered += 1',
      'if <(Ready) = (1)> then → if ready == 1:',
      'if <(costume [name]) = (snowflake stamp)> then / else → if sprite.costume_name == "snowflake stamp": / else:',
      'say (Delivered!) for (1) seconds → sprite.say("Delivered!", 1)',
      'key [left arrow] pressed? → key_pressed("left arrow")',
      'wait until <not <key [left arrow] pressed?>> → while key_pressed("left arrow"): wait_a_frame()',
    ],
  },
}
