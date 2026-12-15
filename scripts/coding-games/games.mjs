// The winter games: stage, sprites, initial state and the teacher
// solution scripts. The starter is the same project with every script,
// variable and broadcast removed (kids build all of it; see the steps in
// src/lib/coding/games/<slug>.ts). No invisible helper scripts.
//
// The solution includes the optional stretch, so every step in the G3-4 list
// (stretch included) can be checked against it.

import * as art from './lib/art.mjs'
import {
  and, bounce, broadcast, changeVar, changeY, forever, goToSprite, hide, moveSteps, repeat, touching, clearEffects, costumeFrom, costumeName, eq, glide, goTo, gt, ifElse, ifThen,
  keyPressed, lt, not, or, random, say, sayFor, setEffect, setVar, show, switchCostume, v, wait,
  waitUntil, whenClicked, whenFlag, whenKey, whenReceive,
  changeX, pointDir, createCloneOf, whenCloneStarts, deleteClone, keyPressed as keyDown, repeatUntil, yPosition,
} from './lib/sb3.mjs'

// ── 1. Lantern Lookout ───────────────────────────────────────────────────────
// Click the lantern: it glows, then (after the wait) Score +1, and it goes dark
// and jumps somewhere new. The point is counted AFTER the wait on purpose:
// Scratch restarts a "when this sprite clicked" script on every click, so a
// fast double-click restarts the wait and still scores only once.
// "if Score < 5" stops scoring after the win (the lantern stays lit).
export const lanternLookout = {
  slug: 'lantern-lookout',
  prefix: 'll-',
  backdrop: { name: 'Town Square', svg: art.townSquare },
  variables: [{ name: 'Score', monitor: true }],
  messages: [],
  sprites: [
    {
      name: 'Lantern',
      costumes: [
        { name: 'dark', svg: art.lanternDark, cx: 48, cy: 54 },
        { name: 'lit', svg: art.lanternLit, cx: 48, cy: 54 },
      ],
      currentCostume: 0,
      x: 0, y: 20, size: 100, direction: 90, rotationStyle: "don't rotate", visible: true,
      scripts: [
        [whenFlag(),
          setVar('Score', 0),
          switchCostume('dark'),
          goTo(0, 20)],
        [whenClicked(),
          ifThen(lt(v('Score'), 5),
            switchCostume('lit'),
            setEffect('BRIGHTNESS', 40), // stretch
            wait(1), // 0.5 in the core build; the stretch makes the glow linger
            changeVar('Score', 1),
            ifElse(gt(v('Score'), 4),
              [say('All five windows are lit!')],
              [switchCostume('dark'),
                clearEffects(), // stretch
                goTo(random(-190, 190), random(-120, 130))]))],
      ],
    },
  ],
}

// ── Parcel Post (retired Week 15 game) ───────────────────────────────────────────────────────────
// Left arrow -> Snow bin, right arrow -> Star bin (stretch: down -> Moon bin).
// Ready = 1 only while a parcel waits on the counter, so a second key press,
// the other arrow, or a held key can never deliver (or score) one parcel twice.
// After the 4th delivery Ready stays 0, so nothing scores after the win.
const deliver = (key, x, y, stamp, stampCount) =>
  [whenKey(key),
    ifThen(eq(v('Ready'), 1),
      setVar('Ready', 0),
      glide(1, x, y),
      ifElse(eq(costumeName(), stamp),
        [changeVar('Delivered', 1), sayFor('Delivered!', 1)],
        [sayFor('Oops, check the stamp!', 2)]),
      ifElse(gt(v('Delivered'), 3),
        [say('All four parcels delivered!')],
        [goTo(0, 60),
          switchCostume(costumeFrom(random(1, stampCount), 'snowflake stamp')),
          waitUntil(not(keyPressed(key))),
          setVar('Ready', 1)]))]

