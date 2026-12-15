import type { SchoolVariant } from './types'

// Mabel Mattos's own versions of Rooftop Drop (Week 15). The lesson row, the
// week and the dashboard card stay Rooftop Drop's; Mattos students and
// teachers get these steps instead (src/lib/coding/games/variants.ts).
//
// G1-2 (about 70 minutes, a little harder than the 50-minute base): the same
// starter and sprites, plus if/else for Missed!, a Speed variable that each
// delivery turns up, and a plane that flies "repeat until Delivered = 5" and
// then says You win!.
// Solution: tests/fixtures/coding-games/rooftop-drop-mattos-g12-solution.project.json
//
// G3-4 "Storm Night" (about 60 minutes, much harder): its own starter with a
// Wind Sock. Calibrated on what Mattos G3-4 already practiced (Weeks 1-14):
// variables, lives, countdowns, key polling, repeat until and/or conditions
// are solid; clones (core once, W5), broadcast and game-state variables are
// the stretch. Arrow keys steer the plane, space makes a Parcel CLONE that
// falls and drifts with the Wind, a broadcast starts the wind and the clock,
// and a referee loop ends the game on 10 deliveries, 0 lives or 0 seconds.
// Solution: tests/fixtures/coding-games/rooftop-drop-mattos-g34-solution.project.json
//
// build-games.mjs reads the two taughtOpcodes arrays below in order: G1-2 first, then G3-4.

