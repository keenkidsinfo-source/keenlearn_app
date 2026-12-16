// KeenKids STEAM — Build Day Theory Slides
// Shown by the teacher BEFORE starting the build activity.
// One set per grade band. Content is rendered inline (no SVG files needed).

export interface TheorySlide {
  emoji: string
  title: string
  /** Headline concept in one punchy sentence */
  headline: string
  /** 3–5 bullet points explaining the concept */
  bullets: string[]
  /** Colour theme for this slide */
  color: 'orange' | 'blue' | 'green' | 'purple' | 'red'
  /** Optional vocab word to highlight */
  vocab?: { word: string; definition: string }
  /** Optional "Try this" prompt for the class */
  tryThis?: string
  /** Teacher-only speaking notes — what to say aloud while showing this slide */
  speakerNotes?: string[]
  /** G3-4 challenge question shown below the slide visual */
  challenge?: string
}

export interface TheoryDeck {
  gradeBand: 'g1-2' | 'g3-4' | 'both'
  weekNumber: number
  title: string
  subject?: string
  color?: string   // hex accent color used by coding theory viewer
  slides: TheorySlide[]
}

// ── G1-2 · Cable Car · Pulleys + Gravity + Friction ─────────────────────────

const cableCarDeck: TheoryDeck = {
  gradeBand: 'g1-2',
  weekNumber: 1,
  title: 'Cable Car Science!',
  subject: 'Motion & Transportation',
  slides: [
    {
      emoji: '🚡',
      color: 'blue',
      title: 'What Did We Build?',
      headline: 'A string, a straw, a cup, and rocks — that\'s a real cable car!',
      bullets: [
        'A string stretched between **two chairs** (the zip line).',
        'A **straw** that slides along the string — that\'s the pulley!',
        'A **paper cup** hanging below the straw to carry cargo.',
        'Small **rocks** inside the cup as cargo weight.',
      ],
      tryThis: 'Why does adding MORE rocks make it slide further? Let\'s find out!',
    },
    {
      emoji: '🔄',
      color: 'orange',
      title: 'What is a Pulley?',
      headline: 'A pulley is a wheel that helps things move along a rope or string.',
      bullets: [
        'In our cable car — the **STRAW** is the pulley, the **STRING** is the rope.',
        '🚡 Cable cars carry people up steep hills in San Francisco since 1873!',
        '⛷️ Ski gondola lifts carry skiers up mountains using the same idea.',
        '🏳️ A flagpole pulley raises and lowers the flag.',
      ],
      vocab: { word: 'Pulley', definition: 'A wheel that helps things move along a rope or string' },
      tryThis: 'Look for the flagpole outside — it uses a pulley to raise the flag!',
    },
    {
      emoji: '🌍',
      color: 'green',
      title: 'Force #1: GRAVITY',
      headline: 'Gravity is an invisible force that pulls EVERYTHING downward.',
      bullets: [
        'Apples fall from trees. Balls drop to the ground. Rain falls down.',
        'Our cable car slides **DOWN** the zip line because of gravity.',
        '**More rocks = MORE gravity** pulling the cup down the string!',
        'Gravity ALWAYS pulls down — it never pushes up.',
      ],
      vocab: { word: 'Gravity', definition: 'An invisible force that pulls everything downward toward Earth' },
      tryThis: 'Drop a pencil — which direction? Gravity ALWAYS goes the same way.',
    },
    {
      emoji: '🛑',
      color: 'red',
      title: 'Force #2: FRICTION',
      headline: 'Friction is a force that SLOWS things down when surfaces rub together.',
      bullets: [
        'Socks on carpet → **SLOW** (lots of friction). Ice skates on ice → **FAST** (less friction).',
        'The **straw rubbing on the string** creates friction that slows our car.',
        'Friction fights gravity — if friction wins, the cup stops before the end.',
      ],
      vocab: { word: 'Friction', definition: 'A force that slows things down when two surfaces rub together' },
      tryThis: 'Rub your hands together fast — feel the heat? That\'s friction!',
    },
    {
      emoji: '⚔️',
      color: 'red',
      title: 'The Big Battle!',
      headline: 'Gravity vs. Friction — whoever wins decides what our cable car does!',
      bullets: [
        '**GRAVITY** wants to pull the cup DOWN the zip line.',
        '**FRICTION** wants to HOLD the straw in place and STOP it.',
        'If gravity wins → car slides all the way! If friction wins → car stops early.',
        'Adding rocks makes gravity STRONGER. A smooth string makes friction WEAKER.',
      ],
      tryThis: 'Who do you think will win today — gravity or friction? Make your prediction!',
    },
    {
      emoji: '🏆',
      color: 'purple',
      title: 'Our Big Discovery!',
      headline: 'More rocks = more gravity = beats friction = slides all the way!',
      bullets: [
        '**Empty cup** → Gravity too weak. Friction wins. Car STOPS in the middle.',
        '**1–2 rocks** → Gravity medium. Tied with friction. Car might stop halfway.',
        '**Enough rocks** → Gravity is STRONG! Friction loses. Car SLIDES ALL THE WAY! 🎉',
        'Once gravity beats friction, even MORE rocks = even FASTER!',
      ],
      vocab: { word: 'Force', definition: 'A push or pull that makes things move or stop' },
      tryThis: 'Predict: how many rocks will it take? Write it down before you test!',
    },
    {
      emoji: '🌎',
      color: 'blue',
      title: 'Real World Cable Cars!',
      headline: 'The same science YOU discovered is used in real engineering around the world!',
      bullets: [
        '🚡 **San Francisco** — Famous cable cars carry people up steep hills since **1873**!',
        '⛷️ **Ski Resorts** — Gondola lifts carry skiers up mountains all around the world.',
        '🏔️ **Swiss Alps** — The longest cable car in the world is **30 km** long!',
        '🎢 **Theme Parks & Zip Lines** — Use the same pulley + gravity science we learned!',
      ],
      tryThis: 'Can you think of any other places you\'ve seen a cable car or zip line?',
    },
    {
      emoji: '📚',
      color: 'green',
      title: 'New Words We Learned!',
      headline: 'Five science words you can use to explain your cable car.',
      bullets: [
        '**PULLEY** — A wheel that helps things move along a rope or string.',
        '**GRAVITY** — An invisible force that pulls everything downward.',
        '**FRICTION** — A force that slows things down when surfaces rub together.',
        '**LOAD** — The cargo or weight being carried.',
        '**FORCE** — A push or pull that makes things move or stop.',
      ],
      tryThis: 'Can you use all 5 words in one sentence to explain your cable car?',
    },
    {
      emoji: '🙋',
      color: 'orange',
      title: 'Let\'s Review!',
      headline: 'Four quick questions — shout out the answers!',
      bullets: [
        '❓ What simple machine did the STRAW act as? → **A PULLEY!**',
        '❓ What force pulled our cup DOWN the string? → **GRAVITY!**',
        '❓ What force tried to STOP our cup from sliding? → **FRICTION!**',
        '❓ Why did MORE rocks make the cup slide further? → **More weight = more gravity = beats friction!**',
      ],
    },
    {
      emoji: '🔬',
      color: 'purple',
      title: 'You are ENGINEERS!',
      headline: 'You built it. You tested it. You figured out WHY. That\'s science!',
      bullets: [
        '🔄 A **pulley** is a wheel that helps things move.',
        '🌍 **Gravity** pulls things downward — it\'s our engine.',
        '🛑 **Friction** slows things down — it\'s our challenge.',
        '🏆 **More weight = more gravity = cable car slides!** You discovered this yourself.',
      ],
      tryThis: 'Tell someone at home: "I built a cable car and discovered that gravity beats friction!"',
    },
  ],
}

// ── G3-4 · Well Pulley · Wheel & Axle + Mechanical Advantage ─────────────────

const wellPulleyDeck: TheoryDeck = {
  gradeBand: 'g3-4',
  weekNumber: 1,
  title: 'Well Pulley Theory',
  subject: 'Simple Machines: Wheel & Axle',
  slides: [
    {
      emoji: '⚙️',
      color: 'orange',
      title: '6 Simple Machines',
      headline: 'Simple machines multiply your force — less effort, more result.',
      bullets: [
        'There are exactly **6 types**: Lever · Wheel & Axle · Pulley · Inclined Plane · Wedge · Screw.',
        'Every complex machine — cars, cranes, bikes — is built from these 6.',
        'Today\'s machine: **WHEEL & AXLE** ⭐',
      ],
      vocab: { word: 'Simple Machine', definition: 'A device that multiplies or redirects force with no engine' },
      tryThis: 'Look around the room right now — can you spot any of the 6?',
    },
    {
      emoji: '🔩',
      color: 'blue',
      title: 'Wheel & Axle',
      headline: 'Big wheel attached to a small rod. Turn the wheel → the axle turns with more force.',
      bullets: [
        '**Wheel** = the large outer part (your crank handle).',
        '**Axle** = the small center rod (your skewer).',
        'Big wheel + small axle = **less effort needed** to lift a heavy load.',
      ],
      vocab: { word: 'Axle', definition: 'The small central rod that turns when the wheel turns' },
      tryThis: 'Tighten a screw with just your fingers, then with a screwdriver — which is easier? Why?',
    },
    {
      emoji: '🎡',
      color: 'green',
      title: 'Your Crank & Skewer',
      headline: 'The cardstock strip IS your crank. The skewer is just the axle.',
      bullets: [
        '**Wooden skewer** = the AXLE. It spins in the popsicle stick holes and winds the string.',
        '**Cardstock strip** taped to one end of the skewer = the CRANK HANDLE. Pinch the far end and sweep it in a circle.',
        'Each full circle of the cardstock strip = **1 crank**. Count them!',
      ],
      vocab: { word: 'Axle', definition: 'The rod that spins — string wraps around it to lift the bucket' },
      tryThis: 'Predict: how many full circles of the cardstock handle to lift the bucket from bottom to top?',
    },
    {
      emoji: '🔢',
      color: 'purple',
      title: 'Count Your Cranks!',
      headline: '1 crank = 1 full turn of the cardstock handle.',
      bullets: [
        '**Round 1 — empty bucket:** count cranks from bottom to top. Write it down.',
        '**Round 2 — 3 pennies:** count again. Takes more cranks because the load is heavier.',
        '**Round 3 — tape a LONGER cardstock strip:** recount. Fewer cranks = your machine improved!',
      ],
      vocab: { word: 'Crank', definition: 'One full turn of your cardstock handle — your measuring unit today!' },
      tryThis: 'The skewer (axle) stays the same. Only the cardstock strip length changes. Longer strip = bigger "wheel" = fewer cranks!',
    },
    {
      emoji: '🌍',
      color: 'red',
      title: 'Real-World Wheel & Axle',
      headline: 'You just built what humans have used for thousands of years.',
      bullets: [
        '🎣 **Fishing reel** · 🚗 **Steering wheel** · ⛏️ **Winch** · 🔩 **Screwdriver**',
        'Traditional **water wells** use this exact mechanism — crank → axle → rope → bucket.',
        'Key words: **WHEEL · AXLE · CRANK · MECHANICAL ADVANTAGE · ROTATION**',
      ],
      tryThis: 'Before tomorrow: find 3 wheel & axle machines at home. Can you name which part is the wheel and which is the axle?',
    },
  ],
}