export const parcelPost = {
  slug: 'parcel-post',
  prefix: 'pp-',
  backdrop: { name: 'Post Office', svg: art.postOffice },
  variables: [{ name: 'Delivered', monitor: true }, { name: 'Ready', monitor: false }],
  messages: [],
  sprites: [
    {
      name: 'Moon Bin',
      costumes: [{ name: 'moon bin', svg: art.moonBin, cx: 55, cy: 50 }],
      x: 0, y: -115, size: 100, direction: 90, rotationStyle: "don't rotate", visible: false,
      scripts: [[whenFlag(), show()]], // stretch
    },
    {
      name: 'Parcel',
      costumes: [
        { name: 'snowflake stamp', svg: art.parcelSnowflake, cx: 38, cy: 31 },
        { name: 'star stamp', svg: art.parcelStar, cx: 38, cy: 31 },
        { name: 'moon stamp', svg: art.parcelMoon, cx: 38, cy: 31 },
      ],
      currentCostume: 0,
      x: 0, y: 60, size: 100, direction: 90, rotationStyle: "don't rotate", visible: true,
      scripts: [
        [whenFlag(),
          setVar('Delivered', 0),
          goTo(0, 60),
          switchCostume(costumeFrom(random(1, 3), 'snowflake stamp')),
          setVar('Ready', 1)],
        deliver('left arrow', -150, -70, 'snowflake stamp', 3),
        deliver('right arrow', 150, -70, 'star stamp', 3),
        deliver('down arrow', 0, -85, 'moon stamp', 3), // stretch
      ],
    },
  ],
}

// ── 2. Rooftop Drop (Week 15; replaced Parcel Post) ─────────────────────────
// The Mail Plane flies back and forth forever. Space drops a parcel from the
// plane: it falls 20 x 10 steps and lands at roof height. Touching the Chimney
// scores, and the Chimney moves somewhere new (after the "Delivered!" second).
// A "when key pressed" script is not restarted by another press while it is
// running, so holding space can't drop two parcels at once.
// The Parcel sits below the Chimney (layer order), so a good drop goes in.
export const rooftopDrop = {
  slug: 'rooftop-drop',
  prefix: 'rd-',
  backdrop: { name: 'Snowy Rooftops', svg: art.snowyRooftops },
  variables: [{ name: 'Delivered', monitor: true }, { name: 'Parcels', monitor: true }],
  messages: ['new chimney'],
  sprites: [
    {
      name: 'Parcel',
      costumes: [{ name: 'parcel', svg: art.parcelBox, cx: 20, cy: 20 }],
      x: -160, y: 140, size: 100, direction: 90, rotationStyle: "don't rotate", visible: false,
      scripts: [
        [whenFlag(),
          hide(),
          setVar('Delivered', 0),
          setVar('Parcels', 8)],
        [whenKey('space'),
          ifThen(and(gt(v('Parcels'), 0), lt(v('Delivered'), 5)),
            changeVar('Parcels', -1),
            goToSprite('Plane'),
            show(),
            repeat(20, changeY(-10)),
            ifElse(touching('Chimney'),
              [changeVar('Delivered', 1),
                broadcast('new chimney'),
                sayFor('Delivered!', 1)],
              [sayFor('Missed!', 1)]),
            hide())],
      ],
    },
    {
      name: 'Chimney',
      costumes: [{ name: 'chimney', svg: art.chimneyArt, cx: 32, cy: 38 }],
      x: 0, y: -50, size: 100, direction: 90, rotationStyle: "don't rotate", visible: true,
      scripts: [
        [whenFlag(), goTo(0, -50)],
        [whenReceive('new chimney'),
          wait(1),
          ifElse(eq(v('Delivered'), 5),
            [say('All 5 parcels delivered!')],
            [goTo(random(-180, 180), -50)])],
      ],
    },
    {
      name: 'Plane',
      costumes: [{ name: 'plane', svg: art.mailPlane, cx: 55, cy: 34 }],
      x: -160, y: 140, size: 100, direction: 90, rotationStyle: 'left-right', visible: true,
      scripts: [
        [whenFlag(),
          goTo(-160, 140),
          forever(moveSteps(6), bounce())],
      ],
    },
  ],
}

// ── 3. Moon Signal ───────────────────────────────────────────────────────────
// Console plays the signal (red, blue, green, + red in the stretch) while
// Listening = 0, then sets Listening = 1. Each beacon checks Step against its
// place in the signal; a wrong beacon resets Step to 1. Console waits until
// Step passes the last place, then says "Station open!" and stops listening.
const beaconCostumes = (off, on) => [
  { name: 'off', svg: off, cx: 55, cy: 68 },
  { name: 'on', svg: on, cx: 55, cy: 68 },
]
const beaconScripts = (msg, stepCheck) => [
  [whenFlag(), switchCostume('off')],
  [whenReceive(msg), switchCostume('on'), wait(0.5), switchCostume('off')],
  [whenClicked(),
    ifThen(eq(v('Listening'), 1),
      broadcast(msg),
      ifElse(stepCheck,
        [changeVar('Step', 1)],
        [setVar('Step', 1), sayFor('Try again! Watch the signal.', 2)]))],
]

