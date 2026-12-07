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
    // G1-2: teacher demo script. The step panel is hidden for G1-2; the teacher
    // shows each action on the big screen and kids copy one to three blocks.
    'g1-2': {
      tagline: 'Click the lantern to light it. Light it five times to win!',
      description:
        'A lantern pops up around the town square. Click it to make it glow and score a point. Then it goes dark and hops to a new spot. Light it five times to win.',
      firstPlayableAfter: 2,
      stretchFrom: 10,
      steps: [
        {
          emoji: '🏮',
          title: 'Meet the lantern',
          text: 'Load the starter. You will see the Town Square and one dark Lantern in the middle. There is no code yet. Building the code is our job today. Check: everyone can see the dark lantern above the fountain.',
          tip: 'If a kid sees the Scratch cat, they opened a new project. Reload the page to get the starter.',
          introduces: [],
        },
        {
          emoji: '✨',
          title: 'Click to glow',
          text: 'Click the Lantern sprite. From Events, drag "when this sprite clicked" into the code area. From Looks, snap "switch costume to (lit)" under it. Check: click the lantern. Does it glow?',
          tip: 'Pick lit from the little menu on the switch costume block.',
          introduces: ['event_whenthisspriteclicked', 'looks_switchcostumeto'],
        },
        {
          emoji: '🌑',
          title: 'Glow, then dark',
          text: 'Still on Lantern. Under "switch costume to (lit)", snap "wait (0.5) seconds" from Control. Under that, snap another "switch costume to (dark)". Check: click the lantern. It glows for a moment, then goes dark.',
          introduces: ['control_wait'],
        },
        {
          emoji: '🚩',
          title: 'Start fresh',
          text: 'Still on Lantern. Start a new stack with "when green flag clicked". Snap "switch costume to (dark)" and "go to x: (0) y: (20)" under it. Check: click the green flag. The lantern is dark and back in the middle.',
          introduces: ['event_whenflagclicked', 'motion_gotoxy'],
        },
        {
          emoji: '🔢',
          title: 'Make a Score',
          text: 'Go to Variables and click Make a Variable. Name it Score and keep For all sprites. Snap "set [Score] to (0)" right under "when green flag clicked". Check: click the green flag. The Score box on the stage shows 0.',
          introduces: ['data_setvariableto'],
        },
        {
          emoji: '➕',
          title: 'One point per glow',
          text: 'In the click stack, snap "change [Score] by (1)" right under "wait (0.5) seconds", above the dark costume. Check: click the lantern three times, slowly. Score shows 3.',
          tip: 'Why after the wait? A fast double-click starts the script over, so the point is only counted once.',
          introduces: ['data_changevariableby'],
        },
        {
          emoji: '🎲',
          title: 'Hop to a new spot',
          text: 'At the bottom of the click stack, snap "go to x: (0) y: (0)". Drop "pick random (-190) to (190)" into the x hole and "pick random (-120) to (130)" into the y hole. Check: click the lantern. It goes dark and hops somewhere new, always on the stage.',
          introduces: ['operator_random'],
        },
        {
          emoji: '🏆',
          title: 'Five to win',
          text: 'Drag "if < > then else" under "change [Score] by (1)". In its hole put "(Score) > (4)". In the top part, snap "say (All five windows are lit!)". Drag "switch costume to (dark)" and the go to block into the else part. Check: light the lantern five times. It stays lit and says All five windows are lit!',
          tip: 'We check Score > 4, not Score = 5. It means the same thing here, and it is the habit we used for Feast and Ski.',
          introduces: ['control_if_else', 'operator_gt', 'looks_say'],
        },
        {
          emoji: '🛑',
          title: 'No points after the win',
          text: 'Drag "if < > then" right under "when this sprite clicked" so it wraps the whole click stack. In its hole put "(Score) < (5)". Check: after you win, click the lantern again. Score stays at 5. Click the green flag to play again.',
          introduces: ['control_if', 'operator_lt'],
        },
        {
          emoji: '🌟',
          title: 'Stretch: make the glow linger',
          text: 'Under "switch costume to (lit)", snap "set [brightness] effect to (40)" and change the wait to "wait (1) seconds". In the else part, under "switch costume to (dark)", snap "clear graphic effects". Check: the lantern shines brighter and stays lit for a whole second.',
          introduces: ['looks_seteffectto', 'looks_cleargraphiceffects'],
        },
      ],
    },
    // G3-4: kids read and build these steps themselves.
    'g3-4': {
      tagline: 'Light the lantern five times. Every glow is a point!',
      description:
        'Make a clicking game: the lantern glows when you click it, scores a point, then hops to a random spot. Five lights wins, and the game stops counting after the win.',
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
          title: 'Stretch: a brighter glow',
          text: 'Under "switch costume to (lit)", snap "set [brightness] effect to (40)". Change the wait to "wait (1) seconds". Check: the lit lantern shines brighter and lingers for a whole second.',
          introduces: ['looks_seteffectto'],
        },
        {
          emoji: '🌙',
          title: 'Stretch: back to normal',
          text: 'In the else part, under "switch costume to (dark)", snap "clear graphic effects". Check: each new lantern starts at normal brightness. Try other numbers for the brightness and the wait and pick your favorite.',
          introduces: ['looks_cleargraphiceffects'],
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