// ── G1-2 · Seesaw · Levers + Balance ─────────────────────────────────────────

const seesawDeck: TheoryDeck = {
  gradeBand: 'g1-2',
  weekNumber: 2,
  title: 'Seesaw Science!',
  subject: 'Simple Machines: Lever',
  slides: [
    {
      emoji: '🪜',
      color: 'orange',
      title: 'What Did We Build?',
      headline: 'A cardstock beam, a triangle, and two seats — that\'s a real lever!',
      bullets: [
        'A long **beam** (cardstock strip) that can tip left and right.',
        'A **triangle fulcrum** in the middle — it\'s the pivot point.',
        'Two **seat squares** at each end to hold objects.',
        'Small objects like coins, erasers, and rocks as the **load**.',
      ],
      tryThis: 'Before we start — what do you think will happen if one side is heavier?',
      speakerNotes: [
        'Hold up each piece as you name it. "This is the beam — it\'s like the plank on a playground seesaw."',
        'Point to the triangle: "This is the fulcrum. It\'s the most important piece — everything balances on it."',
        '"Today you are going to DISCOVER the rule of balance by testing real objects."',
        'Let the kids predict which side goes down before they build. Write predictions on the board.',
      ],
    },
    {
      emoji: '⚖️',
      color: 'blue',
      title: 'What is a Lever?',
      headline: 'A lever is a beam that pivots on a point — the fulcrum.',
      bullets: [
        '**BEAM** — the long bar that tips up and down (our cardstock strip).',
        '**FULCRUM** — the pivot point the beam rests on (our triangle).',
        '**LOAD** — whatever we place on the ends (coins, erasers, rocks).',
        '⚖️ A seesaw is a lever. 🪓 A crowbar is a lever. ✂️ Scissors are two levers!',
      ],
      vocab: { word: 'Lever', definition: 'A beam that pivots on a fulcrum to lift or balance a load' },
      tryThis: 'Can you spot a lever in the classroom right now?',
      speakerNotes: [
        '"A lever is one of the 6 simple machines — it multiplies or redirects force."',
        '"Every lever has exactly THREE parts: beam, fulcrum, load. Say them with me!"',
        'Draw a quick seesaw sketch on the board — label BEAM, FULCRUM, LOAD.',
        '"Scissors are TWO levers joined at the fulcrum. The hole for your finger is the effort, the blade is the load."',
      ],
    },
    {
      emoji: '🔺',
      color: 'green',
      title: 'Key Word: FULCRUM',
      headline: 'The fulcrum is the pivot — everything balances or tips around it.',
      bullets: [
        'Our **triangle** is the fulcrum. The beam rests on its TIP.',
        'The fulcrum MUST be exactly in the **centre** of the beam to work fairly.',
        'If the fulcrum is off-centre, one side will ALWAYS be lower — even with nothing on it!',
        'The fulcrum does NOT move — only the beam tips around it.',
      ],
      vocab: { word: 'Fulcrum', definition: 'The fixed pivot point that a lever balances or tips around' },
      tryThis: 'Balance a pencil on your finger. Your finger IS the fulcrum!',
      speakerNotes: [
        'Have every kid balance a ruler or pencil on their finger right now. "Feel that? Your finger is the fulcrum!"',
        '"If the fulcrum is in the middle, the beam can tip either way. If it\'s off-centre, it always tips one way."',
        '"When you build today — the most important step is placing the triangle EXACTLY at the centre mark."',
        '"Press and tape the fulcrum firmly. A wobbly fulcrum gives wrong results."',
      ],
    },
    {
      emoji: '⬇️',
      color: 'red',
      title: 'The Rule of Balance',
      headline: 'The HEAVIER side ALWAYS goes down. Equal weight = level beam.',
      bullets: [
        '**One coin on left, nothing on right** → left side goes DOWN. Right side goes UP.',
        '**One coin on each side** → both sides level! The beam BALANCES.',
        '**Two coins on left, one on right** → left side goes DOWN.',
        'The beam is telling you which side is heavier — it\'s a measuring machine!',
      ],
      tryThis: 'Predict: if I put a big eraser on one side and 3 coins on the other — which side goes down?',
      speakerNotes: [
        '"This is THE rule of levers. Heavier side down. Always. No exceptions."',
        '"Your seesaw is not a toy — it\'s a measuring instrument! It tells you which object has more MASS."',
        'Do a live demo with the class before they build: place one object, let kids watch the beam tip.',
        '"Today we use this rule to compare objects — we call that COMPARING MASS."',
      ],
    },
    {
      emoji: '🔍',
      color: 'purple',
      title: 'Size vs. Weight',
      headline: 'A big object is NOT always heavier — size and weight are different!',
      bullets: [
        '🪨 A small **stone** can be HEAVIER than a big **foam cube**.',
        '🎈 A big **balloon** is lighter than a tiny **marble**.',
        '**Size** = how big something looks. **Weight** (mass) = how much matter is inside.',
        'Your seesaw measures WEIGHT — not size. That\'s what makes it surprising!',
      ],
      vocab: { word: 'Mass', definition: 'The amount of matter in an object — what your seesaw measures' },
      tryThis: 'Before you test each object — PREDICT which side goes down. Were you surprised?',
      speakerNotes: [
        '"This is the big reveal moment — hold up a coin and a big eraser. Which looks heavier? Which IS heavier?"',
        '"The seesaw tells the truth. Your eyes can be fooled — the seesaw cannot."',
        '"This is why scientists use balance scales — they don\'t guess, they MEASURE."',
        '"Write down your prediction BEFORE you test each object. Scientists always predict first!"',
      ],
    },
    {
      emoji: '🌍',
      color: 'blue',
      title: 'Levers in the Real World!',
      headline: 'Levers are everywhere — from your kitchen to construction sites!',
      bullets: [
        '🪜 **Playground seesaw** — beam + fulcrum in the middle + two loads!',
        '✂️ **Scissors** — two levers joined at a fulcrum. Effort in, cut load out.',
        '⚖️ **Balance scale** — same as your seesaw, used in science labs for 5,000 years!',
        '🦾 **Crowbar** — a lever that multiplies your push to lift HEAVY loads.',
      ],
      tryThis: 'Find 2 levers at home tonight. Bring one example to share next week!',
      speakerNotes: [
        '"Every one of these is a lever. All have a beam, a fulcrum, and a load."',
        '"Balance scales have been used since Ancient Egypt — 5,000 years ago! Same simple machine."',
        '"The crowbar trick: if the fulcrum is near the heavy end, a small push on the far end moves a huge load. That\'s mechanical advantage — we\'ll learn more about that in Grade 3!"',
        '"Look for levers at home — can openers, scissors, your elbow joint, a door on a hinge."',
      ],
    },
    {
      emoji: '🏆',
      color: 'green',
      title: 'Our Big Discovery!',
      headline: 'Weight decides which side goes down. Balance = equal weight on both sides.',
      bullets: [
        '**Heavier side** → always goes DOWN. **Lighter side** → always goes UP.',
        '**Equal weight** → beam stays LEVEL. That\'s BALANCE!',
        'Big object ≠ heavy object. **Size and weight are not the same.**',
        'Your seesaw is a **measuring machine** — more reliable than your eyes!',
      ],
      tryThis: 'In one sentence — explain what you discovered today to the person next to you!',
      speakerNotes: [
        '"You discovered this by testing, not by being told. That\'s real science."',
        '"The rule is simple: heavier side down. But the SURPRISE was finding out which objects were actually heavier."',
        '"Ask: who was surprised by a result? What surprised you?"',
        '"Next week we build a balance scale — same idea, but we\'ll use it to MEASURE mass precisely."',
      ],
    },
    {
      emoji: '🙋',
      color: 'orange',
      title: 'Let\'s Review!',
      headline: 'Four questions — shout out the answers!',
      bullets: [
        '❓ What simple machine is a seesaw? → **A LEVER!**',
        '❓ What is the pivot point called? → **THE FULCRUM!**',
        '❓ Which side of the seesaw goes DOWN? → **THE HEAVIER SIDE!**',
        '❓ If both sides are level — what does that tell us? → **EQUAL WEIGHT (BALANCE)!**',
      ],
      speakerNotes: [
        '"Hands up for each answer — make sure every kid is engaged."',
        '"For question 4 — "equal weight" is the answer, not "they weigh the same as the beam." Both SIDES equal each other."',
        '"Star of the Day: who found the most surprising result — a light-looking object that was actually heavy?"',
        '"Tell someone at home: I built a seesaw and discovered which side goes down."',
      ],
    },
  ],
}

// ── G3-4 · Balance Scale · Levers + Torque + Measurement ─────────────────────