export const moonSignal = {
  slug: 'moon-signal',
  prefix: 'ms-',
  backdrop: { name: 'Moon Station', svg: art.moonStation },
  variables: [{ name: 'Step', monitor: true }, { name: 'Listening', monitor: false }],
  messages: ['blink red', 'blink blue', 'blink green'],
  sprites: [
    {
      name: 'Red Beacon',
      costumes: beaconCostumes(art.redBeaconOff, art.redBeaconOn),
      x: -160, y: 20, size: 100, direction: 90, rotationStyle: "don't rotate", visible: true,
      // stretch: "or Step = 4" because red flashes again as the 4th signal
      scripts: beaconScripts('blink red', or(eq(v('Step'), 1), eq(v('Step'), 4))),
    },
    {
      name: 'Green Beacon',
      costumes: beaconCostumes(art.greenBeaconOff, art.greenBeaconOn),
      x: 0, y: 44, size: 100, direction: 90, rotationStyle: "don't rotate", visible: true,
      scripts: beaconScripts('blink green', eq(v('Step'), 3)),
    },
    {
      name: 'Blue Beacon',
      costumes: beaconCostumes(art.blueBeaconOff, art.blueBeaconOn),
      x: 160, y: 20, size: 100, direction: 90, rotationStyle: "don't rotate", visible: true,
      scripts: beaconScripts('blink blue', eq(v('Step'), 2)),
    },
    {
      name: 'Console',
      costumes: [{ name: 'console', svg: art.consoleArt, cx: 75, cy: 42 }],
      x: 0, y: -122, size: 100, direction: 90, rotationStyle: "don't rotate", visible: true,
      scripts: [
        [whenFlag(),
          setVar('Listening', 0),
          setVar('Step', 1),
          say('Click me to see the signal.')],
        [whenClicked(),
          setVar('Listening', 0),
          setVar('Step', 1),
          say('Watch the signal.'),
          broadcast('blink red'), wait(1),
          broadcast('blink blue'), wait(1),
          broadcast('blink green'), wait(1),
          broadcast('blink red'), wait(1), // stretch
          say('Your turn!'),
          setVar('Listening', 1),
          waitUntil(gt(v('Step'), 4)), // 2 with two beacons, 3 with three, 4 in the stretch
          setVar('Listening', 0),
          say('Station open!')],
      ],
    },
  ],
}

// ── Grades 1–2: the simpler ~50-minute versions ─────────────────────────────
// Same stage and sprites; fewer blocks. Each includes its one optional bonus,
// so every G1-2 step can be checked against it. Built to
// tests/fixtures/coding-games/<slug>-g12-solution.sb3.
lanternLookout.g12 = {
  variables: [{ name: 'Score', monitor: true }],
  messages: [],
  scripts: {
    Lantern: [
      [whenFlag(), setVar('Score', 0), switchCostume('dark'), goTo(0, 20)],
      [whenClicked(),
        switchCostume('lit'),
        setEffect('BRIGHTNESS', 40), // bonus
        wait(0.5),
        changeVar('Score', 1),
        switchCostume('dark'),
        clearEffects(), // bonus
        goTo(random(-190, 190), random(-120, 130))],
    ],
  },
}

// Left/right glide, one "if" on the stamp, a new random stamp. No Ready lock:
// the G1-2 game is about reading the stamp, not about double presses.
const deliverG12 = (key, x, y, stamp) =>
  [whenKey(key),
    glide(1, x, y),
    ifThen(eq(costumeName(), stamp), changeVar('Delivered', 1), sayFor('Delivered!', 1)),
    goTo(0, 60),
    switchCostume(costumeFrom(random(1, 3), 'snowflake stamp'))] // 2 in the core build, 3 with the bonus

parcelPost.g12 = {
  variables: [{ name: 'Delivered', monitor: true }],
  messages: [],
  scripts: {
    'Moon Bin': [[whenFlag(), show()]], // bonus
    Parcel: [
      [whenFlag(), setVar('Delivered', 0), goTo(0, 60)],
      deliverG12('left arrow', -150, -70, 'snowflake stamp'),
      deliverG12('right arrow', 150, -70, 'star stamp'),
      deliverG12('down arrow', 0, -85, 'moon stamp'), // bonus
    ],
  },
}

