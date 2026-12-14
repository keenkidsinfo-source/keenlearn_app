import type { GameDefinition } from './types'

// Rooftop Drop (Week 15): forever + bounce, a key event, repeat, touching,
// a broadcast that moves the chimney, and a win/lose made of two variables.
// It replaced Parcel Post, which was a calm sorting quiz, with a timing game.
// Solution: tests/fixtures/coding-games/rooftop-drop-solution.project.json
// (built by scripts/coding-games/build-games.mjs, which also checks taughtOpcodes).
//
// The Parcel's "when space key pressed" script is not restarted by another
// press while it runs, so one parcel falls at a time with no lock variable.
// "Parcels > 0 and Delivered < 5" stops the drops when you run out or win.

export const rooftopDrop: GameDefinition = {
  slug: 'rooftop-drop',
  replaces: 'parcel-post',
  title: 'Rooftop Drop',
  prompt: 'Press space when the plane is over the chimney. Does the parcel drop in?',
  starterUrl: '/scratch-starters/rooftop-drop-v1.sb3',
  coverUrl: '/images/coding/rooftop-drop-v1.svg',
  coverAlt: 'A little red mail plane flies over snowy rooftops at night, above a brick chimney.',
  spriteNames: ['Parcel', 'Chimney', 'Plane'],
  backdropName: 'Snowy Rooftops',
  taughtOpcodes: [
    'control_forever',
    'control_if',
    'control_if_else',
    'control_repeat',
    'control_wait',
    'data_changevariableby',
    'data_setvariableto',
    'event_broadcast',
    'event_whenbroadcastreceived',
    'event_whenflagclicked',
    'event_whenkeypressed',
    'looks_hide',
    'looks_say',
    'looks_sayforsecs',
    'looks_show',
    'motion_changeyby',
    'motion_goto',
    'motion_gotoxy',
    'motion_ifonedgebounce',
    'motion_movesteps',
    'operator_and',
    'operator_equals',
    'operator_gt',
    'operator_lt',
    'operator_random',
    'sensing_touchingobject',
  ],
  bands: {
    // G1-2: one ~50-minute class. Kids see these steps in large type and the
    // teacher demos each one on the big screen. No parcel limit, no win check.
    'g1-2': {
      tagline: 'Fly the mail plane and drop parcels down the chimneys!',
      description:
        'The mail plane flies back and forth over the snowy roofs. Press space to drop a parcel. If it lands in the chimney, you score, and the chimney moves to a new house.',
      minutes: 50,
      firstPlayableAfter: 3,
      stretchFrom: 9,
      steps: [
        {
          emoji: '🌙',
          title: 'Meet the rooftops',
          text: 'Look at the stage. The red Mail Plane is in the sky. The brick Chimney is on the roof. The Parcel is hiding: it only shows up when you drop it. There is no code yet. Check: you can point to the plane and the chimney.',
          introduces: [],
        },
        {
          emoji: '✈️',
          title: 'Fly, plane, fly',
          text: 'Click the Plane sprite. Drag "when green flag clicked" from Events. Snap "go to x: (-160) y: (140)" under it. From Control, snap "forever" under that. Put "move (5) steps" and "if on edge, bounce" from Motion inside the forever. Check: click the green flag. The plane flies back and forth!',
          tip: 'Both blocks go INSIDE the forever, one under the other.',
          introduces: ['event_whenflagclicked', 'motion_gotoxy', 'control_forever', 'motion_movesteps', 'motion_ifonedgebounce'],
        },
        {
          emoji: '📦',
          title: 'Drop a parcel',
          text: 'Click the Parcel sprite. Drag "when [space] key pressed". Snap "go to (Plane)" under it (pick Plane in the menu), then "show". From Control, snap "repeat (20)" and put "change y by (-10)" inside it. Check: click the flag, then press space. A parcel falls from the plane!',
          tip: 'If space does nothing, click the stage once first.',
          introduces: ['event_whenkeypressed', 'motion_goto', 'looks_show', 'control_repeat', 'motion_changeyby'],
        },
        {
          emoji: '🫥',
          title: 'Hide it again',
          text: 'Under the repeat (not inside it), snap "hide". Make a new stack on Parcel: "when green flag clicked" with "hide" under it. Check: the parcel falls, then disappears. Press space again for a new one.',
          introduces: ['looks_hide'],
        },
        {
          emoji: '🔢',
          title: 'Count the deliveries',
          text: 'Go to Variables and click Make a Variable. Name it Delivered. Snap "set [Delivered] to (0)" under the Parcel\'s "when green flag clicked". Check: click the green flag. The Delivered box shows 0.',
          introduces: ['data_setvariableto'],
        },
        {
          emoji: '🎯',
          title: 'Into the chimney?',
          text: 'From Control, snap "if < > then" between the repeat and the hide. Put "touching (Chimney)?" from Sensing in its hole (pick Chimney). Inside the if, snap "change [Delivered] by (1)" and "say (Delivered!) for (1) seconds". Check: drop a parcel right over the chimney. It says Delivered! and Delivered goes up by 1.',
          tip: 'Watch the plane. Press space just as it flies over the chimney.',
          introduces: ['control_if', 'sensing_touchingobject', 'data_changevariableby', 'looks_sayforsecs'],
        },
        {
          emoji: '🏠',
          title: 'A new chimney',
          text: 'Inside the if, under the say block, snap "broadcast [new chimney]" (pick New message and type new chimney). Click the Chimney sprite. Drag "when I receive [new chimney]" and snap "go to x: (pick random (-180) to (180)) y: (-50)" under it. Check: after every good drop, the chimney jumps to a new house.',
          introduces: ['event_broadcast', 'event_whenbroadcastreceived', 'operator_random'],
        },
        {
          emoji: '🎮',
          title: 'Play your game',
          text: 'Click the green flag. Watch the plane, and press space when it is over the chimney. Check: every parcel in the chimney adds 1 to Delivered. Can you get to 5?',
          introduces: [],
        },
        {
          emoji: '💨',
          title: 'Bonus: a faster plane',
          text: 'On Plane, change "move (5) steps" to "move (8) steps". Check: the plane zooms. Is it harder to hit the chimney now?',
          introduces: [],
        },
        {
          emoji: '🏁',
          title: 'Bonus: start in the middle',
          text: 'Click Chimney. Add "when green flag clicked" with "go to x: (0) y: (-50)" under it. Check: every new game starts with the chimney in the middle.',
          introduces: [],
        },
      ],
    },
    // G3-4: kids read and build these steps themselves.
    'g3-4': {
      tagline: 'Time your drops: 5 parcels down the chimneys before your 8 run out.',
      description:
        'A forever loop flies the mail plane. Space drops a parcel with a repeat loop, and a touching check decides hit or miss. A broadcast moves the chimney after every hit. Two variables make it a real game: deliver 5 before your 8 parcels run out.',
      minutes: 50,
      firstPlayableAfter: 3,
      stretchFrom: 12,
      steps: [
        {
          emoji: '🌙',
          title: 'Look around',
          text: 'Load the starter. There are three sprites: Parcel (hidden for now), Chimney and Plane. The Plane is set to "left-right" rotation, so it flips instead of flying upside down. There are no blocks yet. Check: you can find all three sprites in the sprite list.',
          introduces: [],
        },
        {
          emoji: '✈️',
          title: 'Fly the plane',
          text: 'On Plane: "when green flag clicked", then "go to x: (-160) y: (140)", then "forever" with "move (6) steps" and "if on edge, bounce" inside it. Check: click the green flag. The plane flies back and forth across the sky.',
          introduces: ['event_whenflagclicked', 'motion_gotoxy', 'control_forever', 'motion_movesteps', 'motion_ifonedgebounce'],
        },
        {
          emoji: '📦',
          title: 'Drop a parcel',
          text: 'On Parcel: "when [space] key pressed", then "go to (Plane)", "show", and "repeat (20)" with "change y by (-10)" inside. Check: press space. The parcel drops from wherever the plane is.',
          tip: '20 steps of 10 is 200. The plane flies at y 140, so the parcel lands at y -60, right on the roof.',
          introduces: ['event_whenkeypressed', 'motion_goto', 'looks_show', 'control_repeat', 'motion_changeyby'],
        },
        {
          emoji: '🫥',
          title: 'Hide until dropped',
          text: 'Snap "hide" under the repeat. Make a new Parcel stack: "when green flag clicked" then "hide". Check: the flag hides the parcel, and each drop disappears after it lands.',
          introduces: ['looks_hide'],
        },
        {
          emoji: '🔢',
          title: 'Make Delivered',
          text: 'Make a Variable called Delivered, For all sprites. Snap "set [Delivered] to (0)" under the Parcel\'s "when green flag clicked". Check: the Delivered monitor shows 0 after the flag.',
          introduces: ['data_setvariableto'],
        },
        {
          emoji: '🎯',
          title: 'Hit or miss',
          text: 'Between the repeat and the hide, snap "if < > then else" with "touching (Chimney)?" in the hole. Top part: "change [Delivered] by (1)" and "say (Delivered!) for (1) seconds". Else part: "say (Missed!) for (1) seconds". Check: a drop over the chimney scores; a drop on the roof says Missed!',
          introduces: ['control_if_else', 'sensing_touchingobject', 'data_changevariableby', 'looks_sayforsecs'],
        },
        {
          emoji: '🏠',
          title: 'Move the chimney',
          text: 'In the top part, above the say block, snap "broadcast [new chimney]" (New message: new chimney). On Chimney: "when I receive [new chimney]", then "wait (1) seconds", then "go to x: (pick random (-180) to (180)) y: (-50)". Also give Chimney "when green flag clicked" with "go to x: (0) y: (-50)". Check: after each hit, the chimney waits a second and jumps to a new spot.',
          tip: 'The wait lets the parcel finish saying Delivered! before the chimney leaves.',
          introduces: ['event_broadcast', 'event_whenbroadcastreceived', 'control_wait', 'operator_random'],
        },
        {
          emoji: '📮',
          title: 'Only 8 parcels',
          text: 'Make a Variable called Parcels. Snap "set [Parcels] to (8)" in the Parcel\'s green flag stack. Wrap everything under "when [space] key pressed" in "if < > then" with "(Parcels) > (0)". Make "change [Parcels] by (-1)" the first block inside. Check: each drop uses one parcel. At 0, space does nothing.',
          introduces: ['control_if', 'operator_gt'],
        },
        {
          emoji: '🏆',
          title: 'Win at five',
          text: 'On Chimney, in the "when I receive [new chimney]" stack, wrap the go to in "if < > then else" with "(Delivered) = (5)". Top part: "say (All 5 parcels delivered!)". Move the go to block into the else part. Check: the 5th delivery makes the chimney say All 5 parcels delivered!',
          introduces: ['operator_equals', 'looks_say'],
        },
        {
          emoji: '🛑',
          title: 'Stop after the win',
          text: 'After a win, space still drops parcels. On Parcel, drag "< > and < >" into the if. Put "(Parcels) > (0)" on the left and "(Delivered) < (5)" on the right. Check: after the 5th delivery, space does nothing and Parcels stops going down.',
          introduces: ['operator_and', 'operator_lt'],
        },
        {
          emoji: '🧪',
          title: 'Try to break it',
          text: 'Click the green flag and play. Hold space down. Press space again while a parcel is falling. Use up all 8 parcels. Check: only one parcel falls at a time, Delivered goes up by 1 per hit, and the flag resets Delivered to 0 and Parcels to 8.',
          tip: 'Why does holding space only drop one parcel? A "when key pressed" script that is still running does not start again.',
          introduces: [],
        },
        {
          emoji: '🚀',
          title: 'Challenge: faster and faster',
          text: 'Make a Variable called Speed. On Plane, snap "set [Speed] to (6)" above the forever and drop the (Speed) reporter into "move (6) steps". On Chimney, snap "change [Speed] by (1)" at the top of the when I receive stack. Check: every hit makes the plane a little faster.',
          introduces: [],
        },
        {
          emoji: '📭',
          title: 'Challenge: out of parcels',
          text: 'In the Missed! (else) part, under the say block, snap "if < > then" with "(Parcels) = (0)" and put "say (Out of parcels! Click the flag.) for (2) seconds" inside. Check: missing with your last parcel shows the message.',
          introduces: [],
        },
        {
          emoji: '🌬️',
          title: 'Challenge: windy night',
          text: 'Inside the repeat, under "change y by (-10)", snap "change x by (2)". Check: parcels drift to the right as they fall. Now you have to drop a little early.',
          uses: ['motion_changexby'],
        },
        {
          emoji: '💥',
          title: 'Challenge: a happy puff',
          text: 'On Chimney, at the top of the when I receive stack, snap "change size by (20)". Under the wait, snap "change size by (-20)". In the Chimney\'s green flag stack, snap "set size to (100) %". Check: the chimney puffs up for a second after each hit.',
          uses: ['looks_changesizeby', 'looks_setsizeto'],
        },
        {
          emoji: '⏱️',
          title: 'Challenge: beat the clock',
          text: 'In the Parcel\'s green flag stack, snap "reset timer" from Sensing. On Chimney, replace the win message with "say (Hello!) for (3) seconds" and drop the round "(timer)" reporter into its hole. Check: when you win, the chimney shows how many seconds you took.',
          uses: ['sensing_resettimer', 'sensing_timer', 'looks_sayforsecs'],
        },
      ],
    },
  },
  teacher: {
    cue: 'Press space when the plane is over the chimney. Does the parcel drop in?',
    likelyMistake: 'Putting "if on edge, bounce" (or "move") under the forever instead of inside it, so the plane flies off the edge and stops.',
    fix: 'Drag both motion blocks into the mouth of the forever loop. Everything that should repeat goes inside.',
    pythonMapping: [
      'when green flag clicked → def when_green_flag_clicked():',
      'forever → while True:',
      'move (6) steps → sprite.move(6)',
      'if on edge, bounce → sprite.bounce_if_on_edge()',
      'when [space] key pressed → def when_space_key_pressed():',
      'go to (Plane) → sprite.go_to_sprite("Plane")',
      'repeat (20) / change y by (-10) → for i in range(20): sprite.change_y(-10)',
      'touching (Chimney)? → sprite.touching("Chimney")',
      'if <(Parcels) > (0)> and <(Delivered) < (5)> → if parcels > 0 and delivered < 5:',
      'broadcast [new chimney] → broadcast("new chimney")',
      'when I receive [new chimney] → def when_i_receive_new_chimney():',
    ],
  },
}