const balanceScaleDeck: TheoryDeck = {
  gradeBand: 'g3-4',
  weekNumber: 2,
  title: 'Balance Scale Science',
  subject: 'Simple Machines: Lever + Measurement',
  slides: [
    {
      emoji: '⚖️',
      color: 'blue',
      title: 'What Did We Build?',
      headline: 'A balance scale — an equal-arm lever with two hanging pans.',
      bullets: [
        '**Horizontal beam** (skewer) pivoting on an upright stand.',
        'Two identical **pans** hanging from each end at equal height.',
        'A **crank stand** holding the skewer so it can swing freely.',
        'Objects placed in the pans — heavier pan sinks, lighter pan rises.',
      ],
      tryThis: 'Why must the two pans be exactly the same — same size, same strings, same height?',
      speakerNotes: [
        '"This is the same instrument scientists have used for 5,000 years to measure mass — from Ancient Egypt to modern chemistry labs."',
        '"Your scale has 4 critical components — beam, pivot (fulcrum), two pans. Point to each one."',
        '"The pans MUST be identical — same mass, same string length, same height. Any difference = systematic error."',
        '"Today we\'re engineers AND scientists: we build the tool AND use it to collect data."',
      ],
    },
    {
      emoji: '⚙️',
      color: 'orange',
      title: 'Simple Machine: The Lever',
      headline: 'A lever is a rigid beam that rotates around a fixed pivot (the fulcrum).',
      bullets: [
        'Our balance scale is a **Class 1 Lever** — fulcrum in the MIDDLE, load on both ends.',
        '**Beam** = the skewer. **Fulcrum** = the pivot hole in the stand. **Load** = whatever\'s in the pans.',
        'Other Class 1 levers: seesaw, scissors, crowbar, see-saw, balance scale.',
        'Class 2 & 3 levers have the fulcrum at the end — wheelbarrows, tweezers.',
      ],
      vocab: { word: 'Class 1 Lever', definition: 'Fulcrum in the middle, load and effort on opposite ends' },
      tryThis: 'Can you explain what makes OUR scale a Class 1 lever? Where is the fulcrum?',
      speakerNotes: [
        '"There are 3 classes of levers based on WHERE the fulcrum is relative to the load and effort."',
        '"Class 1: fulcrum in middle — see-saw, scissors, balance scale. Class 2: load in middle — wheelbarrow. Class 3: effort in middle — tweezers, your forearm."',
        '"All three multiply or redirect force. The difference is HOW they trade force and distance."',
        '"Draw the three lever classes on the board with F (fulcrum), L (load), E (effort) labels."',
      ],
    },
    {
      emoji: '🔢',
      color: 'purple',
      title: 'Torque: Why the Heavy Side Wins',
      headline: 'Torque = Force × Distance from fulcrum. More torque = that side goes down.',
      bullets: [
        '**Torque** = how much a force ROTATES something around a pivot.',
        'Formula: **Torque = Force (weight) × Distance (from fulcrum)**.',
        'Equal arm lever: distance is the SAME on both sides.',
        '→ So whichever pan has MORE weight has more torque → that side goes DOWN.',
      ],
      vocab: { word: 'Torque', definition: 'Rotational force = force × distance from the pivot point' },
      tryThis: 'If you put 1 coin close to the fulcrum and 1 coin far from the fulcrum — which side goes down?',
      speakerNotes: [
        '"Torque is why levers can FEEL like they\'re multiplying force. Same weight, different distance = different torque."',
        '"For our equal-arm scale: distance is locked in (same on both sides). So the ONLY variable is weight. More weight → more torque → that pan sinks."',
        '"If you slid one pan\'s attachment closer to the fulcrum — even with equal weight, it would rise. That\'s how a balance scale can be rigged — worth discussing why scientists use calibrated weights."',
        '"Torque = force × distance. Write it on the board. This is the equation behind all levers."',
      ],
    },
    {
      emoji: '🎯',
      color: 'green',
      title: 'The True Balance Point',
      headline: 'The geometric centre and the balance point are NOT always the same!',
      bullets: [
        'A wooden skewer or stick is NOT perfectly uniform — wood density varies.',
        'The **geometric centre** (exactly halfway) may NOT be the balance point.',
        'Finding the **true balance point** by feel = more accurate results.',
        'Marking it with a dot ensures your pivot is always at the right spot.',
      ],
      tryThis: 'Balance your skewer on one finger — where is your finger? That\'s the TRUE centre!',
      speakerNotes: [
        '"This is a real precision measurement concept — engineers call it the "centre of mass."',
        '"The centre of mass is where ALL the weight acts as if it were concentrated at one point."',
        '"For a non-uniform object (like a real stick of wood), the centre of mass is NOT the geometric middle."',
        '"Real analytical balances in chemistry labs compensate for this — that\'s why they cost $50,000. Your job: find it by hand."',
      ],
    },
    {
      emoji: '📐',
      color: 'red',
      title: 'Accuracy vs. Precision',
      headline: 'Accuracy = how close to the true value. Precision = consistent results.',
      bullets: [
        '**Accuracy error**: pans not equal mass, strings not equal length, beam off-centre.',
        '**Precision error**: beam doesn\'t swing freely, measurements inconsistent.',
        'Every source of error means your scale tells you **lies** — it tilts even when both pans should be equal.',
        'Scientists call this **systematic error** — it affects every measurement the same way.',
      ],
      tryThis: 'If your empty scale tilts to one side — is that an accuracy problem or precision problem?',
      speakerNotes: [
        '"Empty scale tilts to one side = accuracy error = one pan is heavier than the other, or strings are different lengths."',
        '"Fix: re-tie strings to make pans hang at equal height. Even 1 cm difference makes a visible tilt."',
        '"This is why lab balances use precision-machined parts. Your cardstock pans introduce real measurement error."',
        '"Ask students: how would you redesign the scale to reduce error? What would you change first?"',
      ],
    },
    {
      emoji: '🌍',
      color: 'blue',
      title: 'Real-World Balance Scales',
      headline: 'Balance scales measure mass — used in science, trade, and medicine for 5,000 years.',
      bullets: [
        '⚕️ **Pharmacy scales** — compounding precise drug doses.',
        '🥊 **Boxing / wrestling** — athletes weigh in on balance scales for category fairness.',
        '⚗️ **Chemistry lab** — analytical balance scales accurate to 0.0001 g.',
        '🏛️ **Ancient Egypt** (3,000 BCE) — used to weigh gold and grain. Justice is still symbolised by balance scales!',
      ],
      tryThis: 'Why do you think the symbol for justice is a balance scale?',
      speakerNotes: [
        '"Balance scales measure MASS — the amount of matter. Spring scales measure WEIGHT — the gravitational force."',
        '"On the Moon, a spring scale gives a different reading (gravity is weaker). A balance scale gives the SAME reading — because both pans experience the same weaker gravity."',
        '"Justice symbol: a balance scale means both sides are judged equally — no thumb on the scale. Same root idea as our instrument."',
        '"Lab analytical balances cost $50,000+ and are accurate to 0.1 mg. Yours is accurate to maybe 1 g. Both use the same lever principle."',
      ],
    },
    {
      emoji: '🔬',
      color: 'purple',
      title: 'What You Measured',
      headline: 'Mass comparison: which object has more matter packed inside it?',
      bullets: [
        '**Mass** ≠ **Size** — a small steel bolt has MORE mass than a big sponge.',
        '**Mass** ≠ **Volume** — density explains how much is packed per cm³.',
        'Your scale can\'t tell you HOW MUCH mass — only WHICH IS MORE.',
        'To get exact grams: use a calibrated mass as a reference and count how many fit.',
      ],
      vocab: { word: 'Mass', definition: 'The amount of matter in an object — measured in grams or kilograms' },
      tryThis: 'How many pennies equal one eraser? Add pennies to one pan and the eraser to the other — count until level!',
      speakerNotes: [
        '"Mass vs. size: hold up a marble and a large foam ball. Which is heavier? The scale knows. Your eye guesses."',
        '"This is why scientists use standard masses — known weights to compare against. In your experiment, pennies are the standard."',
        '"Counting pennies to balance an eraser is called "finding mass in penny-units." Scientists use grams for the same reason."',
        '"Extension: if 4 pennies = 1 eraser, and a quarter = 5 pennies, what does the quarter equal in erasers?"',
      ],
    },
    {
      emoji: '🙋',
      color: 'green',
      title: 'Let\'s Review!',
      headline: 'Five key ideas from today — can you name them all?',
      bullets: [
        '❓ What type of simple machine is a balance scale? → **Class 1 Lever!**',
        '❓ What is TORQUE? → **Force × Distance from the fulcrum!**',
        '❓ Why find the true centre before pivoting? → **Wood isn\'t uniform — real balance point ≠ geometric centre!**',
        '❓ What does a balance scale measure? → **MASS — which side has more matter!**',
        '❓ What is systematic error? → **A consistent error that affects ALL measurements the same way!**',
      ],
      speakerNotes: [
        '"Call on different students for each question — not just the fast hands."',
        '"For torque: "force times distance from the pivot." If they remember just that, they understand the core idea."',
        '"Star of the Day: the student who identified a systematic error in their scale and corrected it — or who found the most surprising mass comparison."',
        '"Tell someone at home tonight: I built a balance scale and learned what torque is."',
      ],
    },
  ],
}

// ── G1-2 · Marble Run · Gravity + Friction + Ramps ──────────────────────────