// Fly, drop, check the chimney. The chimney moving (a broadcast) is part of
// the core: it is what turns dropping into aiming. Bonuses: faster plane,
// chimney back to the middle on the flag.
rooftopDrop.g12 = {
  variables: [{ name: 'Delivered', monitor: true }],
  messages: ['new chimney'],
  scripts: {
    Parcel: [
      [whenFlag(), hide(), setVar('Delivered', 0)],
      [whenKey('space'),
        goToSprite('Plane'),
        show(),
        repeat(20, changeY(-10)),
        ifThen(touching('Chimney'),
          changeVar('Delivered', 1),
          sayFor('Delivered!', 1),
          broadcast('new chimney')),
        hide()],
    ],
    Chimney: [
      [whenFlag(), goTo(0, -50)], // bonus
      [whenReceive('new chimney'), goTo(random(-180, 180), -50)],
    ],
    Plane: [[whenFlag(), goTo(-160, 140), forever(moveSteps(8), bounce())]], // 5 in the core build, 8 with the bonus
  },
}

// Broadcasts only: the Console plays the signal, clicking a beacon blinks it.
const beaconG12 = (msg) => [
  [whenReceive(msg), switchCostume('on'), wait(0.5), switchCostume('off')],
  [whenClicked(), broadcast(msg)],
]
moonSignal.g12 = {
  variables: [],
  messages: ['blink red', 'blink blue', 'blink green'],
  scripts: {
    'Red Beacon': beaconG12('blink red'),
    'Green Beacon': beaconG12('blink green'),
    'Blue Beacon': beaconG12('blink blue'),
    Console: [
      [whenClicked(),
        say('Watch the signal.'),
        broadcast('blink red'), wait(1),
        broadcast('blink blue'), wait(1),
        broadcast('blink green'), wait(1),
        broadcast('blink red'), wait(1), // bonus
        say('Your turn!')],
    ],
  },
}

/** The G1-2 version of a game as a buildable game definition. */
export function g12Game(game) {
  return {
    ...game,
    variables: game.g12.variables,
    messages: game.g12.messages,
    sprites: game.sprites.map((s) => ({ ...s, scripts: game.g12.scripts[s.name] ?? [] })),
  }
}

// ── Mabel Mattos versions of Rooftop Drop (Week 15) ─────────────────────────
// Mattos gets its own versions (src/lib/coding/games/rooftop-drop-mattos.ts).
//
// G1-2: the same starter and sprites, about 20 minutes longer and a little
// harder: hit-or-miss with if/else, a Speed variable the chimney broadcast
// turns up, and a plane that flies "repeat until Delivered = 5" then says
// You win!. Delivered is reset in the Plane's own flag script, so the loop
// never reads last game's 5 (the Plane's flag script runs first).
export const rooftopDropMattosG12 = {
  id: 'rooftop-drop-mattos-g12',
  base: rooftopDrop,
  variables: [{ name: 'Delivered', monitor: true }, { name: 'Speed', monitor: true }],
  messages: ['new chimney'],
  scripts: {
    Parcel: [
      [whenFlag(), hide()],
      [whenKey('space'),
        goToSprite('Plane'),
        show(),
        repeat(20, changeY(-10)),
        ifElse(touching('Chimney'),
          [changeVar('Delivered', 1),
            sayFor('Delivered!', 1),
            broadcast('new chimney')],
          [sayFor('Missed!', 1)]),
        hide()],
    ],
    Chimney: [
      [whenFlag(), goTo(0, -50)],
      [whenReceive('new chimney'), sayFor('Thank you!', 1), goTo(random(-180, 180), -50)], // the say is a bonus
    ],
    Plane: [
      [whenFlag(),
        setVar('Delivered', 0),
        setVar('Speed', 5),
        goTo(-160, 140),
        repeatUntil(eq(v('Delivered'), 5), moveSteps(v('Speed')), bounce()),
        say('You win!')],
      [whenReceive('new chimney'), changeVar('Speed', 1)],
    ],
  },
}

