import type { GameDefinition } from './types'

// Lantern Lookout: click events, costume feedback, a Score variable, random position.
// Solution: tests/fixtures/coding-games/lantern-lookout-solution.project.json
// (built by scripts/coding-games/build-games.mjs, which also checks taughtOpcodes).

export const lanternLookout: GameDefinition = {
  slug: 'lantern-lookout',
  title: 'Lantern Lookout',
  prompt: 'Click the lantern. Does it glow?',
  starterUrl: '/scratch-starters/lantern-lookout-v1.sb3',
  coverUrl: '/images/coding/lantern-lookout-v1.svg',
  coverAlt: 'A dark lantern hangs over a town square at dusk, with little houses and a fountain.',
  spriteNames: ['Lantern'],
  backdropName: 'Town Square',
  taughtOpcodes: [
    'control_if',
    'control_if_else',
    'control_wait',
    'data_changevariableby',
    'data_setvariableto',
    'event_whenflagclicked',
    'event_whenthisspriteclicked',
    'looks_cleargraphiceffects',
    'looks_say',
    'looks_seteffectto',
    'looks_switchcostumeto',
    'motion_gotoxy',
    'operator_gt',
    'operator_lt',
    'operator_random',
  ],
  bands: {
    // G1-2: a simpler game that fits one ~50-minute class. Kids see these steps
    // (big text, read-aloud) and the teacher demos each one on the big screen.
    // No if blocks: click, glow, hop, count.
    'g1-2': {
      tagline: 'Click the lantern to light it. How many can you light?',
      description:
        'A lantern hangs over the town square. Click it and it glows, scores a point, then hops to a new spot. Light it again and again to make your score go up.',
      minutes: 50,
      firstPlayableAfter: 2,
      stretchFrom: 8,
      steps: [
        {
          emoji: '🏮',
          title: 'Meet the lantern',
          text: 'Look at the stage. You can see the Town Square and one dark Lantern. There is no code yet. You will build it! Check: you can see the dark lantern above the fountain.',
          tip: 'If you see the Scratch cat, ask your teacher to reload the page.',
          introduces: [],
        },
        {
          emoji: '✨',
          title: 'Click to glow',
          text: 'Click the Lantern sprite under the stage. From Events, drag "when this sprite clicked" into the code area. From Looks, snap "switch costume to (lit)" under it. Check: click the lantern. Does it glow?',
          tip: 'Pick lit from the little menu on the switch costume block.',
          introduces: ['event_whenthisspriteclicked', 'looks_switchcostumeto'],
        },
        {
          emoji: '🌑',
          title: 'Glow, then dark',
          text: 'From Control, snap "wait (0.5) seconds" under "switch costume to (lit)". Then snap another "switch costume to (dark)" under the wait. Check: click the lantern. It glows, then goes dark.',
          introduces: ['control_wait'],
        },
        {
          emoji: '🎲',
          title: 'Hop to a new spot',
          text: 'From Motion, snap "go to x: (0) y: (0)" at the bottom. From Operators, drop "pick random (-190) to (190)" into the x hole. Drop "pick random (-120) to (130)" into the y hole. Check: click the lantern. It hops to a new place.',
          tip: 'Type the minus sign before 190 and 120.',
          introduces: ['motion_gotoxy', 'operator_random'],
        },
        {
          emoji: '🚩',
          title: 'Start fresh',
          text: 'Make a new stack. From Events, drag "when green flag clicked". Snap "switch costume to (dark)" and "go to x: (0) y: (20)" under it. Check: click the green flag. The lantern goes back to the middle.',
          introduces: ['event_whenflagclicked'],
        },
        {
          emoji: '🔢',
          title: 'Keep score',
          text: 'Go to Variables and click Make a Variable. Name it Score. Snap "set [Score] to (0)" under "when green flag clicked". Snap "change [Score] by (1)" under "wait (0.5) seconds". Check: click the lantern 3 times. Score shows 3.',
          introduces: ['data_setvariableto', 'data_changevariableby'],
        },
        {
          emoji: '🎮',
          title: 'Play your game',
          text: 'Click the green flag. Light the lantern 5 times. Count out loud! Then click the green flag again. Check: Score goes up by 1 each time, and the green flag sets it back to 0.',
          introduces: [],
        },
        {
          emoji: '🌟',
          title: 'Bonus: a brighter glow',
          text: 'Under "switch costume to (lit)", snap "set [brightness] effect to (40)" from Looks. Under "switch costume to (dark)", snap "clear graphic effects". Check: the lit lantern shines extra bright.',
          introduces: ['looks_seteffectto', 'looks_cleargraphiceffects'],
        },
      ],
    },
    // G3-4: kids read and build these steps themselves.
    'g3-4': {
      tagline: 'Light the lantern five times. Every glow is a point!',
      description:
        'Make a clicking game: the lantern glows when you click it, scores a point, then hops to a random spot. Five lights wins, and the game stops counting after the win.',
      minutes: 50,
      firstPlayableAfter: 2,
      stretchFrom: 13,
      steps: [
        {
          emoji: '🏮',
          title: 'Look around',
          text: 'Load the starter. Click the Lantern sprite, then open the Costumes tab. It has two costumes: dark and lit. Go back to the Code tab. There are no blocks yet. Check: you can see the dark lantern over the Town Square.',
          introduces: [],
        },
        {
          emoji: '✨',
          title: 'Click to glow',
          text: 'On Lantern, drag "when this sprite clicked" from Events. Snap "switch costume to (lit)" from Looks under it. Check: click the lantern. Does it glow?',
          introduces: ['event_whenthisspriteclicked', 'looks_switchcostumeto'],
        },
        {
          emoji: '🌑',
          title: 'Glow, then dark',
          text: 'Under "switch costume to (lit)", snap "wait (0.5) seconds", then "switch costume to (dark)". Check: click the lantern. It glows for half a second, then goes dark.',
          introduces: ['control_wait'],
        },
        {
          emoji: '🚩',
          title: 'Reset with the green flag',
          text: 'New stack on Lantern: "when green flag clicked", then "switch costume to (dark)", then "go to x: (0) y: (20)". Check: drag the lantern somewhere else, click the green flag, and it comes back dark to the middle.',
          introduces: ['event_whenflagclicked', 'motion_gotoxy'],
        },
        {
          emoji: '🔢',
          title: 'Make a Score',
          text: 'In Variables, click Make a Variable, name it Score, For all sprites. Snap "set [Score] to (0)" directly under "when green flag clicked". Check: click the green flag. The Score monitor shows 0.',
          introduces: ['data_setvariableto'],
        },
        {
          emoji: '➕',
          title: 'Count each glow',
          text: 'In the click stack, put "change [Score] by (1)" between "wait (0.5) seconds" and "switch costume to (dark)". Check: click three times slowly and Score is 3. Now double-click fast: Score only goes up by 1.',
          tip: 'Scratch starts a click script over when you click again. With the point after the wait, a double-click restarts the wait instead of scoring twice.',
          introduces: ['data_changevariableby'],
        },
        {
          emoji: '🎲',
          title: 'Hop to a random spot',
          text: 'At the bottom of the click stack, snap "go to x: (0) y: (0)". Put "pick random (-190) to (190)" in x and "pick random (-120) to (130)" in y. Check: each click sends the lantern to a new place.',
          introduces: ['operator_random'],
        },
        {
          emoji: '🔍',
          title: 'Test the edges',
          text: 'Click the lantern ten times and watch where it lands. The stage is 480 wide and 360 tall, so x from -190 to 190 and y from -120 to 130 keep the whole lantern on the stage. Check: the lantern never pokes off the edge of the stage.',
          introduces: [],
        },
        {
          emoji: '🏆',
          title: 'Check for a win',
          text: 'Under "change [Score] by (1)", snap "if < > then else". Put "(Score) > (4)" in the hole. In the top part, snap "say (All five windows are lit!)". Check: on the fifth light the lantern says All five windows are lit!',
          introduces: ['control_if_else', 'operator_gt', 'looks_say'],
        },
        {
          emoji: '↘️',
          title: 'Only hop if you have not won',
          text: 'Drag "switch costume to (dark)" and the go to block (they come together) into the else part. Check: lanterns 1 to 4 go dark and hop. Lantern 5 stays lit.',
          introduces: [],
        },
        {
          emoji: '🛑',
          title: 'Stop scoring after the win',
          text: 'Drag "if < > then" under "when this sprite clicked" so it wraps everything in the click stack. Put "(Score) < (5)" in the hole. Check: after the win, more clicks do nothing and Score stays 5.',
          introduces: ['control_if', 'operator_lt'],
        },
        {
          emoji: '🧪',
          title: 'Play the whole game',
          text: 'Click the green flag. Light five lanterns. Click the lit lantern a few more times. Click the green flag again. Check: Score goes 0 to 5, stops at 5, and the flag resets it to 0 with a dark lantern in the middle.',
          introduces: [],
        },
        {
          emoji: '🌟',
          title: 'Challenge: a brighter glow',
          text: 'Under "switch costume to (lit)", snap "set [brightness] effect to (40)". Change the wait to "wait (1) seconds". Check: the lit lantern shines brighter and lingers for a whole second.',
          introduces: ['looks_seteffectto'],
        },
        {
          emoji: '🌙',
          title: 'Challenge: back to normal',
          text: 'In the else part, under "switch costume to (dark)", snap "clear graphic effects". Check: each new lantern starts at normal brightness. Try other numbers for the brightness and the wait and pick your favorite.',
          introduces: ['looks_cleargraphiceffects'],
        },
        {
          emoji: '🔎',
          title: 'Challenge: a shrinking lantern',
          text: 'In the else part, under the go to block, snap "change size by (-10)". In the green flag stack, snap "set size to (100) %". Check: the lantern gets smaller after every hop, so it is harder to click, and the green flag makes it big again.',
          uses: ['looks_changesizeby', 'looks_setsizeto'],
        },
        {
          emoji: '⏱️',
          title: 'Challenge: beat the clock',
          text: 'In the green flag stack, snap "reset timer" from Sensing. In the top part of the win check, above "say (All five windows are lit!)", snap "say (Hello!) for (3) seconds" and drop the round "(timer)" reporter into its hole. Check: when you win, the lantern shows how many seconds you took. Play again and try to beat it.',
          uses: ['sensing_resettimer', 'sensing_timer', 'looks_sayforsecs'],
        },
        {
          emoji: '🔟',
          title: 'Challenge: ten to win',
          text: 'Make the game longer. Change "(Score) > (4)" to "(Score) > (9)" and "(Score) < (5)" to "(Score) < (10)". Change the message to say (All ten windows are lit!). Check: you need ten lanterns to win now, and the eleventh click does nothing.',
          introduces: [],
        },
      ],
    },
  },
  teacher: {
    cue: 'Click the lantern. Does it glow?',
    likelyMistake: 'The two costume blocks are snapped together with no wait between them, so the lantern goes lit and dark too fast to see.',
    fix: 'Put "wait (0.5) seconds" between "switch costume to (lit)" and "switch costume to (dark)".',
    pythonMapping: [
      'when green flag clicked → # When the green flag is clicked / def when_green_flag_clicked():',
      'when this sprite clicked → def when_this_sprite_clicked():',
      'switch costume to (lit) → sprite.switch_costume("lit")',
      'wait (0.5) seconds → wait(0.5)',
      'set [Score] to (0) → score = 0',
      'change [Score] by (1) → score += 1',
      'go to x: (0) y: (20) → sprite.go_to(0, 20)',
      'pick random (-190) to (190) → random_int(-190, 190)',
      'if <(Score) < (5)> then → if score < 5:',
      'if <(Score) > (4)> then / else → if score > 4: / else:',
      'say (All five windows are lit!) → sprite.say("All five windows are lit!")',
    ],
  },
}