const marbleRunG12Deck: TheoryDeck = {
  gradeBand: 'g1-2',
  weekNumber: 3,
  title: 'Marble Run Science!',
  subject: 'Motion & Transportation',
  slides: [
    {
      emoji: '🎱',
      color: 'blue',
      title: 'What Are We Building?',
      headline: 'A zigzag marble run — the marble travels down 3 shelves into a catcher cup!',
      bullets: [
        'A cardstock **box** with 3 shelves inside — alternating left and right.',
        'The **marble** starts at the top and falls from shelf to shelf.',
        'A **paper cup catcher** at the bottom catches the marble.',
        'Every build is different — YOUR ramp angles decide if it works!',
      ],
      tryThis: 'Predict: do you think the marble will make it all the way to the catcher?',
      speakerNotes: [
        'Hold up the demo run. "Today you\'re building a marble run from scratch — like a mini roller coaster made of cardboard."',
        '"Every single build will look different. The marble doesn\'t know your plan — the ANGLE of your shelves decides everything."',
        'Take hands: who thinks the marble will make it on the first try? Who thinks it won\'t? "Let\'s see — but first, we need to understand the science."',
      ],
    },
    {
      emoji: '🌍',
      color: 'green',
      title: 'Force #1: GRAVITY',
      headline: 'Gravity pulls the marble DOWN the ramp — it\'s our engine!',
      bullets: [
        'Gravity pulls EVERYTHING downward — the marble, you, everything.',
        'On a ramp, gravity pulls the marble **along the slope** and down.',
        'No ramp = marble falls straight down. With a ramp = it rolls down the slope.',
        'Gravity never stops working — it\'s always pulling the marble!',
      ],
      vocab: { word: 'Gravity', definition: 'An invisible force that pulls everything downward toward Earth' },
      tryThis: 'Drop your marble — which direction? Gravity ALWAYS goes the same way.',
      speakerNotes: [
        'Have a kid drop a marble. "See how it goes DOWN? That\'s gravity. It NEVER goes sideways or up."',
        '"Our marble run only works because of gravity — there\'s no battery, no motor. Just gravity."',
        '"The ramp doesn\'t fight gravity — it GUIDES the marble while gravity pulls it down."',
      ],
    },
    {
      emoji: '🛑',
      color: 'red',
      title: 'Force #2: FRICTION',
      headline: 'Friction slows the marble down when it rubs against the ramp.',
      bullets: [
        'Rough surfaces → **MORE friction** → marble slows down faster.',
        'Smooth surfaces → **LESS friction** → marble keeps going.',
        'Our cardstock shelves are fairly smooth — but the marble still loses energy.',
        'Too much friction = marble STOPS before reaching the catcher.',
      ],
      vocab: { word: 'Friction', definition: 'A force that slows things down when two surfaces rub together' },
      tryThis: 'Rub your hands together fast — feel the warmth? That\'s friction making heat!',
      speakerNotes: [
        'Everyone rubs their hands together now. "Feel the warmth? The marble feels that same heat every time it rolls — and it slows down because of it."',
        '"If your marble stops on a shelf, friction probably won. The fix is making the shelf steeper so gravity fights back harder."',
        '"Cardstock has less friction than cardboard — that\'s why we use it for the shelves."',
      ],
    },
    {
      emoji: '📐',
      color: 'orange',
      title: 'Angle = Speed',
      headline: 'Steeper ramp = faster marble. Flatter ramp = slower marble.',
      bullets: [
        '**Steep angle** → gravity pulls harder along the slope → marble goes FASTER.',
        '**Flat angle** → gravity pull is weaker along the slope → marble goes SLOWER.',
        'Too flat → friction wins → marble STOPS on the shelf.',
        'Too steep → marble goes too fast and flies off instead of landing on the next shelf!',
      ],
      vocab: { word: 'Angle', definition: 'How steep or flat the ramp is — controls the marble\'s speed' },
      tryThis: 'Tilt your arm at a steep angle vs. a flat angle — which would a marble roll faster on?',
      speakerNotes: [
        'Hold up a cardstock strip and tilt it steeply — "fast." Then flatten it — "slow. Then even flatter — stops."',
        '"You are in charge of angle. This is the most important design decision you\'ll make today."',
        '"Aim for about 30–45 degrees for each shelf — steep enough to roll but not so steep it bounces off."',
      ],
    },
    {
      emoji: '⚔️',
      color: 'red',
      title: 'Gravity vs. Friction',
      headline: 'Whoever wins decides what our marble does!',
      bullets: [
        '**GRAVITY** wants to pull the marble DOWN the shelf.',
        '**FRICTION** wants to SLOW the marble and STOP it.',
        'If gravity wins → marble rolls all the way! 🎉',
        'If friction wins → marble stops on the shelf. 😬',
        'Steeper shelf = gravity wins. Flatter shelf = friction might win.',
      ],
      tryThis: 'Predict before you build: do you think gravity or friction will win on your run?',
      speakerNotes: [
        '"Every time you test your marble run, you\'re finding out who won — gravity or friction."',
        '"If the marble stops: friction won. Your fix is to make the shelf steeper so gravity fights back."',
        '"If the marble flies off: gravity won too hard! Make the shelf a little flatter. Let\'s build and find out who wins!"',
      ],
    },
    {
      emoji: '🏆',
      color: 'purple',
      title: 'Build Rule to Remember!',
      headline: 'Steep enough = marble beats friction and reaches the catcher!',
      bullets: [
        '**Too flat** → friction wins → marble stops on the shelf.',
        '**Just right** → marble rolls to the edge and falls to the next shelf. ✅',
        '**Too steep** → marble flies off sideways instead of landing below.',
        'Science words today: **GRAVITY · FRICTION · ANGLE · RAMP**',
      ],
      tryThis: 'Ready to build? Remember: if your marble stops, make the shelf steeper. Let\'s go!',
      speakerNotes: [
        '"One rule to remember while you build: if it stops, steeper. If it flies off, flatter."',
        '"Say it with me: steeper = faster. Flatter = slower. Got it? Now let\'s build!"',
        'Hand out materials. Move straight into the base-building step.',
      ],
    },
  ],
}

// ── G3-4 · Marble Run · Gravity + Friction + Momentum ───────────────────────

const marbleRunG34Deck: TheoryDeck = {
  gradeBand: 'g3-4',
  weekNumber: 3,
  title: 'Marble Run Engineering',
  subject: 'Motion & Transportation',
  slides: [
    {
      emoji: '🎱',
      color: 'blue',
      title: 'What Are We Engineering?',
      headline: 'A winding marble run that meets 4 requirements — then race for the fastest time!',
      bullets: [
        '**3+ track sections** — each is a separate piece of track.',
        '**1 curve or turn** — marble changes direction.',
        '**1 obstacle** — accordion fold, straw gate, or cup tunnel.',
        '**A catcher** — marble lands safely in a cup at the end.',
      ],
      tryThis: 'Plan your route BEFORE you tape anything. Engineers design before they build!',
      speakerNotes: [
        'Run the demo marble run in front of the class. "Watch it go — count the sections." Count together.',
        '"Your run has to meet all 4 requirements AND be as fast as possible. Those two goals sometimes fight each other — more sections = more time."',
        '"Engineers solve this every day: make it meet the spec AND make it perform. That\'s your challenge today."',
      ],
    },
    {
      emoji: '🌍',
      color: 'green',
      title: 'Force: GRAVITY',
      headline: 'Gravity pulls the marble down — steeper angle means bigger push along the slope.',
      bullets: [
        'On a ramp, gravity splits into two parts: one pressing INTO the surface, one pushing ALONG the slope.',
        'The **along-slope push** is what accelerates the marble.',
        '**Steeper ramp** → bigger along-slope push → marble gains speed faster.',
        'No motor, no battery — gravity is the ONLY engine in your marble run.',
      ],
      vocab: { word: 'Gravity', definition: 'Force pulling everything toward Earth — the marble\'s only engine' },
      tryThis: 'Which section of your planned run will be fastest? (Steepest = fastest.)',
      speakerNotes: [
        '"Think of it like this: flat surface → gravity pushes straight DOWN into the surface, none along it → marble doesn\'t move. Tilt the surface → some gravity shifts to push the marble forward."',
        '"Steeper = more of gravity\'s force pushes the marble along. This is why the starting ramp must be steep."',
        '"The marble has no engine — the only energy it ever has is what gravity gives it on the starting ramp. So design that first section to be steep!"',
      ],
    },
    {
      emoji: '🛑',
      color: 'red',
      title: 'Force: FRICTION',
      headline: 'Friction steals energy at every surface contact — the marble can\'t get it back.',
      bullets: [
        '**Corrugated cardboard** → rough → HIGH friction → marble slows quickly.',
        '**Smooth cardstock** → lower friction → marble loses less speed.',
        'Curves force the marble sideways → more contact → more friction → more energy lost.',
        'Accordion obstacle = many direction changes → highest friction point in your run.',
      ],
      vocab: { word: 'Friction', definition: 'Resistance force between surfaces — converts the marble\'s kinetic energy to heat' },
      tryThis: 'Feel the corrugated cardboard vs. smooth cardstock. Which creates more friction?',
      speakerNotes: [
        'Pass around a piece of corrugated cardboard and a cardstock strip. "Run your finger along each. Feel the difference? The marble feels that too."',
        '"Every time the marble touches a surface — especially at a curve or accordion fold — it loses a tiny bit of energy to friction. Enough lost energy and the marble stops."',
        '"Your obstacle is deliberately creating friction. The challenge is: enough to be an obstacle, not so much the marble dies there."',
      ],
    },
    {
      emoji: '💨',
      color: 'orange',
      title: 'MOMENTUM',
      headline: 'A fast marble keeps moving even on flat sections — momentum carries it through.',
      bullets: [
        '**Momentum** = mass × velocity. The faster and heavier, the more momentum.',
        'A steep starting ramp builds HIGH momentum early — marble "coasts" through flatter parts.',
        'Low momentum at the start → marble dies at the obstacle or on a flat section.',
        'Think of it like a cyclist: big speed on the downhill keeps them going uphill.',
      ],
      vocab: { word: 'Momentum', definition: 'A moving object\'s tendency to keep moving — mass × velocity' },
      tryThis: 'Why does your starting ramp NEED to be steep? (To build enough momentum for the whole run!)',
      speakerNotes: [
        '"This is the key insight for today: the starting ramp doesn\'t just launch the marble — it stores energy as momentum that the marble USES for the rest of the run."',
        '"A marble that starts slowly will lose ALL its momentum before it reaches the catcher. A marble that starts fast can push through friction and obstacles."',
        '"Design rule: if in doubt, make the first ramp steeper. You can always flatten it later. A marble with too much momentum is easier to fix than one with too little."',
      ],
    },
    {
      emoji: '🥤',
      color: 'blue',
      title: 'Energy Transfer at the Catcher',
      headline: 'When the marble hits the cup, its kinetic energy transfers — tape the cup or it flies away!',
      bullets: [
        '**Kinetic energy** = energy of a moving object.',
        'Marble hits cup → kinetic energy transfers to cup → cup tries to slide.',
        'Cup not taped → cup slides away, marble bounces out.',
        'Cup firmly taped → energy is absorbed, marble stops inside.',
        'Same principle as highway crash barriers — absorb energy to stop vehicles safely.',
      ],
      vocab: { word: 'Kinetic Energy', definition: 'The energy of a moving object — depends on its mass and speed' },
      tryThis: 'Tape your catcher cup FIRMLY. If it moves when the marble arrives, it\'s not taped enough.',
      speakerNotes: [
        '"Kinetic energy is why the catcher matters. The marble has been building speed — all that energy has to go somewhere when it stops."',
        '"Untaped cup: energy goes into sliding the cup. Taped cup: energy is absorbed by the tape and base. Same physics as car airbags and crumple zones."',
        '"Rule: always tape the catcher cup before you test. A marble that escapes is a slip hazard — and your run doesn\'t count."',
      ],
    },
    {
      emoji: '🏆',
      color: 'green',
      title: 'Engineer for SLOW',
      headline: 'Flatter + rougher + more turns + more sections = slowest time. Slowest winner wins!',
      bullets: [
        '**Flatter angles** → less gravity along slope → marble barely moves.',
        '**More direction changes** → more energy lost at each turn.',
        '**Corrugated cardboard** → more friction → marble loses more speed.',
        '**More sections** → more track contact → more friction → more time.',
        'Vocab: **GRAVITY · FRICTION · MOMENTUM · KINETIC ENERGY · VELOCITY · ANGLE**',
      ],
      tryThis: 'After you time your run — what ONE change would make it SLOWER? Predict it, then test it.',
      speakerNotes: [
        '"Making something go slower on purpose is HARDER than making it fast. You need real precision — too slow and it stops. Just slow enough and you win."',
        '"Your four levers: flatter angles, more sections, more friction surfaces, tighter curves. Use all of them."',
        '"Real world: speed limiters on cars, drag chutes on dragsters, water resistance — all engineering to control and slow motion. Time to plan — arrows on your base before you tape anything. Go!"',
      ],
    },
  ],
}

// ── G1-2 · Paper Fan · Wind + Stored Energy + Spinning ─────────────────────