// G3-4 "Storm Night": a harder game with its own starter (adds Wind Sock).
// The arrow keys steer the Plane (forever-style key polling inside a referee
// loop). Space makes a CLONE of the Parcel, so several parcels can fall at
// once; each clone drifts by the Wind as it falls and is deleted after it
// hits or misses. The Plane's flag script sets up every variable, then
// broadcasts "start"; the Wind Sock and the Chimney start their loops on that
// message, so nothing reads a variable before it is reset. The referee loop
// ends on 10 deliveries, 0 lives or 0 seconds, sets Playing to 0 (which stops
// the drops, the wind and the clock) and says win or lose.
const stormPlaying = () => eq(v('Playing'), 1)
export const rooftopStorm = {
  slug: 'rooftop-drop-mattos-g34',
  prefix: 'rs-',
  backdrop: { name: 'Snowy Rooftops', svg: art.snowyRooftops },
  variables: [
    { name: 'Delivered', monitor: true },
    { name: 'Lives', monitor: true },
    { name: 'Time', monitor: true },
    { name: 'Wind', monitor: true },
    { name: 'Playing', monitor: false },
  ],
  messages: ['start', 'new chimney'],
  sprites: [
    {
      name: 'Parcel',
      costumes: [{ name: 'parcel', svg: art.parcelBox, cx: 20, cy: 20 }],
      x: 0, y: 140, size: 100, direction: 90, rotationStyle: "don't rotate", visible: false,
      scripts: [
        [whenFlag(), hide()],
        [whenCloneStarts(),
          goToSprite('Plane'),
          show(),
          repeatUntil(or(touching('Chimney'), lt(yPosition(), -60)),
            changeY(-8),
            changeX(v('Wind'))),
          ifElse(touching('Chimney'),
            [changeVar('Delivered', 1),
              broadcast('new chimney')],
            [changeVar('Lives', -1)]),
          deleteClone()],
      ],
    },
    {
      name: 'Chimney',
      costumes: [{ name: 'chimney', svg: art.chimneyArt, cx: 32, cy: 38 }],
      x: 0, y: -50, size: 100, direction: 90, rotationStyle: "don't rotate", visible: true,
      scripts: [
        [whenFlag(), goTo(0, -50)],
        [whenReceive('new chimney'), goTo(random(-180, 180), -50)],
        [whenReceive('start'),
          repeatUntil(or(eq(v('Playing'), 0), lt(v('Time'), 1)),
            wait(1),
            changeVar('Time', -1))],
      ],
    },
    {
      name: 'Wind Sock',
      costumes: [
        { name: 'calm', svg: art.windSockCalm, cx: 40, cy: 90 },
        { name: 'right', svg: art.windSockRight, cx: 40, cy: 90 },
        { name: 'left', svg: art.windSockLeft, cx: 40, cy: 90 },
      ],
      x: 214, y: -75, size: 100, direction: 90, rotationStyle: "don't rotate", visible: true,
      scripts: [
        [whenReceive('start'),
          repeatUntil(eq(v('Playing'), 0),
            setVar('Wind', random(-2, 2)),
            ifElse(gt(v('Wind'), 0),
              [switchCostume('right')],
              [ifElse(lt(v('Wind'), 0),
                [switchCostume('left')],
                [switchCostume('calm')])]),
            wait(3))],
      ],
    },
    {
      name: 'Plane',
      costumes: [{ name: 'plane', svg: art.mailPlane, cx: 55, cy: 34 }],
      x: 0, y: 140, size: 100, direction: 90, rotationStyle: 'left-right', visible: true,
      scripts: [
        [whenFlag(),
          setVar('Delivered', 0),
          setVar('Lives', 3),
          setVar('Time', 60),
          setVar('Playing', 1),
          goTo(0, 140),
          broadcast('start'),
          repeatUntil(or(gt(v('Delivered'), 9), or(lt(v('Lives'), 1), lt(v('Time'), 1))),
            ifThen(keyDown('right arrow'), pointDir(90), changeX(6)),
            ifThen(keyDown('left arrow'), pointDir(-90), changeX(-6))),
          setVar('Playing', 0),
          ifElse(gt(v('Delivered'), 9),
            [say('All 10 delivered! You win!')],
            [say('Storm wins! Click the flag to try again.')])],
        [whenKey('space'),
          ifThen(stormPlaying(),
            createCloneOf('Parcel'),
            wait(0.5))],
      ],
    },
  ],
}

/** School variants the build writes (see build-games.mjs). */
export const VARIANT_BUILDS = { g12: [rooftopDropMattosG12], g34: [rooftopStorm] }

/** Teaching order. */
export const GAMES = [lanternLookout, rooftopDrop, moonSignal]
/** Everything the build writes: Parcel Post is retired but still built, for kids who saved work in it. */
export const BUILT_GAMES = [...GAMES, parcelPost]