export const rooftopDropMattos: SchoolVariant = {
  id: 'rooftop-drop-mattos',
  school: 'mattos',
  base: 'rooftop-drop',
  bands: {
    'g1-2': {
      tagline: 'Fly the mail plane, drop parcels down the chimneys, and win at 5!',
      description:
        'The mail plane flies back and forth over the snowy roofs. Press space to drop a parcel: in the chimney it scores, on the roof it says Missed!. Every delivery makes the plane faster, and 5 deliveries wins the game.',
      minutes: 70,
      firstPlayableAfter: 3,
      stretchFrom: 14,
      taughtOpcodes: [
        'control_if_else',
        'control_repeat',
        'control_repeat_until',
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
        'operator_equals',
        'operator_random',
        'sensing_touchingobject',
      ],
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
          text: 'Click the Plane sprite. Drag "when green flag clicked" from Events. Snap "go to x: (-160) y: (140)" under it. From Control, snap "repeat until < >" under that and leave its hole empty for now. Put "move (5) steps" and "if on edge, bounce" from Motion inside it. Check: click the green flag. The plane flies back and forth!',
          tip: 'An empty "repeat until" keeps going, like forever. In step 12 you fill the hole so the plane knows when to stop.',
          introduces: ['event_whenflagclicked', 'motion_gotoxy', 'control_repeat_until', 'motion_movesteps', 'motion_ifonedgebounce'],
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
          text: 'Go to Variables and click Make a Variable. Name it Delivered. Click the Plane. Snap "set [Delivered] to (0)" right under the Plane\'s "when green flag clicked", above the go to. Check: click the green flag. The Delivered box shows 0.',
          tip: 'It goes on the Plane because the Plane will check Delivered to know when you win.',
          introduces: ['data_setvariableto'],
        },
        {
          emoji: '🎯',
          title: 'In or missed?',
          text: 'Click the Parcel. From Control, snap "if < > then else" between the repeat and the hide. Put "touching (Chimney)?" from Sensing in its hole. In the top part, snap "change [Delivered] by (1)" and "say (Delivered!) for (1) seconds". In the else part, snap "say (Missed!) for (1) seconds". Check: a drop in the chimney says Delivered! and adds 1. A drop on the roof says Missed!',
          tip: 'Watch the plane. Press space just as it flies over the chimney.',
          introduces: ['control_if_else', 'sensing_touchingobject', 'data_changevariableby', 'looks_sayforsecs'],
        },
        {
          emoji: '🏠',
          title: 'A new chimney',
          text: 'In the top part, under the say block, snap "broadcast [new chimney]" (pick New message and type new chimney). Click the Chimney sprite. Drag "when I receive [new chimney]" and snap "go to x: (pick random (-180) to (180)) y: (-50)" under it. Check: after every good drop, the chimney jumps to a new house.',
          introduces: ['event_broadcast', 'event_whenbroadcastreceived', 'operator_random'],
        },
        {
          emoji: '🎮',
          title: 'Play your game',
          text: 'Click the green flag. Watch the plane, and press space when it is over the chimney. Check: every parcel in the chimney adds 1 to Delivered, and every miss says Missed!.',
          introduces: [],
        },
        {
          emoji: '🏁',
          title: 'Start in the middle',
          text: 'Click Chimney. Add "when green flag clicked" with "go to x: (0) y: (-50)" under it. Check: every new game starts with the chimney in the middle.',
          introduces: [],
        },
        {
          emoji: '⚡',
          title: 'A Speed variable',
          text: 'Make a Variable called Speed. Click the Plane. Under "set [Delivered] to (0)", snap "set [Speed] to (5)". Drag the round (Speed) block into the hole of "move (5) steps". Check: click the flag. The plane flies the same as before, but now Speed is in charge.',
          introduces: [],
        },
        {
          emoji: '🚀',
          title: 'Faster and faster',
          text: 'Still on the Plane, drag "when I receive [new chimney]" and snap "change [Speed] by (1)" under it. Check: every delivery makes the plane a little faster. Watch the Speed box go up!',
          introduces: [],
        },
        {
          emoji: '🏆',
          title: 'Win at 5',
          text: 'On the Plane, put "(Delivered) = (5)" from Operators into the empty hole of "repeat until". Type 5 on the right side. Under the repeat until (not inside it), snap "say (You win!)". Check: on the 5th delivery the plane stops and says You win!',
          tip: 'Click the green flag to play again. The plane resets Delivered to 0 before it flies.',
          introduces: ['operator_equals', 'looks_say'],
        },
        {
          emoji: '🎮',
          title: 'Beat your game',
          text: 'Click the green flag and play to 5. Check: Delivered starts at 0, the plane gets faster after each delivery, misses say Missed!, and the plane says You win! at 5.',
          introduces: [],
        },
        {
          emoji: '🙏',
          title: 'Bonus: thank you!',
          text: 'Click Chimney. In the "when I receive [new chimney]" stack, snap "say (Thank you!) for (1) seconds" above the go to. Check: the chimney says Thank you! before it moves.',
          introduces: [],
        },
        {
          emoji: '💨',
          title: 'Bonus: super speed',
          text: 'On the Plane, change "set [Speed] to (5)" to "set [Speed] to (8)". Check: the game starts fast. Can you still win?',
          introduces: [],
        },
      ],
    },
    'g3-4': {
      tagline: 'Storm Night: steer the plane, beat the wind and deliver 10 parcels in 60 seconds.',
      description:
        'A harder Rooftop Drop. The arrow keys steer the plane. Space makes a clone of the Parcel, so several parcels can fall at once, and each one drifts with the wind. A broadcast starts the wind and the clock, and a referee loop ends the game: 10 deliveries wins; 0 lives or 0 seconds loses.',
      minutes: 60,
      firstPlayableAfter: 5,
      stretchFrom: 15,
      starterUrl: '/scratch-starters/rooftop-drop-mattos-g34-v1.sb3',
      spriteNames: ['Parcel', 'Chimney', 'Wind Sock', 'Plane'],
      taughtOpcodes: [
        'control_create_clone_of',
        'control_delete_this_clone',
        'control_if',
        'control_if_else',
        'control_repeat_until',
        'control_start_as_clone',
        'control_wait',
        'data_changevariableby',
        'data_setvariableto',
        'event_broadcast',
        'event_whenbroadcastreceived',
        'event_whenflagclicked',
        'event_whenkeypressed',
        'looks_hide',
        'looks_say',
        'looks_show',
        'looks_switchcostumeto',
        'motion_changexby',
        'motion_changeyby',
        'motion_goto',
        'motion_gotoxy',
        'motion_pointindirection',
        'motion_yposition',
        'operator_equals',
        'operator_gt',
        'operator_lt',
        'operator_or',
        'operator_random',
        'sensing_keypressed',
        'sensing_touchingobject',
      ],
      steps: [
        {
          emoji: '🌨️',
          title: 'Storm Night: look around',
          text: 'This is the hard version of Rooftop Drop. There are four sprites: Parcel (hidden), Chimney, Wind Sock and Plane. Click Wind Sock and open Costumes: calm, right and left. Check: you can find all four sprites and the three wind sock costumes.',
          tip: 'The Plane uses "left-right" rotation, so it flips instead of flying upside down.',
          introduces: [],
        },
        {
          emoji: '🧰',
          title: 'Set up the game',
          text: 'Make four variables, For all sprites: Delivered, Lives, Time and Playing. Untick Playing so its box hides. On Plane: "when green flag clicked", then "set [Delivered] to (0)", "set [Lives] to (3)", "set [Time] to (60)", "set [Playing] to (1)" and "go to x: (0) y: (140)". Check: the flag shows Delivered 0, Lives 3 and Time 60.',
          tip: 'Playing is 1 while the game runs and 0 when it is over. Other scripts will check it.',
          introduces: ['event_whenflagclicked', 'data_setvariableto', 'motion_gotoxy'],
        },
        {
          emoji: '🕹️',
          title: 'Steer the plane',
          text: 'Under the go to, snap "repeat until < >" and leave its hole empty for now. Inside it, snap "if < key [right arrow] pressed? > then" with "point in direction (90)" and "change x by (6)". Add a second if for "key [left arrow] pressed?" with "point in direction (-90)" and "change x by (-6)". Check: the arrow keys steer the plane and it faces the way it flies.',
          tip: 'An empty "repeat until" repeats like forever. In step 12 it gets the rules that end the game.',
          introduces: ['control_repeat_until', 'control_if', 'sensing_keypressed', 'motion_pointindirection', 'motion_changexby'],
        },
        {
          emoji: '🧬',
          title: 'Make a parcel clone',
          text: 'Still on Plane: "when [space] key pressed", then "if < > then" with "(Playing) = (1)" in the hole. Inside: "create clone of (Parcel)" from Control (pick Parcel), then "wait (0.5) seconds". Check: nothing shows yet. A clone is a copy of the Parcel, and the Parcel is hidden. Step 5 brings it to life.',
          tip: 'Why make the clone from the Plane? Clones run the same scripts as their sprite. If the Parcel made clones when space is pressed, every clone would make more clones too.',
          introduces: ['event_whenkeypressed', 'operator_equals', 'control_create_clone_of', 'control_wait'],
        },
        {
          emoji: '📦',
          title: 'Clones fall',
          text: 'On Parcel: "when green flag clicked" then "hide". New stack: "when I start as a clone", "go to (Plane)", "show", then "repeat until < < > or < > >" with "touching (Chimney)?" on the left and "(y position) < (-60)" on the right. Inside: "change y by (-8)". Under the loop: "delete this clone". Check: press space a few times. Several parcels can fall at once, and each one vanishes when it lands.',
          tip: 'Clones are born hidden, like their Parcel. That is why "show" comes first.',
          introduces: ['looks_hide', 'control_start_as_clone', 'motion_goto', 'looks_show', 'operator_or', 'sensing_touchingobject', 'operator_lt', 'motion_yposition', 'motion_changeyby', 'control_delete_this_clone'],
        },
        {
          emoji: '🎯',
          title: 'Hit or miss',
          text: 'Between the repeat until and "delete this clone", snap "if < > then else" with "touching (Chimney)?". Top part: "change [Delivered] by (1)". Else part: "change [Lives] by (-1)". Check: a parcel in the chimney adds 1 to Delivered; a parcel on the roof costs a life.',
          tip: 'Delete the clone in only one place, after the if/else, so each parcel counts once.',
          introduces: ['control_if_else', 'data_changevariableby'],
        },
        {
          emoji: '🏠',
          title: 'Move the chimney',
          text: 'In the top part, under the change, snap "broadcast [new chimney]" (New message). On Chimney: "when green flag clicked" then "go to x: (0) y: (-50)". New stack: "when I receive [new chimney]" then "go to x: (pick random (-180) to (180)) y: (-50)". Check: after each hit, the chimney jumps to a new house.',
          introduces: ['event_broadcast', 'event_whenbroadcastreceived', 'operator_random'],
        },
        {
          emoji: '🌬️',
          title: 'Start the storm',
          text: 'Make a Variable called Wind. On Plane, snap "broadcast [start]" (New message) between the go to and the repeat until. On Wind Sock: "when I receive [start]", then "repeat until <(Playing) = (0)>" with "set [Wind] to (pick random (-2) to (2))" and "wait (3) seconds" inside. Check: after the flag, the Wind box changes every 3 seconds.',
          tip: 'The Plane resets every variable before it broadcasts start. That way the wind never reads last game\'s Playing.',
          introduces: [],
        },
        {
          emoji: '💨',
          title: 'The wind blows parcels',
          text: 'On Parcel, inside the clone\'s repeat until, under "change y by (-8)", snap "change x by ( )" and drop the round (Wind) block into it. Check: when Wind is 2, parcels drift right; when Wind is -2, they drift left. Aim a little upwind!',
          introduces: [],
        },
        {
          emoji: '🧦',
          title: 'Read the wind sock',
          text: 'On Wind Sock, under "set [Wind] to", snap "if < > then else" with "(Wind) > (0)": top part "switch costume to (right)". In the else part put another "if < > then else" with "(Wind) < (0)": "switch costume to (left)" on top and "switch costume to (calm)" in its else. Check: the sock always points the way the wind blows.',
          introduces: ['operator_gt', 'looks_switchcostumeto'],
        },
        {
          emoji: '⏱️',
          title: 'Countdown clock',
          text: 'On Chimney: "when I receive [start]", then "repeat until < < > or < > >" with "(Playing) = (0)" and "(Time) < (1)". Inside: "wait (1) seconds" and "change [Time] by (-1)". Check: Time counts down from 60 after the flag.',
          introduces: [],
        },
        {
          emoji: '⚖️',
          title: 'The referee',
          text: 'On Plane, fill the empty "repeat until" hole: "< < > or < > >" with "(Delivered) > (9)" on the left. On the right, put another "< > or < >" with "(Lives) < (1)" and "(Time) < (1)". Check: steering stops after 10 deliveries, after the last life, or when time runs out.',
          tip: 'Build the whole condition beside the script, test each part by clicking it, then drag it into the hole.',
          introduces: [],
        },
        {
          emoji: '🏁',
          title: 'Game over',
          text: 'Under the Plane\'s repeat until (not inside), snap "set [Playing] to (0)", then "if < > then else" with "(Delivered) > (9)". Top part: "say (All 10 delivered! You win!)". Else part: "say (Storm wins! Click the flag to try again.)". Check: the game ends with the right message, space stops dropping, and the wind and the clock stop.',
          introduces: ['looks_say'],
        },
        {
          emoji: '🧪',
          title: 'Test like a tester',
          text: 'Play three times: once to win, once losing all 3 lives, once letting Time reach 0. Then hold space down, and click the flag in the middle of a game. Check: one parcel per half second, each parcel counts once, every ending shows the right message, and the flag resets everything.',
          tip: 'Quick test: set Time to 10 to test the clock ending, then change it back to 60.',
          introduces: [],
        },
        {
          emoji: '❤️',
          title: 'Challenge: bonus life',
          text: 'On Chimney, in the "when I receive [new chimney]" stack, add "if <(Delivered) = (5)> then" with "change [Lives] by (1)" inside. Check: the 5th delivery gives you an extra life.',
          introduces: [],
        },
        {
          emoji: '🥇',
          title: 'Challenge: personal best',
          text: 'Make a Variable called Best. Do not reset it on the green flag. On Plane, under "set [Playing] to (0)", add "if <(Delivered) > (Best)> then" with "set [Best] to (Delivered)" inside. Check: Best keeps your top score from game to game.',
          introduces: [],
        },
        {
          emoji: '🌪️',
          title: 'Challenge: stronger storm',
          text: 'On Wind Sock, change the wind to "pick random (-3) to (3)" and the wait to "wait (2) seconds". Check: gusts are stronger and change faster. Can you still deliver 10?',
          introduces: [],
        },
        {
          emoji: '🙏',
          title: 'Challenge: thank you, plane!',
          text: 'On Chimney, at the top of the "when I receive [new chimney]" stack, snap "say (Thanks!) for (0.5) seconds". Check: each chimney thanks you before it moves to the next house.',
          uses: ['looks_sayforsecs'],
        },
      ],
    },
  },
  teacher: {
    cue: 'Grades 1–2: press space when the plane is over the chimney, and get to 5. Grades 3–4 (Storm Night): steer with the arrows, watch the wind sock, and deliver 10 before the storm wins.',
    likelyMistake:
      'Grades 3–4: putting "create clone of" in the Parcel\'s own space script (every clone hears space too, so parcels multiply), or forgetting "show" or "delete this clone". Grades 1–2: snapping "say (You win!)" inside the repeat until instead of under it.',
    fix:
      'Clones are made from the Plane; the Parcel only has "when I start as a clone". A clone starts hidden, so "show" comes first, and it is deleted once, after the hit-or-miss check. For Grades 1–2, drag the say block below the loop so it runs when the loop ends.',
    pythonMapping: [
      'when green flag clicked → def when_green_flag_clicked():',
      'repeat until <(Delivered) > (9) or …> → while not (delivered > 9 or …):',
      'key [right arrow] pressed? → key_pressed("right arrow")',
      'change x by (6) → sprite.change_x(6)',
      'when [space] key pressed → def when_space_key_pressed():',
      'create clone of (Parcel) → create_clone_of("Parcel")',
      'when I start as a clone → def when_i_start_as_a_clone():',
      'change x by (Wind) → sprite.change_x(wind)',
      'delete this clone → sprite.delete_this_clone()',
      'broadcast [start] → broadcast("start")',
      'G1-2: repeat until <(Delivered) = (5)> → while not delivered == 5:',
    ],
  },
}