const paperFanG12Deck: TheoryDeck = {
  gradeBand: 'g1-2',
  weekNumber: 4,
  title: 'Paper Fan Science!',
  subject: 'Energy & Wind',
  slides: [
    {
      emoji: '🌀',
      color: 'orange',
      title: 'What Did We Build?',
      headline: 'A fan that makes WIND — no battery needed!',
      bullets: [
        'Fan blade + skewer + string + cup.',
        'Pull the string → fan spins → makes WIND! 💨',
      ],
      speakerNotes: [
        'Hold up a finished demo fan. "No motor, no battery — just a string and paper."',
        'Pull slowly. "See? The string makes it spin. The spin makes wind!"',
        '"Today we find out WHY."',
      ],
    },
    {
      emoji: '💨',
      color: 'blue',
      title: 'What is WIND?',
      headline: 'Wind is just AIR that is MOVING!',
      bullets: [
        'Still air → no wind. Moving air → WIND!',
        'Our fan blades push air to make wind.',
      ],
      vocab: { word: 'Wind', definition: 'Air that is moving' },
      tryThis: 'Wave your hand fast in front of your face — you just made wind!',
      speakerNotes: [
        '"Air is all around us — but we can\'t feel it when it\'s still."',
        '"Wave your hand! Feel that? You moved air. You made wind!"',
        '"Our fan does the same thing, but faster."',
      ],
    },
    {
      emoji: '🎁',
      color: 'green',
      title: 'Storing Energy',
      headline: 'Winding the string STORES energy — like a wind-up toy!',
      bullets: [
        'The more you wind, the more energy stored.',
        "It's waiting... ready to go!",
      ],
      vocab: { word: 'Stored Energy', definition: 'Energy saved up and ready to use' },
      tryThis: 'Wind the string tight. Can you feel it trying to spin back?',
      speakerNotes: [
        '"Like a wind-up toy car — more wind = more energy stored."',
        '"Our string does the same thing. Winding = storing energy."',
      ],
    },
    {
      emoji: '🚀',
      color: 'red',
      title: 'Release the Energy!',
      headline: 'Pull the string → energy comes out → fan SPINS → WIND!',
      bullets: [
        'Pull → skewer spins → fan spins → pushes air → wind!',
        'Pull FASTER = more wind!',
      ],
      tryThis: 'Try slow vs fast. Which makes more wind?',
      speakerNotes: [
        '"Say it with me: pull → spin → push air → wind!"',
        '"Pull fast, pull slow. What changes?"',
      ],
    },
    {
      emoji: '🌍',
      color: 'purple',
      title: 'Fans Everywhere!',
      headline: 'People have used spinning fans for thousands of years!',
      bullets: [
        '🪭 Hand fans · 💨 Electric fans · 🌬️ Wind turbines · ✈️ Propellers',
        'All use the same idea: spinning blades move air!',
      ],
      tryThis: 'Can you think of another spinning thing that moves air?',
      speakerNotes: [
        '"3,000 years ago people used hand fans in China and Japan!"',
        '"Wind turbines go backwards — wind spins the fan, makes electricity."',
        '"One idea: spinning = moving air. It\'s everywhere!"',
      ],
    },
    {
      emoji: '🏆',
      color: 'orange',
      title: 'What We Discovered!',
      headline: 'Wind string → store energy → pull → spin → WIND!',
      bullets: [
        '💨 Wind = moving air.',
        '🎁 Winding = storing energy. 🚀 Pulling = releasing it.',
      ],
      tryThis: 'Tell the person next to you: "I made wind by ___."',
      speakerNotes: [
        '"No battery, no motor — just a string and energy YOU put in."',
        '"That\'s engineering — store energy, release it, make something happen!"',
      ],
    },
    {
      emoji: '🙋',
      color: 'blue',
      title: "Let's Review!",
      headline: 'Shout out the answers!',
      bullets: [
        '❓ What is WIND? → Moving air!',
        "❓ What does winding do? → Stores energy!  ❓ What makes it spin? → Pulling the string!",
      ],
      tryThis: "Ready to build and make real wind? Let's GO! 🌀",
      speakerNotes: [
        '"Quick fire — I ask, you shout!"',
        '"What is wind? / What does winding do? / What makes it spin?"',
        '"You\'ve got the science. Materials are out — GO!"',
      ],
    },
  ],
}


// ── G3-4 · Paper Fan · Propellers + Energy Conversion + Blade Design ─────────

const paperFanG34Deck: TheoryDeck = {
  gradeBand: 'g3-4',
  weekNumber: 4,
  title: 'Paper Fan: Propeller Science',
  subject: 'Energy & Engineering',
  slides: [
    {
      emoji: '🌀',
      color: 'orange',
      title: 'What Did We Build?',
      headline: 'A string-powered propeller. Let\'s use the right words.',
      bullets: [
        'A **propeller** is a spinning fan with curved blades that pushes against air or water to move something forward.',
        'When the propeller spins fast, the curved blades slice through the air and shove it backward.',
        'Skewer = **axle** (spinning shaft) · Wound string = **stored potential energy**',
      ],
      vocab: { word: 'Propeller', definition: 'A rotating blade with curved surfaces that converts spin into airflow or thrust' },
      challenge: 'The string is wound 10 times. If each full wind = 1 rotation of the blade, how many spins do you get? What if wound 20 times?',
      speakerNotes: [
        'Point to each part: "This curved blade — we call it a propeller. This stick — the axle. The wound string — stored energy."',
        '"Same thing as a fan, but now we use the right words."',
        '"Ask the challenge question and let them guess before you move on."',
      ],
    },
    {
      emoji: '💨',
      color: 'blue',
      title: 'Airflow & Thrust',
      headline: 'Push air backward → a force called THRUST shoots forward.',
      bullets: [
        'Propeller blades shove air backward → **thrust** shoots the vehicle forward.',
        '**Thrust** = the force created by pushing air (or water) in one direction.',
        'The faster it spins, the more air pushed per second → more thrust.',
      ],
      vocab: { word: 'Thrust', definition: 'The forward force created when a propeller pushes air or water backward' },
      challenge: 'If the fan spins twice as fast, do you get exactly twice the wind? More? Less? Predict first, then test after you build.',
      speakerNotes: [
        '"Blades push air backward → that creates a push forward. We call that push thrust."',
        '"Think of a boat propeller pushing water backward — the boat goes forward. Same idea."',
        '"Ask them to predict the challenge before building — they\'ll find out when they test."',
      ],
    },
    {
      emoji: '🎁',
      color: 'green',
      title: 'Potential Energy',
      headline: 'Winding the string stores potential energy — like a compressed spring.',
      bullets: [
        '**Potential energy** = stored energy waiting to be released.',
        'Each wind of the string adds more potential energy to the system.',
        'More winds = more potential energy = longer / faster spin.',
        'The tighter the wind, the more energy density in the string.',
      ],
      vocab: { word: 'Potential Energy', definition: 'Stored energy — in our fan, it\'s held in the wound string, ready to release' },
      challenge: 'Wind 5 turns vs 10 turns. Time how long the fan spins each time. Is the ratio exactly 2:1? Why or why not?',
      speakerNotes: [
        '"Wind the string — you\'re storing energy. Nothing is happening yet, but the energy is there, waiting."',
        '"Like a stretched rubber band — pull it back and it\'s ready to go."',
        '"They\'ll test this with the challenge — let them discover if 10 winds = exactly double the spin time."',
      ],
    },
    {
      emoji: '🚀',
      color: 'red',
      title: 'Energy Conversion Chain',
      headline: 'Potential → Kinetic (spin) → Kinetic (airflow). Energy changes form, never disappears.',
      bullets: [
        '**Potential energy** (wound string) → **Kinetic energy** (spinning axle)',
        '**Kinetic energy** (spinning axle) → **Kinetic energy** (moving air = airflow)',
        'Some energy is lost to **friction** at the cup hole and the string.',
        'Energy lost to friction = heat. That\'s why the cup hole gets slightly warm.',
      ],
      vocab: { word: 'Kinetic Energy', definition: 'Energy of motion — the spinning axle and moving air both have kinetic energy' },
      challenge: 'What limits the top spin speed of the fan? Name two sources of friction in the system.',
      speakerNotes: [
        '"Energy doesn\'t disappear — it just changes shape. Stored energy becomes spinning, spinning becomes wind."',
        '"Where does the energy go that doesn\'t become wind? Friction — heat at the hole, drag on the string."',
        '"For the challenge: the two friction spots most kids find are the cup hole and the string itself."',
      ],
    },
    {
      emoji: '🌍',
      color: 'purple',
      title: 'Propellers in the Real World',
      headline: 'Same principle — from toy fans to jet engines.',
      bullets: [
        '✈️ **Airplane propeller** — spins to push air back, pulling plane forward.',
        '🚁 **Helicopter rotor** — horizontal propeller generates lift, not forward thrust.',
        '🌬️ **Wind turbine** — propeller in REVERSE: wind spins it → generates electricity.',
        '🚢 **Ship propeller** — same physics, but in water (denser fluid = more thrust per spin).',
      ],
      challenge: 'Describe (or sketch) the energy chain for a wind turbine. Start with "wind (kinetic energy)" and end with "electricity". How many steps in between?',
      speakerNotes: [
        '"Our fan uses energy to make wind. A wind turbine does the opposite — wind makes energy."',
        '"Point at each card and ask kids what they think each one does."',
        '"The challenge gets them to think backwards through the energy chain."',
      ],
    },
    {
      emoji: '🏆',
      color: 'orange',
      title: 'Engineering Challenge Preview',
      headline: 'After you build: test two blade designs and measure which makes more wind.',
      bullets: [
        '**Variable 1 — Blade angle (pitch):** flat vs tilted. Which pushes more air?',
        '**Variable 2 — Blade width:** narrow vs wide. How does area affect airflow?',
        'Hold a strip of tissue 10 cm from the blade. More deflection = more wind.',
        '**Rule:** change ONE variable at a time. Control everything else.',
      ],
      challenge: 'Predict before you test: will a wider blade or a more tilted blade produce more wind? Write your prediction and your reasoning.',
      speakerNotes: [
        '"After they build, they can change the blade shape and test which makes more wind."',
        '"Remind them: change only ONE thing at a time, or they won\'t know what caused the difference."',
        '"The tissue strip trick is simple — hold it in front of the fan and see how much it moves."',
      ],
    },
    {
      emoji: '🙋',
      color: 'blue',
      title: 'Let\'s Review!',
      headline: 'Name the concepts — use the right words.',
      bullets: [
        '❓ What do we call the fan blade? → **Propeller**',
        '❓ What energy is stored in the wound string? → **Potential energy**',
        '❓ What does the propeller produce? → **Thrust / airflow**',
        '❓ What\'s the full energy chain? → **Potential → Kinetic (spin) → Kinetic (airflow)**',
      ],
      challenge: 'If you could make ONE change to get the most wind possible from the same number of winds — what would you change and why?',
      speakerNotes: [
        '"Quick-fire questions — point to students and get them to shout answers."',
        '"For the final challenge, any well-reasoned answer works — wider blade, tilted blade, less friction at the hole."',
        '"Then send them off to build!"',
      ],
    },
  ],
}

