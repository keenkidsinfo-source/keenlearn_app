import type { GameDefinition } from './types'

// Moon Signal: broadcast and receive, a Listening gate, an ordered Step check.
// Solution: tests/fixtures/coding-games/moon-signal-solution.project.json
// (built by scripts/coding-games/build-games.mjs, which also checks taughtOpcodes).
//
// The Console plays a fixed signal (red, blue, green) with Listening = 0, then
// sets Listening = 1. Each beacon checks Step against its place in the signal.
// A wrong beacon resets Step to 1. The stretch adds a fourth flash (red again).

export const moonSignal: GameDefinition = {
  slug: 'moon-signal',
  title: 'Moon Signal',
  prompt: 'Click the Console. Does the red beacon blink?',
  starterUrl: '/scratch-starters/moon-signal-v1.sb3',
  coverUrl: '/images/coding/moon-signal-v1.svg',
  coverAlt: 'A moon station at night with a red circle beacon, a green triangle beacon and a blue square beacon above a control console.',
  spriteNames: ['Red Beacon', 'Green Beacon', 'Blue Beacon', 'Console'],
  backdropName: 'Moon Station',
  taughtOpcodes: [
    'control_if',
    'control_if_else',
    'control_wait',
    'control_wait_until',
    'data_changevariableby',
    'data_setvariableto',
    'event_broadcast',
    'event_whenbroadcastreceived',
    'event_whenflagclicked',
    'event_whenthisspriteclicked',
    'looks_say',
    'looks_sayforsecs',
    'looks_switchcostumeto',
    'operator_equals',
    'operator_gt',
    'operator_or',
  ],
  bands: {
    // G1-2: a simpler game that fits one ~50-minute class. Kids see these steps
    // (big text, read-aloud) and the teacher demos each one on the big screen.
    // Broadcasts only: the Console plays the signal, kids copy it by clicking
    // the beacons. No variables; a partner checks the order.
    'g1-2': {
      tagline: 'Watch the beacons blink, then click them in the same order!',
      description:
        'The Console sends a signal: the beacons blink one after another. Watch carefully, then click the beacons in the same order. A partner checks if you got it right.',
      minutes: 50,
      firstPlayableAfter: 3,
      stretchFrom: 8,
      steps: [
        {
          emoji: '🌙',
          title: 'Meet the moon station',
          text: 'Look at the stage. You can see the Console at the bottom and three beacons: a red circle, a green triangle and a blue square. They are all off. There is no code yet. Check: you can point to each beacon.',
          introduces: [],
        },
        {
          emoji: '🔴',
          title: 'Red learns to blink',
          text: 'Click Red Beacon. From Events, drag "when I receive [message1]". Open its menu, pick New message and type blink red. Snap "switch costume to (on)", "wait (0.5) seconds" and "switch costume to (off)" under it. Check: click the stack. The red beacon blinks.',
          tip: 'Clicking a stack runs it. It is a quick way to test.',
          introduces: ['event_whenbroadcastreceived', 'looks_switchcostumeto', 'control_wait'],
        },
        {
          emoji: '📡',
          title: 'The Console sends the signal',
          text: 'Click Console. Drag "when this sprite clicked". Snap "say (Watch the signal.)" and "broadcast [blink red]" under it. Check: click the Console. Does the red beacon blink?',
          introduces: ['event_whenthisspriteclicked', 'looks_say', 'event_broadcast'],
        },
        {
          emoji: '🔵',
          title: 'Blue joins in',
          text: 'Drag the red beacon\'s "when I receive [blink red]" stack onto Blue Beacon in the sprite list. Click Blue Beacon and pick New message: blink blue. On Console, snap "wait (1) seconds" and "broadcast [blink blue]" at the bottom. Check: click the Console. Red blinks, then blue.',
          introduces: [],
        },
        {
          emoji: '🟢',
          title: 'Green joins in',
          text: 'Copy the stack onto Green Beacon the same way and pick New message: blink green. On Console, snap "wait (1) seconds" and "broadcast [blink green]" at the bottom. Check: click the Console. Red, blue, then green.',
          introduces: [],
        },
        {
          emoji: '👆',
          title: 'Your turn!',
          text: 'On Console, snap "wait (1) seconds" and "say (Your turn!)" at the bottom. Click Red Beacon and make a new stack: "when this sprite clicked" and "broadcast [blink red]". Copy it onto Blue and Green and pick their own message. Check: click any beacon and it blinks.',
          introduces: [],
        },
        {
          emoji: '🎮',
          title: 'Play with a partner',
          text: 'Click the Console and watch the signal. When it says Your turn!, click the beacons in the same order. Your partner watches. Check: your partner says if your order matched the signal. Then swap!',
          introduces: [],
        },
        {
          emoji: '🌟',
          title: 'Bonus: a longer signal',
          text: 'On Console, after "broadcast [blink green]" and its wait, add "broadcast [blink red]" and another "wait (1) seconds" before "say (Your turn!)". Check: the signal is now red, blue, green, red. Can you still copy it?',
          introduces: [],
        },
      ],
    },
    // G3-4: kids read and build these steps themselves.
    'g3-4': {
      tagline: 'Send a signal with broadcasts, then check every click with Step.',
      description:
        'The Console broadcasts a signal and the beacons answer. A Listening variable blocks clicks while the signal plays, and a Step variable checks that the beacons are clicked in the right order.',
      minutes: 50,
      firstPlayableAfter: 3,
      stretchFrom: 16,
      steps: [
        {
          emoji: '🌙',
          title: 'Look around',
          text: 'Load the starter. There are four sprites: Red Beacon (circle), Green Beacon (triangle), Blue Beacon (square) and Console. Each beacon has two costumes, off and on. There are no blocks yet. Check: all three beacons are off.',
          introduces: [],
        },
        {
          emoji: '🔴',
          title: 'Make red blink',
          text: 'On Red Beacon, drag "when I receive [message1]" and make a New message called blink red. Under "when I receive [blink red]" snap "switch costume to (on)", "wait (0.5) seconds", "switch costume to (off)". Check: click the stack. The red beacon blinks once.',
          introduces: ['event_whenbroadcastreceived', 'looks_switchcostumeto', 'control_wait'],
        },
        {
          emoji: '📡',
          title: 'Send the first signal',
          text: 'On Console: "when this sprite clicked", then "say (Watch the signal.)", "broadcast [blink red]", "wait (1) seconds". Check: click the Console. Does the red beacon blink?',
          introduces: ['event_whenthisspriteclicked', 'looks_say', 'event_broadcast'],
        },
        {
          emoji: '🔵',
          title: 'Teach blue to blink',
          text: 'Drag Red\'s receive stack onto Blue Beacon in the sprite list. On Blue, change the message to a New message: blink blue. Check: click Blue\'s stack and the blue beacon blinks.',
          introduces: [],
        },
        {
          emoji: '📡',
          title: 'Two flashes',
          text: 'On Console, after the wait, snap "broadcast [blink blue]" and "wait (1) seconds". Check: clicking the Console blinks red, then blue.',
          introduces: [],
        },
        {
          emoji: '🔢',
          title: 'Listening and Step',
          text: 'Make variables Listening and Step (For all sprites). On Console, right under the hat, snap "set [Listening] to (0)" and "set [Step] to (1)". At the bottom, snap "say (Your turn!)" and "set [Listening] to (1)". Check: Listening is 0 during the signal and 1 after it.',
          introduces: ['data_setvariableto'],
        },
        {
          emoji: '🚩',
          title: 'Start quiet',
          text: 'On Console, new stack: "when green flag clicked", "set [Listening] to (0)", "set [Step] to (1)", "say (Click me to see the signal.)". Check: after the green flag, Listening is 0 and the Console asks to be clicked.',
          introduces: ['event_whenflagclicked'],
        },
        {
          emoji: '👆',
          title: 'Red answers only when listening',
          text: 'On Red Beacon: "when this sprite clicked", then "if < > then" with "(Listening) = (1)". Inside: "broadcast [blink red]". Check: red ignores clicks during the signal and blinks after it.',
          introduces: ['control_if', 'operator_equals'],
        },
        {
          emoji: '✅',
          title: 'Is it red\'s turn?',
          text: 'Inside the if, under the broadcast: "if < > then else" with "(Step) = (1)". Top part: "change [Step] by (1)". Check: watch, click red, and Step becomes 2.',
          introduces: ['control_if_else', 'data_changevariableby'],
        },
        {
          emoji: '🙈',
          title: 'Wrong order resets',
          text: 'Else part: "set [Step] to (1)" and "say (Try again! Watch the signal.) for (2) seconds". Check: click red twice in a row. The second click says Try again! and Step goes back to 1.',
          introduces: ['looks_sayforsecs'],
        },
        {
          emoji: '🔵',
          title: 'Blue is second',
          text: 'Drag Red\'s click stack onto Blue Beacon. On Blue change blink red to blink blue, and "(Step) = (1)" to "(Step) = (2)". Check: watch, click red then blue, and Step is 3.',
          introduces: [],
        },
        {
          emoji: '🔓',
          title: 'Open the station',
          text: 'On Console, at the bottom of the click stack: "wait until < >" with "(Step) > (2)", then "set [Listening] to (0)" and "say (Station open!)". Check: red then blue opens the station, and more clicks do nothing.',
          introduces: ['control_wait_until', 'operator_gt'],
        },
        {
          emoji: '🧹',
          title: 'Beacons start off',
          text: 'On Red Beacon and on Blue Beacon add "when green flag clicked" and "switch costume to (off)". Check: stop the game in the middle of a blink, click the green flag, and every beacon is off.',
          introduces: [],
        },
        {
          emoji: '🟢',
          title: 'Green joins',
          text: 'Drag each of Blue\'s three stacks onto Green Beacon. On Green, make a New message blink green and change "(Step) = (2)" to "(Step) = (3)". Check: click Green\'s receive stack and the triangle blinks.',
          introduces: [],
        },
        {
          emoji: '📡',
          title: 'Three-flash signal',
          text: 'On Console, after the blue wait, add "broadcast [blink green]" and "wait (1) seconds". Change "(Step) > (2)" to "(Step) > (3)". Check: the signal is red, blue, green, and only that order opens the station.',
          introduces: [],
        },
        {
          emoji: '🌟',
          title: 'Challenge: a longer signal',
          text: 'Compose a new signal. On Console, after the green wait, add "broadcast [blink red]" and "wait (1) seconds", and change the check to "(Step) > (4)". Check: the Console now flashes red, blue, green, red.',
          introduces: [],
        },
        {
          emoji: '🧠',
          title: 'Challenge: red has two turns',
          text: 'Red is now the 1st and the 4th flash. On Red Beacon, replace "(Step) = (1)" with "< > or < >" holding "(Step) = (1)" and "(Step) = (4)". Check: red, blue, green, red opens the station. Then make up your own order and change the Step numbers to match.',
          introduces: ['operator_or'],
        },
        {
          emoji: '⚡',
          title: 'Challenge: a faster signal',
          text: 'On Console, change every "wait (1) seconds" in the signal to "wait (0.6) seconds". Check: the signal flashes faster. Is it harder to remember? Find the fastest speed you can still copy.',
          introduces: [],
        },
        {
          emoji: '🏅',
          title: 'Challenge: count your wins',
          text: 'Make a Variable called Wins. On Console, under "say (Station open!)", snap "change [Wins] by (1)". Click the Console to play another round. Check: Wins goes up by 1 every time you open the station.',
          introduces: [],
        },
        {
          emoji: '🧩',
          title: 'Challenge: a five-flash signal',
          text: 'Add blue as the 5th flash. On Console, add "broadcast [blink blue]" and "wait (0.6) seconds" after the last red, and change the check to "(Step) > (5)". On Blue Beacon, use "< > or < >" holding "(Step) = (2)" and "(Step) = (5)". Check: red, blue, green, red, blue opens the station.',
          introduces: [],
        },
      ],
    },
  },
  teacher: {
    cue: 'Click the Console. Does the red beacon blink?',
    likelyMistake: 'The message name is different on the two sides (for example "blink red" on the Console and "Blink Red" on the beacon), so the beacon never hears it.',
    fix: 'Make each message once with New message, then always pick it from the menu instead of typing it again.',
    pythonMapping: [
      'when green flag clicked → # When the green flag is clicked / def when_green_flag_clicked():',
      'when this sprite clicked → def when_this_sprite_clicked():',
      'when I receive [blink red] → def when_i_receive_blink_red():',
      'broadcast [blink red] → broadcast("blink red")',
      'switch costume to (on) → sprite.switch_costume("on")',
      'wait (1) seconds → wait(1)',
      'wait until <(Step) > (4)> → while not step > 4: wait_a_frame()',
      'set [Step] to (1) → step = 1',
      'change [Step] by (1) → step += 1',
      'if <(Listening) = (1)> then → if listening == 1:',
      'if <(Step) = (1)> then / else → if step == 1: / else:',
      'say (Try again! Watch the signal.) for (2) seconds → sprite.say("Try again! Watch the signal.", 2)',
    ],
  },
}