// ── G1-2 · Plastic Bag Parachute · Air Resistance ───────────────────────────

const parachuteG12Deck: TheoryDeck = {
  gradeBand: 'g1-2',
  weekNumber: 5,
  title: 'Parachute Science!',
  subject: 'Air & Forces',
  slides: [
    {
      emoji: '🍂',
      color: 'blue',
      title: 'What Falls Faster?',
      headline: 'Drop a feather and a stone — which hits the ground first?',
      bullets: [
        'The **stone** wins — it is heavy and cuts through the air.',
        'The **feather** drifts slowly — air pushes up against it.',
        'Air is not empty! It pushes back on things that fall through it.',
        'That push is called **AIR RESISTANCE**.',
      ],
      vocab: { word: 'Air Resistance', definition: 'The push that air gives to a falling object' },
      tryThis: 'Drop a flat sheet of paper. Now scrunch it into a tight ball and drop it again. Which is faster? Why?',
      speakerNotes: [
        '"Hold up a feather (or tissue) in one hand and a coin in the other. Drop at the same time."',
        '"Ask: why did they land at different times? Lead them to: the feather has more surface touching the air."',
        '"Then reveal the word: Air Resistance."',
      ],
    },
    {
      emoji: '💨',
      color: 'green',
      title: 'Air Resistance — the Invisible Cushion',
      headline: 'Air pushes BACK on things that move through it.',
      bullets: [
        'The **bigger** the surface, the **more** air pushes back.',
        'A tiny pebble has very little surface — air barely slows it.',
        'A big flat bag has **lots** of surface — air pushes up hard!',
        'More surface = more air resistance = **slower fall**.',
      ],
      vocab: { word: 'Surface Area', definition: 'How much of an object is touching the air' },
      speakerNotes: [
        '"Show your hand flat and then edge-on. Which has more surface touching the air?"',
        '"Bigger surface = more air molecules bumping into it = more push back up."',
      ],
    },
    {
      emoji: '🛍️',
      color: 'orange',
      title: 'Why Your Parachute Works',
      headline: 'The big plastic square catches air — and that slows everything down!',
      bullets: [
        'As the bag falls, air **piles up** underneath and pushes up.',
        'The cup + tan bark chips are pulled DOWN by **gravity**.',
        'Air pushing UP vs gravity pulling DOWN — they fight each other!',
        'When they balance, the parachute falls **slowly and gently**.',
      ],
      tryThis: 'What happens if you use a BIGGER bag? Try it after you build!',
      speakerNotes: [
        '"Draw two arrows on the board: one pointing up (air), one pointing down (gravity)."',
        '"Ask: which arrow wins if the bag is tiny? Which wins if the bag is huge?"',
      ],
    },
    {
      emoji: '🚀',
      color: 'purple',
      title: 'Your Challenge Today!',
      headline: 'Build it, drop it, improve it — and enter your score!',
      bullets: [
        '🛍️ **Build**: tape strings to a plastic bag square and a cup.',
        '🌿 **Test**: drop with tan bark chips — count how many it carries!',
        '🔬 **Improve**: change ONE thing (bigger bag? shorter strings?).',
        '📊 **Record**: enter your best tan bark count on the class chart.',
      ],
      speakerNotes: [
        '"Remind them: change only ONE thing at a time so they know what helped."',
        '"The class chart shows everyone\'s best score — who can carry the most chips?"',
      ],
    },
  ],
}

// ── G3-4 · Origami Parachute · Drag + Terminal Velocity ──────────────────────

const parachuteG34Deck: TheoryDeck = {
  gradeBand: 'g3-4',
  weekNumber: 5,
  title: 'Parachute Engineering',
  subject: 'Forces & Air Resistance',
  slides: [
    {
      emoji: '⬇️',
      color: 'blue',
      title: 'Two Forces, One Race',
      headline: 'Gravity pulls down. Air resistance pushes up. They are always fighting.',
      bullets: [
        '**Gravity** pulls every object downward — always, no exceptions.',
        '**Air resistance (drag)** pushes back in the opposite direction of motion.',
        'When gravity > drag: the object **speeds up**.',
        'When drag = gravity: speed stops increasing — constant fall.',
      ],
      vocab: { word: 'Forces', definition: 'Pushes or pulls acting on an object — here, gravity (down) vs drag (up)' },
      speakerNotes: [
        '"Draw the two force arrows. Gravity always the same. Drag gets bigger as speed increases."',
        '"Key question: what happens to drag as the object falls faster?"',
      ],
    },
    {
      emoji: '💨',
      color: 'green',
      title: 'Drag — What Changes It?',
      headline: 'Drag depends on surface area, shape, and speed.',
      bullets: [
        '**Surface area**: bigger canopy → more air molecules hit it → more drag.',
        '**Shape**: a dome cups air underneath — more effective than a flat sheet.',
        '**Speed**: fall faster → more drag. This self-corrects the fall speed!',
        '**Weight of payload**: heavier = gravity wins more = need bigger canopy.',
      ],
      vocab: { word: 'Drag', definition: 'The scientific name for air resistance — opposes motion through air' },
      challenge: 'If you double the canopy area, what happens to drag — double, more than double, or less than double? Why?',
      speakerNotes: [
        '"Dome shape is key — it traps air underneath like a cup."',
        '"Flat plastic just deflects air sideways. A dome holds it."',
      ],
    },
    {
      emoji: '🏁',
      color: 'purple',
      title: 'Terminal Velocity',
      headline: 'Every falling object reaches a maximum speed — then stays there.',
      bullets: [
        'At first: gravity > drag → object **speeds up**.',
        'As speed increases: drag increases too (more air hitting it per second).',
        'Eventually: **drag = gravity** → no more acceleration → constant speed.',
        'That top speed is called **terminal velocity**.',
        'Parachute goal: make terminal velocity as LOW as possible.',
      ],
      vocab: { word: 'Terminal Velocity', definition: 'The constant maximum speed reached when drag equals gravity' },
      challenge: 'A skydiver without a parachute reaches ~200 km/h. With one: ~20 km/h. What does the parachute change — gravity, or drag?',
      speakerNotes: [
        '"Terminal velocity sounds fancy but the idea is simple: drag keeps growing until it matches gravity."',
        '"Then: no net force, so no acceleration, so constant speed. That\'s the goal of a parachute!"',
      ],
    },
    {
      emoji: '📐',
      color: 'orange',
      title: 'Designing Your Origami Parachute',
      headline: 'Three variables decide how well your dome works.',
      bullets: [
        '**Canopy area**: your folded dome — bigger = more drag.',
        '**String length**: longer strings let the dome open fully before the basket jerks.',
        '**Payload weight**: more coins = more gravity = needs more drag to balance.',
        'The **dome shape** cups air — flat plastic just deflects it sideways.',
      ],
      challenge: 'Predict before you drop: how many coins will your parachute carry before it collapses? Write your prediction and your reasoning.',
      speakerNotes: [
        '"Get them to predict before the first drop — science starts with a hypothesis."',
        '"String length is often overlooked — too short and the dome can\'t open in time."',
      ],
    },
    {
      emoji: '🏆',
      color: 'red',
      title: 'Engineering Challenge',
      headline: 'Build → test → measure → improve. One variable at a time.',
      bullets: [
        '📐 **Build**: fold the paper dome + origami basket, connect with 4 equal strings.',
        '📏 **Measure**: drop height (cm) and coins carried → enter on the class chart.',
        '🔬 **Improve**: change ONE variable — string length, canopy, or payload.',
        '🏆 **Score**: most coins + highest drop height wins.',
      ],
      challenge: 'At what point does adding one more coin tip your parachute from "drifts down" to "plummets"? Observe carefully — what does terminal velocity look like?',
      speakerNotes: [
        '"Stress: change ONE variable only. This is controlled experimentation."',
        '"The failure point question is excellent — watch their faces when it suddenly drops fast. That\'s physics happening!"',
      ],
    },
  ],
}

// ── Curtner · Turkey Launch Catapult · Lever + Fulcrum ───────────────────────

const catapultDeck: TheoryDeck = {
  gradeBand: 'both',
  weekNumber: 1,
  title: 'Turkey Launch Science!',
  subject: 'Simple Machines: Lever',
  slides: [
    {
      emoji: '🚀',
      color: 'orange',
      title: 'What Did We Build?',
      headline: 'A catapult is a LEVER — a beam that pivots and flings things!',
      bullets: [
        'Two criss-cross layers of popsicle sticks — a base and a top.',
        'The top is TIED to the base on one side — that tie is the hinge.',
        'A bottle cap on the free end holds the turkey.',
        'Press the cup end down, let go — the turkey FLIES!',
      ],
      tryThis: 'Before we build — what do you think makes the turkey fly?',
    },
    {
      emoji: '⚖️',
      color: 'blue',
      title: 'What is a Lever?',
      headline: 'A lever is a beam that pivots on a point — the fulcrum.',
      bullets: [
        '**BEAM** — the long part that moves (our top criss-cross).',
        '**FULCRUM** — the pivot point it turns on (the tie on one side + the base).',
        '**LOAD** — what we want to move (the turkey!).',
        '**EFFORT** — the push we give it (your hand pressing down).',
      ],
      vocab: { word: 'Lever', definition: 'A beam that pivots on a fulcrum to move a load' },
      tryThis: 'Can you spot a lever in the classroom right now?',
    },
    {
      emoji: '🔗',
      color: 'green',
      title: 'The Tie Is the Secret!',
      headline: 'Tying the top to the bottom on one side makes a hinge — that is what launches the turkey.',
      bullets: [
        'The tie holds the top to the base on ONE side only.',
        'That side stays put — it is the hinge (the fulcrum).',
        'The other side is FREE — press it down, and it stores energy.',
        'Let go — the free side snaps UP, and the turkey flies into the cup!',
      ],
      vocab: { word: 'Fulcrum', definition: 'The fixed point a lever pivots on' },
      tryThis: 'Press the cup end down slowly, then let go fast. What happens?',
    },
    {
      emoji: '🌍',
      color: 'purple',
      title: 'Levers Everywhere!',
      headline: 'You just built a lever — the same simple machine used all around you!',
      bullets: [
        '🪜 **Seesaw** — beam + fulcrum in the middle + two loads!',
        '✂️ **Scissors** — two levers joined at a fulcrum.',
        '⚖️ **Balance scale** — a lever that measures weight.',
        '🦾 **Crowbar** — a lever that lifts heavy things.',
      ],
      tryThis: 'Find 2 levers at home tonight. What is the beam, the fulcrum, and the load?',
    },
  ],
}

// ── W12 Rube Goldberg Machine ─────────────────────────────────────────────────
const rubeGoldbergG12Deck: TheoryDeck = {
  gradeBand: 'g1-2',
  weekNumber: 12,
  title: 'Rube Goldberg Machine Challenge!',
  subject: 'Chain Reactions · Energy Transfer',
  slides: [
    {
      emoji: '⚙️',
      title: 'Your Challenge',
      headline: 'Build a chain reaction machine — one push sets off the whole thing!',
      bullets: [
        'Roll the car down the ramp to knock over the domino line',
        'The last domino tips the marble cup',
        'The marble rolls into the catching cup',
        'Marble in the cup = SUCCESS! 🎉',
      ],
      color: 'orange',
      challenge: 'As a team, decide who builds each step: ramp, domino line, marble cup, catching cup. Then connect them!',
    },
  ],
}

const rubeGoldbergG34Deck: TheoryDeck = {
  gradeBand: 'g3-4',
  weekNumber: 12,
  title: 'Rube Goldberg Machine Challenge!',
  subject: 'Chain Reactions · Energy Transfer · Engineering Design',
  slides: [
    {
      emoji: '⚙️',
      title: 'Your Challenge',
      headline: 'Engineer a 4-step chain reaction that transfers energy from start to finish — no touching allowed after launch!',
      bullets: [
        'Car rolls down ramp → kinetic energy hits the first domino',
        'Domino chain cascades → potential energy converts step by step',
        'Last domino topples the marble cup → marbles launch off the table',
        'Marbles land in the catching cup → SUCCESS! Track your tries and your time.',
      ],
      color: 'orange',
      challenge: 'Sketch the energy transfer at each step before you build. Then: build, test, debug, iterate. How many tries does it take to run the full chain?',
    },
  ],
}

// ── Periscope · Light & Reflection (Curtner STEAM Week 2) ───────────────────

const periscopeDeck: TheoryDeck = {
  gradeBand: 'both',
  weekNumber: 2,
  title: 'Periscope Science!',
  subject: 'Light & Reflection',
  slides: [
    {
      emoji: '🔭',
      color: 'blue',
      title: 'What Did We Build?',
      headline: 'A periscope lets you see over and around things — using just two mirrors!',
      bullets: [
        'A tall cardstock tube you cut, folded, and glued.',
        'Two mirrors stuck inside — one at the top, one at the bottom.',
        'Look through the bottom and you can see what is above the top!',
        'No batteries, no wires — just light and mirrors.',
      ],
      tryThis: 'Before we build — what do you think the mirrors do inside the tube?',
    },
    {
      emoji: '💡',
      color: 'orange',
      title: 'Light Travels in Straight Lines',
      headline: 'Light always moves straight — it cannot bend around a corner on its own.',
      bullets: [
        'Light from an object travels in a straight line to your eye.',
        'A wall or a book blocks the light — so you cannot see past it.',
        'A periscope does not bend light. It BOUNCES light around the corner.',
        'The mirrors are the trick — they change the light’s direction.',
      ],
      vocab: { word: 'Light', definition: 'Energy that travels in straight lines from a source to your eye' },
      tryThis: 'Shine a flashlight at the wall — the spot is straight ahead, never around the corner.',
    },
    {
      emoji: '🪞',
      color: 'green',
      title: 'Mirrors Reflect Light',
      headline: 'A mirror bounces light off at the same angle it came in — angle in = angle out.',
      bullets: [
        'Light hits a mirror and bounces off — that is called REFLECTION.',
        'The angle light comes in at is the same angle it goes out at.',
        'Tilt a mirror and the light goes a different way. That is how we steer it!',
        'A flat mirror gives a clear image. A bent mirror gives a wobbly one.',
      ],
      vocab: { word: 'Reflection', definition: 'Light bouncing off a surface — angle in equals angle out' },
      tryThis: 'Hold a mirror and tilt it — watch the light spot move on the wall!',
    },
    {
      emoji: '📐',
      color: 'purple',
      title: 'Why 45 Degrees?',
      headline: 'Both mirrors sit at 45 degrees — that turns the light exactly 90 degrees, twice.',
      bullets: [
        'The TOP mirror catches light coming from in front and bounces it DOWN the tube.',
        'The BOTTOM mirror catches that light and bounces it FORWARD to your eye.',
        'Each mirror turns the light 90 degrees. Two turns = light goes around the corner.',
        'If a mirror is flat or too steep, the light misses the next mirror and you see darkness.',
      ],
      vocab: { word: 'Angle', definition: 'How tilted something is — our mirrors sit at 45 degrees' },
      tryThis: 'If your view is dark, check: are both mirrors tilted at 45 degrees?',
    },
    {
      emoji: '🌍',
      color: 'red',
      title: 'Real Periscopes!',
      headline: 'The same mirror trick is used in submarines, tanks, and science labs!',
      bullets: [
        '🚢 **Submarines** — a periscope lets the crew see above the water while staying hidden below.',
        '🪖 **Tanks** — soldiers look out without opening the hatch.',
        '🔬 **Telescopes** — big mirrors gather light from faraway stars.',
        '🏠 **Around corners** — some buildings use mirrors so people can see around a blind corner.',
      ],
      tryThis: 'Where else have you seen a mirror used to see around something?',
    },
    {
      emoji: '📚',
      color: 'green',
      title: 'New Words We Learned!',
      headline: 'Four science words you can use to explain your periscope.',
      bullets: [
        '**LIGHT** — Energy that travels in straight lines to your eye.',
        '**REFLECTION** — Light bouncing off a surface.',
        '**MIRROR** — A smooth, shiny surface that reflects light clearly.',
        '**ANGLE** — How tilted something is — our mirrors sit at 45 degrees.',
      ],
      tryThis: 'Can you use all 4 words in one sentence to explain your periscope?',
    },
    {
      emoji: '🙋',
      color: 'orange',
      title: 'Let’s Review!',
      headline: 'Four quick questions — shout out the answers!',
      bullets: [
        '❓ Does light bend around a corner on its own? → **No — it travels straight!**',
        '❓ What does a mirror do to light? → **It REFLECTS it — angle in = angle out!**',
        '❓ Why are our mirrors at 45 degrees? → **Each one turns the light 90 degrees!**',
        '❓ What do submarines use a periscope for? → **To see above the water while staying hidden!**',
      ],
    },
    {
      emoji: '🔬',
      color: 'purple',
      title: 'You are ENGINEERS!',
      headline: 'You built it. You tested it. You figured out WHY. That’s science!',
      bullets: [
        '💡 **Light** travels in straight lines.',
        '🪞 **Mirrors** reflect light — angle in = angle out.',
        '📐 **45 degrees** turns the light exactly 90 degrees, twice.',
        '🔭 **Two mirrors** let you see over and around anything!',
      ],
      tryThis: 'Tell someone at home: "I built a periscope and I can see over a wall with just two mirrors!"',
    },
  ],
}

// ── Curtner Week 3 · Gingerbread Earthquake House · Triangles + Earthquakes ──

const gingerbreadDeck: TheoryDeck = {
  gradeBand: 'both',
  weekNumber: 3,
  title: 'Gingerbread Earthquake House!',
  subject: 'Triangles & Earthquakes',
  slides: [
    {
      emoji: '🏠',
      color: 'orange',
      title: 'What Are We Building?',
      headline: 'A gingerbread house frame that can survive an earthquake — built from marshmallows and skewers!',
      bullets: [
        'A paper-plate base with 4 big marshmallows at the corners.',
        'Skewer walls and an A-frame roof, held together with mini marshmallows.',
        'Brown paper walls with white-crayon icing on top.',
        'Then the test: we put the plate on a block of books and shake it with a massage gun — that is our earthquake!',
      ],
      tryThis: 'Before we build — what do you think will happen to a plain square house when the ground shakes?',
    },
    {
      emoji: '🌍',
      color: 'red',
      title: 'What Is an Earthquake?',
      headline: 'An earthquake is the ground shaking — it pushes buildings side to side.',
      bullets: [
        'The ground under a building can move suddenly, back and forth.',
        'The bottom of the building moves first — the top lags behind and sways.',
        'That sideways push is what knocks weak buildings over.',
        'Engineers design buildings to sway a little WITHOUT falling down.',
      ],
      vocab: { word: 'Earthquake', definition: 'The ground shaking, pushing buildings side to side' },
      tryThis: 'Put your hands on the table and wiggle it gently — feel how the shake travels up.',
    },
    {
      emoji: '🔲',
      color: 'blue',
      title: 'Squares Are Weak',
      headline: 'A square has 4 sides and 4 wobbly corners — push one side and it squashes into a diamond.',
      bullets: [
        'A square frame can lean sideways without any side breaking.',
        'Its corners are hinges — they bend and fold under a sideways push.',
        'That is why a plain square house falls over in our earthquake test.',
        'Squares are fine for boxes that sit still — not for buildings in a shake.',
      ],
      tryThis: 'Make a square with your fingers — now push one side. See how it squashes?',
    },
    {
      emoji: '🔺',
      color: 'green',
      title: 'Triangles Are Rigid',
      headline: 'A triangle cannot squash — its 3 sides lock its shape. Push it and it pushes back!',
      bullets: [
        'A triangle has 3 sides and 3 corners that cannot move without a side breaking.',
        'Push a triangle from any side — it keeps its shape.',
        'That is why roofs are triangles and bridges are full of triangles.',
        'Engineers say: "Squares are weak, triangles are rigid!"',
      ],
      vocab: { word: 'Rigid', definition: 'Stiff — a shape that cannot bend or squash out of shape' },
      tryThis: 'Make a triangle with your fingers — push it from the side. It does not squash!',
    },
    {
      emoji: '📐',
      color: 'purple',
      title: 'Cross-Bracing = Triangles!',
      headline: 'One diagonal skewer turns a weak square wall into TWO strong triangles.',
      bullets: [
        'A diagonal across a square splits it into two triangles.',
        'Now the wall cannot squash sideways — the triangles lock it in place.',
        'That diagonal is called CROSS-BRACING — it is the most important step today.',
        'Every wall needs one. And the roof gets a cross-tie for the same reason.',
      ],
      vocab: { word: 'Cross-bracing', definition: 'A diagonal piece that turns a square into two strong triangles' },
      tryThis: 'Look at your walls — can you point to every triangle you built?',
    },
    {
      emoji: '🏗️',
      color: 'orange',
      title: 'Real Earthquake-Proof Buildings!',
      headline: 'Real engineers use the same triangle trick in bridges, towers, and houses.',
      bullets: [
        '🌉 **Bridges** — triangle trusses hold up the road and the trains.',
        '🏢 **Tall buildings** — diagonal braces hide inside the walls.',
        '🏠 **Houses in earthquake places** — triangle roof trusses keep the roof on.',
        'You are using the same idea today — with marshmallows!',
      ],
      tryThis: 'Tell someone at home: "Squares are weak, triangles are rigid — and my gingerbread house survived the earthquake!"',
    },
    {
      emoji: '🙋',
      color: 'green',
      title: 'Let’s Review!',
      headline: 'Four quick questions — shout out the answers!',
      bullets: [
        '❓ What does an earthquake do to a building? → **It pushes it side to side!**',
        '❓ Why does a square house fall over? → **Its corners bend and it squashes into a diamond!**',
        '❓ Why is a triangle strong? → **Its 3 sides lock its shape — it cannot squash!**',
        '❓ What does cross-bracing do? → **It turns a square wall into two triangles!**',
      ],
    },
    {
      emoji: '🔬',
      color: 'purple',
      title: 'You are ENGINEERS!',
      headline: 'You built it. You braced it. You tested it. That’s engineering!',
      bullets: [
        '🌍 **Earthquakes** push buildings side to side.',
        '🔲 **Squares** are weak — they squash into diamonds.',
        '🔺 **Triangles** are rigid — they keep their shape.',
        '📐 **Cross-bracing** turns weak squares into strong triangles!',
      ],
      tryThis: 'Earthquake test time — plate on the books, massage gun on, gentle at first. Did your house stay standing?',
    },
  ],
}

// ── Curtner Week 4 · Mini Fan · Motors + Circuits ───────────────────────────

const miniFanDeck: TheoryDeck = {
  gradeBand: 'both',
  weekNumber: 4,
  title: 'Mini Fan!',
  subject: 'Motors & Circuits',
  slides: [
    {
      emoji: '🌀',
      color: 'orange',
      title: 'What Are We Building?',
      headline: 'A real electric fan you hold in your hand — press the button and feel the breeze!',
      bullets: [
        'A **motor** and **propeller** on top, sandwiched between two craft sticks.',
        'A **9V battery** glued on the back of the handle and a **switch** on the front.',
        'A decorated cardstock cover wraps the handle and hides all the wires.',
        'Then the test: hold a tissue in front — your fan should blow it away!',
      ],
      tryThis: 'Watch the tissue in front of the demo fan — what do you think makes it fly?',
    },
    {
      emoji: '⚙️',
      color: 'blue',
      title: 'The Motor: A Tiny Spinning Machine',
      headline: 'Electricity goes in, spinning comes out!',
      bullets: [
        'Inside the motor are **magnets** fixed to the walls.',
        'When electricity flows, the middle part becomes a magnet too.',
        'Magnets **push each other** — so the middle spins and spins.',
        'The metal rod sticking out is the **shaft** — the propeller sits on it and spins too.',
      ],
      vocab: { word: 'Motor', definition: 'A tiny spinning machine — electricity goes in, spinning comes out' },
      tryThis: 'Point to the motor in your parts — can you find the shaft?',
    },
    {
      emoji: '🏠',
      color: 'green',
      title: 'The Circuit: A Complete Loop',
      headline: 'The battery is home. Electricity must make the full round trip!',
      bullets: [
        'Electricity leaves the battery, travels through the wires to the motor.',
        'Then it **must come back home** into the battery — no shortcuts.',
        'Break the loop anywhere and **everything stops** — no spinning at all.',
        'That complete circle is called a **circuit**.',
      ],
      vocab: { word: 'Circuit', definition: 'A complete loop that electricity travels around' },
      tryThis: 'Hold hands in a circle — that is a complete loop. One person lets go… broken! Everything stops.',
    },
    {
      emoji: '🔘',
      color: 'purple',
      title: 'The Switch Is a Gate',
      headline: 'Press the switch and the gate closes — electricity can flow!',
      bullets: [
        'The switch is a **gate** sitting in the loop.',
        '**Press** it: gate closed, loop complete, fan ON.',
        '**Let go**: gate open, loop broken, fan OFF.',
        'One little gate controls the whole fan.',
      ],
      vocab: { word: 'Switch', definition: 'A gate in the circuit — press to close it, let go to open it' },
      tryThis: 'Press and let go on the demo fan — on, off, on, off!',
    },
    {
      emoji: '💡',
      color: 'red',
      title: 'Closed = ON, Open = OFF',
      headline: 'Scientists call it a CLOSED circuit when it is ON — the opposite of a door!',
      bullets: [
        '**Closed circuit** = loop complete, electricity flows, fan ON.',
        '**Open circuit** = loop broken, nothing flows, fan OFF.',
        'A closed door blocks you — but a closed circuit **lets electricity through**.',
        'It is backwards from doors, and that is the fun part to remember!',
      ],
      vocab: { word: 'Closed circuit', definition: 'A complete loop — electricity flows and the fan is ON' },
      tryThis: 'Shout it out: I press the switch — closed or open? ON or OFF?',
    },
    {
      emoji: '🛣️',
      color: 'orange',
      title: 'Red Road Out, Black Road Home',
      headline: 'The red wire is the road out. The black wire is the road back home.',
      bullets: [
        '**Red** = electricity going out — from the battery, through the switch, to the motor.',
        'The motor’s **blue** wire joins the **black** road coming back home to the battery.',
        'Red always means **+** and black always means **−**, like road signs, so we never mix up the ends.',
        'The colours are labels for us — electricity itself does not care!',
      ],
      tryThis: 'Trace the red road with your finger: battery, switch, motor. Now trace the road home.',
    },
    {
      emoji: '💨',
      color: 'blue',
      title: 'Propeller Ramps Push Air',
      headline: 'The blades are tilted like little ramps — spinning, they shove air forward. That is the breeze!',
      bullets: [
        'Flat blades would just stir the air around.',
        '**Tilted** blades push air in one direction — right at your face!',
        'Faster spin = stronger breeze.',
        'The tissue test proves the air is really moving.',
      ],
      vocab: { word: 'Propeller', definition: 'Tilted blades that shove air forward when they spin' },
      tryThis: 'Feel the breeze on your hand — now on your face. Where is it strongest?',
    },
    {
      emoji: '🔬',
      color: 'green',
      title: 'You Are ENGINEERS!',
      headline: 'Build it. Test it. Cover it. That’s engineering!',
      bullets: [
        '🌀 The **motor** spins when the loop is complete.',
        '🔘 The **switch** is the gate: closed circuit ON, open circuit OFF.',
        '🛣️ **Red** road out, **black** road home — blue joins the black road.',
        '⚠️ Safety rule: **press, count to 5, let go and rest** — the motor gets warm if you hold it on.',
      ],
      tryThis: 'Build time! Glue station with your teacher — and remember, test your fan BEFORE the cover goes on.',
    },
  ],
}

// ── W13 Tri Fidget Spinner ────────────────────────────────────────────────────
const fidgetSpinnerG12Deck: TheoryDeck = {
  gradeBand: 'g1-2',
  weekNumber: 13,
  title: 'Tri Fidget Spinner!',
  subject: 'Rotation · Fixed Point · Balance',
  slides: [
    {
      emoji: '🌀',
      title: 'Your Challenge',
      headline: 'Build a spinner that keeps spinning as long as possible!',
      bullets: [
        'Trace and cut out a three-arm spinner from cardstock',
        'Tape one penny to the tip of each arm for weight',
        'Push a toothpick through the center — that is your fixed spinning point!',
        'Flick it and time it — longest spin wins! 🏆',
      ],
      color: 'purple',
      challenge: 'Make sure your three arms are the same size and your toothpick goes right through the center. Then spin and time it — 3 tries, record your best!',
    },
  ],
}

const fidgetSpinnerG34Deck: TheoryDeck = {
  gradeBand: 'g3-4',
  weekNumber: 13,
  title: 'Tri Fidget Spinner!',
  subject: 'Rotation · Angular Momentum · Friction · Engineering Design',
  slides: [
    {
      emoji: '🌀',
      title: 'Your Challenge',
      headline: 'Engineer the longest-spinning fidget spinner — and understand why it keeps going.',
      bullets: [
        'Build a symmetric three-arm cardstock spinner with penny weights at the tips',
        'The farther the pennies from the center, the more angular momentum — it resists stopping!',
        'Precision matters: an off-center axle wobbles, wastes energy, and stops faster',
        'Test, iterate, and hit the leaderboard with your best spin time ⏱️',
      ],
      color: 'purple',
      challenge: 'Variable to test: pennies at the ARM TIPS vs. halfway between center and tip. Build two spinners, time both, and report which lasted longer — and why.',
    },
  ],
}

export const theoryDecks: TheoryDeck[] = [cableCarDeck, wellPulleyDeck, seesawDeck, balanceScaleDeck, marbleRunG12Deck, marbleRunG34Deck, paperFanG12Deck, paperFanG34Deck, parachuteG12Deck, parachuteG34Deck, catapultDeck, periscopeDeck, gingerbreadDeck, miniFanDeck, rubeGoldbergG12Deck, rubeGoldbergG34Deck, fidgetSpinnerG12Deck, fidgetSpinnerG34Deck]

// Returns null if no deck exists for that week — caller should hide the Theory button
export function getTheoryDeck(gradeBand: string, weekNumber: number): TheoryDeck | null {
  return theoryDecks.find(d => d.gradeBand === gradeBand && d.weekNumber === weekNumber) ?? null
}

export const SLIDE_COLORS: Record<string, { bg: string; border: string; text: string; badge: string; headlineBg: string }> = {
  orange: { bg: 'bg-orange-50',  border: 'border-orange-200', text: 'text-orange-900', badge: 'bg-orange-500', headlineBg: 'bg-orange-100' },
  blue:   { bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-900',   badge: 'bg-blue-600',  headlineBg: 'bg-blue-100'   },
  green:  { bg: 'bg-green-50',  border: 'border-green-200',  text: 'text-green-900',  badge: 'bg-green-600', headlineBg: 'bg-green-100'  },
  purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-900', badge: 'bg-purple-600', headlineBg: 'bg-purple-100' },
  red:    { bg: 'bg-red-50',    border: 'border-red-200',    text: 'text-red-900',    badge: 'bg-red-600',   headlineBg: 'bg-red-100'    },
}
