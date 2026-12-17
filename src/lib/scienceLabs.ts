// KeenKids STEAM — Science Lab session content
// Instructor Manual: August 2025 · Mattos & Sinnott Elementary

export interface VocabWord {
  word: string
  definition: string
  color: 'blue' | 'green' | 'orange' | 'purple' | 'red'
}

export interface SessionPhase {
  time: string
  phase: string
  /** Key steps for this phase — rendered as a bullet list */
  instructions: string[]
}

export interface DiscussionQuestion {
  question: string
  answer: string
}

export interface ScienceLab {
  id: string
  date: string          // YYYY-MM-DD (Thursday)
  weekNumber?: number   // 1-based school week number
  emoji: string
  title: string
  conceptShort: string  // 1-line for students
  wowFactor: string
  kidExplanation: string  // simple paragraph for students
  vocab: VocabWord[]
  realWorld: string[]
  // Teacher-only
  materials: string[]
  setupNotes: string[]
  sessionPlan: SessionPhase[]
  discussionQuestions: DiscussionQuestion[]
  scienceBehindIt: string
  safetyNotes: string
  referenceVideo: string
}

export const scienceLabs: ScienceLab[] = [
  {
    id: 'aug-21-fire-extinguisher',
    date: '2026-09-03',
    weekNumber: 1,
    emoji: '🔥',
    title: 'The Invisible Fire Extinguisher',
    conceptShort: 'Chemical Reactions · Carbon Dioxide · Combustion',
    wowFactor: 'Invisible gas puts out a candle — with nothing visibly touching it!',
    kidExplanation:
      'When baking soda and vinegar mix together, they have a chemical reaction — they turn into something completely new! One of the things they make is carbon dioxide gas (CO₂) — the same gas you breathe out right now. CO₂ is heavier than air, so it sinks and sits in the bowl like an invisible liquid. When your instructor pours the bowl over the candles, the CO₂ pushes all the oxygen away from the flames. Fire needs oxygen to burn — so when the oxygen disappears, the fire goes out! This is exactly how a real fire extinguisher works.',
    vocab: [
      { word: 'Chemical Reaction', definition: 'When two things mix and turn into something brand new', color: 'orange' },
      { word: 'Carbon Dioxide (CO₂)', definition: 'An invisible gas — heavier than air and made when baking soda meets vinegar', color: 'blue' },
      { word: 'Fire Triangle', definition: 'Fire needs three things to burn: heat, fuel, and oxygen', color: 'red' },
      { word: 'Combustion', definition: 'The scientific word for burning', color: 'purple' },
      { word: 'Oxygen', definition: 'The part of air that fire needs — CO₂ pushes it away!', color: 'green' },
    ],
    realWorld: [
      '🧯 Real fire extinguishers spray CO₂ — same gas, stored under pressure',
      '🥤 The bubbles in fizzy drinks are CO₂',
      '🧊 Dry ice is frozen CO₂',
      '🚒 Firefighters wear breathing tanks because CO₂ replaces oxygen in enclosed spaces',
    ],
    materials: [
      '1 large wide bowl or container (the bigger the better)',
      '1 box baking soda (at least 4 tablespoons)',
      'White vinegar (at least 1 cup)',
      '4–6 tea light candles',
      'Long matches or a lighter',
      'Measuring spoon (tablespoon)',
      'Optional: food colouring to make the vinegar visible',
    ],
    setupNotes: [
      'Set candles in a row on a fireproof surface — tile or a baking tray',
      'Space candles 5–8cm apart so CO₂ can reach each one',
      'Keep a glass of water nearby as a safety precaution',
      'Practice the pour at home first — angle matters',
      'Do NOT do this near curtains, paper displays or anything flammable',
      'Make sure room ventilation is reasonable — CO₂ dissipates quickly but don\'t do this in a sealed tiny room',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: 'Gather & Hook',
        instructions: [
          'Seat kids in a **semicircle** around the demo table — everyone must be able to see.',
          'Show the unlit candles, bowl, baking soda, and vinegar. Do NOT explain yet.',
          'Ask: *"What do you think happens when I mix these two things?"* — take 3–4 answers.',
          'Ask: *"And what do you think this has to do with these candles?"* — let them guess freely.',
          '**Do not confirm or deny anything. Build the mystery.**',
        ],
      },
      {
        time: '5–10 min',
        phase: 'Predictions',
        instructions: [
          'Ask every kid to make a **silent prediction**: 👍 candles go out · 👎 nothing happens · ✋ not sure.',
          'Count and write the split on the whiteboard.',
          'Ask one 👍 kid and one 👎 kid to explain their reasoning.',
          'Tell everyone: *"Remember your prediction — we\'ll come back to it."*',
        ],
      },
      {
        time: '10–22 min',
        phase: 'Demo',
        instructions: [
          '**STEP 1:** Light all candles one by one. Let kids watch for 20 seconds — build anticipation.',
          '**STEP 2:** Add 4 tablespoons of baking soda to the bowl.',
          '**STEP 3:** Slowly pour 1 cup of vinegar into the bowl. It fizzes dramatically — let kids react!',
          '**STEP 4:** Wait 15 seconds for fizzing to settle. CO₂ is now filling the bowl invisibly.',
          '**STEP 5:** Very slowly tilt the bowl toward the candles and pour the invisible CO₂ over them. **Pour slowly and low — angle matters.** Candles go out one by one.',
          '**STEP 6:** If any candles remain lit, repeat with a fresh baking soda + vinegar mix.',
          '⚠️ **Do not rush this step — the slow reveal is everything.**',
        ],
      },
      {
        time: '22–32 min',
        phase: 'Discussion',
        instructions: [
          'Ask immediately: *"What just happened? What put out the candles?"* — take all answers, do not correct yet.',
          'Ask: *"What did you SEE come out of the bowl?"* (nothing — it was invisible).',
          'Guide toward: **fire needs HEAT + FUEL + OXYGEN**.',
          'Ask: *"What did the CO₂ do to the oxygen?"* (pushed it away).',
          'Ask correct predictors: *"Why did you think it would work?"*',
          'Ask wrong predictors: *"What surprised you?"*',
        ],
      },
      {
        time: '32–37 min',
        phase: 'Explain the Science',
        instructions: [
          'Say: *"Baking soda and vinegar have a **chemical reaction** — they turn into something completely new."*',
          'Ask kids to breathe out — tell them that gas is CO₂. *"It\'s the same gas you just breathed out!"*',
          'Say: *"CO₂ is heavier than air, so it sinks in the bowl like an invisible liquid. When I poured it, it pushed the oxygen away — and without oxygen, fire cannot survive."*',
          '**Write on whiteboard: FIRE = HEAT + FUEL + OXYGEN. Remove any one → fire goes out.**',
        ],
      },
      {
        time: '37–42 min',
        phase: 'Real World Connections',
        instructions: [
          'Ask: *"Where have you seen a fire extinguisher?"* (school hallway, kitchen, car).',
          'Many real extinguishers spray **CO₂** — same gas, stored under pressure.',
          '**CO₂ is also in fizzy drinks** (those bubbles = CO₂) and **dry ice** (frozen CO₂).',
          'Ask: *"Why do firefighters wear breathing tanks?"* (CO₂ replaces oxygen — dangerous in enclosed spaces).',
        ],
      },
      {
        time: '42–47 min',
        phase: 'Draw & Write',
        instructions: [
          'Each kid draws what they saw and writes **one sentence** explaining why the candles went out.',
          '**G1–2:** *"The gas pushed the oxygen away."* is perfect.',
          '**G3–4:** Challenge: write the full **fire triangle** (heat, fuel, oxygen) and identify which element CO₂ removed.',
          'Circulate and ask questions as they draw.',
        ],
      },
      {
        time: '47–50 min',
        phase: 'Share Out',
        instructions: [
          '3–4 kids share their drawing and sentence.',
          'Close with: *"Next time you see a fire extinguisher, you\'ll know exactly what\'s inside and why it works."*',
          '**Optional:** Let 2–3 kids add their own baking soda + vinegar to the bowl and watch the fizz — safe and they love it.',
        ],
      },
    ],
    discussionQuestions: [
      { question: 'What do fires need to keep burning?', answer: 'Heat, fuel, and oxygen — the fire triangle' },
      { question: 'What did the baking soda and vinegar make when they mixed?', answer: 'CO₂ gas — a chemical reaction' },
      { question: 'Why did the CO₂ stay in the bowl instead of floating away?', answer: 'It is heavier than air' },
      { question: 'What would happen if I used a smaller bowl?', answer: 'Less CO₂ — might not reach all candles' },
      { question: 'Where else have you seen CO₂ in everyday life?', answer: 'Fizzy drinks, fire extinguishers, dry ice' },
      { question: 'Why do firefighters wear breathing tanks?', answer: 'CO₂ replaces oxygen — dangerous in enclosed spaces' },
    ],
    scienceBehindIt:
      'When baking soda (sodium bicarbonate) and vinegar (acetic acid) combine they undergo an acid-base chemical reaction. One of the products is carbon dioxide (CO₂) gas. CO₂ is approximately 1.5 times denser than air, which means it sinks and collects at the bottom of the bowl rather than floating away. When poured slowly over the candles, the CO₂ layer displaces the oxygen surrounding the flames. Fire requires three things to burn — heat, fuel and oxygen (the fire triangle). By removing oxygen, the CO₂ extinguishes the flame. This is exactly how CO₂ fire extinguishers work in real life.',
    safetyNotes:
      'Always have a glass of water nearby. Keep candles away from paper, curtains and displays. Use long matches. Never leave candles unattended. Have a responsible adult nearby at all times during the candle phase.',
    referenceVideo:
      'https://www.youtube.com/watch?v=Ten3PJDldcg',
  },

  {
    id: 'sep-10-water-bottle',
    date: '2026-09-10',
    weekNumber: 2,
    emoji: '🙃',
    title: 'The Upside-Down Water Bottle',
    conceptShort: 'Air Pressure · Surface Tension · Buoyancy',
    wowFactor: 'A bottle full of water stays full when flipped upside down — and a toothpick floats UP toward the bottom!',
    kidExplanation:
      'Air pushes on everything around us from every direction, all the time — even though we can\'t see it. Water molecules at the surface cling together and form a stretchy invisible skin called surface tension. When we flip a bottle full of water upside down with mesh over the mouth, the air outside pushes UP against the mesh and the surface tension seals the tiny holes — together they hold all the water inside against gravity! And because wood is lighter than water, a toothpick always floats toward the top of the bottle — which is now the bottom!',
    vocab: [
      { word: 'Air Pressure', definition: 'The invisible push of air in all directions', color: 'blue' },
      { word: 'Surface Tension', definition: 'The stretchy skin water forms at its surface', color: 'green' },
      { word: 'Buoyancy', definition: 'The upward push of water on objects inside it', color: 'orange' },
      { word: 'Dense / Less Dense', definition: 'How heavy something is for its size — wood is less dense than water so it floats', color: 'purple' },
      { word: 'Gravity', definition: 'The force pulling everything downward', color: 'red' },
    ],
    realWorld: [
      '🥤 Drinking straws: you remove air from the straw, outside pressure pushes the drink up',
      '🪟 Suction cups: no air inside = pressure holds them to the wall',
      '🦟 Water strider bugs walk on water using the surface tension skin',
      '⛵ Boats and fish stay up because of buoyancy — water pushes them upward',
      '🌊 Raindrops are round because surface tension pulls them into a ball',
    ],
    materials: [
      '1 glass bottle (teacher demo only)',
      '1 plastic bottle per student pair (ideally 500 ml)',
      'Window screen mesh — cut into squares large enough to cover the bottle mouth',
      'Rubber bands (to secure mesh)',
      'Wooden toothpicks — at least 10 per pair',
      'Trays or baking pans (one per pair — to catch water)',
      'Jug of water to refill bottles',
    ],
    setupNotes: [
      '**Fill ALL bottles completely to the brim before class — zero air gap inside.** Any air bubble will cause the water to fall immediately.',
      'Stretch mesh over each bottle mouth and secure tightly with a rubber band.',
      'Practice the flip at home: palm flat over mesh → flip bottle fast → slowly remove palm. Do it 5 times until it feels natural.',
      'Set up a refill station so pairs can top up their bottles between tries.',
      'Have towels or paper towels handy — there WILL be spills.',
      'Do the demo over a tray so water lands safely.',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: 'Hook & Setup Description',
        instructions: [
          'Gather kids in a close semicircle around the demo table.',
          'Hold up the filled bottle with mesh over the top. Ask: *"What is inside this bottle?"* (water, completely full).',
          'Show the mesh: *"I\'ve stretched this screen over the top. What do you think will happen when I flip it upside down?"*',
          'Say: *"But first — make your prediction. Thumbs UP if you think the water falls out. Thumbs DOWN if you think it stays in."*',
          'Count the split. **Do not confirm or deny.**',
        ],
      },
      {
        time: '5–12 min',
        phase: 'Predictions',
        instructions: [
          'Give kids 2 minutes to write their prediction: *"When the teacher flips it, the water will ___ because ___."*',
          'Ask 2–3 kids to share their reason. Accept all answers without confirming.',
          'Second prediction: *"If I push a wooden toothpick through the mesh into the upside-down bottle — which way will it float? UP toward the bottle bottom, or DOWN toward the mouth?"*',
          'Kids write their second prediction. **Hold that thought.**',
        ],
      },
      {
        time: '12–22 min',
        phase: 'Demo',
        instructions: [
          '**STEP 1 — Flip it:** Palm flat over mesh, count 3-2-1, flip the bottle. Slowly remove palm. THE WATER STAYS IN.',
          '**STEP 2 — Toothpick:** While upside down, push a toothpick through the mesh. It floats UP toward the bottle bottom. Ask: *"Why is the toothpick going UP?"* (wood is lighter than water — always floats toward the top, which is now the bottom).',
          '**STEP 3 — Tilt it:** Slowly tilt the bottle sideways. The water immediately falls out. Ask: *"What changed?"* (air got in — once air enters, the pressure is gone and gravity wins).',
          '**STEP 4 — Push it down:** Hold bottle upside down and let a kid try to push it down into a bowl of water — feels the upward push (buoyancy).',
          'Refill and repeat Step 1 so all kids see it clearly.',
        ],
      },
      {
        time: '22–35 min',
        phase: 'Partner Exploration',
        instructions: [
          'Pairs get their bottle (filled to brim), mesh, rubber band, and toothpicks.',
          '**Challenge 1:** Both partners flip and hold the water in.',
          '**Challenge 2:** Push toothpicks in one at a time — count how many before it leaks. Compare counts with the next pair.',
          '**Challenge 3:** Very slowly tilt the bottle — at what point does it leak? Try to find the tipping angle.',
          '**Challenge 4 (G3–4):** Let in one tiny bubble of air with a finger. What happens instantly?',
          'Circulate and ask: *"Why do you think more toothpicks made it leak?"*',
        ],
      },
      {
        time: '35–43 min',
        phase: 'Discussion & Explain the Science',
        instructions: [
          'Come back together. Ask: *"Were you right about the water?"* Kids check predictions.',
          'Ask: *"Why did the water stay in?"* — guide toward: **air outside pushes UP** + **surface tension seals the mesh holes**.',
          'Ask: *"Why did tilting break it?"* — **air snuck in** — once air enters, the upward push is gone.',
          'Ask: *"Why did the toothpick go UP?"* — **wood is less dense than water** — it always floats toward the water\'s top surface.',
          '**Write on board: AIR PRESSURE · SURFACE TENSION · BUOYANCY**',
          '**G3–4:** *"When you let one air bubble in, what happened?"* — immediately fell — shows air pressure was the key.',
        ],
      },
      {
        time: '43–48 min',
        phase: 'Real World Connections',
        instructions: [
          'Guide toward straws: *"When you drink through a straw, you suck air OUT — what happens?"* (outside pressure pushes drink in).',
          'Suction cups: *"Why do suction cups stick?"* (no air inside = pressure difference holds them).',
          'Surface tension bugs: water striders walk on the "skin" of water.',
          'Buoyancy: boats, fish, submarines all use the upward push of water.',
          '**G3–4:** *"What would happen if the mesh holes were bigger?"* (surface tension can\'t seal them — water falls).',
        ],
      },
      {
        time: '48–50 min',
        phase: 'Draw & Write / Share Out',
        instructions: [
          'Kids draw the upside-down bottle with arrows showing: AIR pushing UP from outside, GRAVITY pulling water DOWN, SURFACE TENSION sealing mesh.',
          '**G1–2:** Circle the force that wins (they balance!) and fill in: "The water stayed in because ___."',
          '**G3–4:** Explain all three phenomena in writing.',
          '2–3 kids share. Close with: *"Two invisible forces — air pressure and surface tension — just defied gravity together. You\'ll see them everywhere now."*',
        ],
      },
    ],
    discussionQuestions: [
      { question: 'Why did the water stay in when the bottle was flipped?', answer: 'Air pressure pushes up from outside + surface tension seals the mesh holes' },
      { question: 'What happened the moment the bottle was tilted?', answer: 'Air got in and the water immediately fell — air pressure was lost' },
      { question: 'Why did the toothpick float UP toward the bottle bottom?', answer: 'Wood is less dense than water so it floats — the top of the water is now at the bottom' },
      { question: 'What is surface tension?', answer: 'A stretchy invisible skin that water molecules form at the surface' },
      { question: 'What is air pressure?', answer: 'The invisible push of air in all directions — from above, below, and all sides' },
      { question: 'Where else do we see air pressure at work?', answer: 'Straws, suction cups, vacuum cleaners, blood pressure' },
    ],
    scienceBehindIt:
      'Atmospheric air pressure (~101 kPa at sea level) acts on all surfaces equally from every direction. When the bottle is inverted over a mesh screen with no air gap inside, the upward atmospheric pressure on the outside of the mesh equals or exceeds the downward pressure of the water column. Simultaneously, surface tension at the water-mesh interface forms a meniscus in each tiny mesh hole, sealing them against air entry. The result: the water is supported by the net upward force of atmospheric pressure against the surface tension membrane. When the bottle is tilted, air enters at the rim, breaking the seal — atmospheric pressure on the water\'s new top surface pushes it down, and the water falls. The toothpick floats upward because wood (density ~0.5–0.8 g/cm³) is less dense than water (1.0 g/cm³) — buoyancy always pushes it toward the top of the water body, which is now the inverted bottom of the bottle.',
    safetyNotes:
      'Use a tray under all bottle experiments to catch spills. The glass bottle is for teacher demo only — give students plastic bottles. Keep towels nearby. This experiment is water only — no risk beyond wet floors.',
    referenceVideo: '',
  },

  {
    id: 'sep-18-water-balloon',
    date: '2026-09-18',
    weekNumber: 3,
    emoji: '🎈',
    title: 'The Water Balloon That Won\'t Pop',
    conceptShort: 'Heat Absorption · Heat Transfer · Specific Heat Capacity',
    wowFactor: 'Put a water-filled balloon directly over a flame — and instead of immediately popping, it survives!',
    kidExplanation:
      'Fire gives off heat energy. When we put an air-filled balloon near the fire, the thin rubber gets hot very quickly and POP — the balloon bursts! But when the balloon is filled with water, the water acts like a giant heat sponge. The heat travels through the rubber and into the water. The water absorbs lots of the heat, so the rubber doesn\'t get hot enough to pop right away. The water inside helps protect the balloon from the fire!',
    vocab: [
      { word: 'Heat Energy', definition: 'Energy that moves from something hotter to something cooler', color: 'red' },
      { word: 'Heat Absorption', definition: 'When a material soaks up heat energy — like a sponge with water', color: 'orange' },
      { word: 'Heat Transfer', definition: 'Heat moving from one object to another — always from hot to cold', color: 'blue' },
      { word: 'Specific Heat Capacity', definition: 'Water can absorb a huge amount of heat before its temperature rises — much more than rubber or air', color: 'purple' },
      { word: 'Temperature', definition: 'A measure of how hot or cold something is', color: 'green' },
    ],
    realWorld: [
      '🚒 Firefighters spray water because water absorbs heat from burning materials',
      '🚗 Car engines use water-based coolant to carry heat away from hot engine parts',
      '🍲 Water absorbs heat while food cooks — that\'s why boiling a pot takes time',
      '🌊 Oceans absorb enormous amounts of heat from the Sun, stabilising Earth\'s climate',
      '🥵 Sweat cools your body because water absorbs heat from your skin as it evaporates',
    ],
    materials: [
      'Balloons — at least 3–4 for the teacher demo',
      'Water',
      'A candle or tea light',
      'Lighter or matches (teacher use only)',
      'Metal tray or baking pan',
      'A bowl or jug of water (to extinguish flame if needed)',
      'Paper towels',
      'Safety goggles for the instructor',
      'Optional: one air-filled balloon for comparison',
      '1–2 backup water balloons per class in case of popping',
    ],
    setupNotes: [
      '**Fill one balloon with water — leave only a tiny air pocket. More water = better result.**',
      'Fill a second balloon with air only (the comparison balloon that will pop dramatically).',
      'Place the candle or tea light in the centre of a metal tray.',
      'Keep a bowl of water nearby to extinguish the flame if needed.',
      'Have 1–2 backup water balloons ready — they occasionally burst.',
      '**PRACTICE at home:** Hold the water-filled part directly over the flame, NOT the knot or air pocket.',
      'Students stay seated at a safe distance. Only the teacher handles the flame.',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: 'Hook & Predictions',
        instructions: [
          'Gather students in a semicircle around the demo table.',
          'Hold up the air-filled balloon. Ask: *"What will happen if I hold this near the flame?"* — let them predict. Most say it will pop.',
          'Now hold up the water-filled balloon. Ask: *"What about this one?"*',
          'Vote: 👍 Thumbs UP if the water balloon will pop. 👎 Thumbs DOWN if it will NOT pop. **Count and write the split on the board — do not reveal the answer.**',
          'Students write: *"When the balloon touches the heat, I think it will ___ because ___."*',
        ],
      },
      {
        time: '5–12 min',
        phase: 'Predictions — deeper',
        instructions: [
          'Ask: *"What is different between the two balloons?"* Guide toward: one has air, one has water.',
          'Ask: *"Could the water change what happens?"* Don\'t confirm. Build suspense.',
          '**G3–4:** Also ask: *"Where do you think the heat will go when it hits the rubber?"*',
        ],
      },
      {
        time: '12–22 min',
        phase: 'Demo',
        instructions: [
          '**STEP 1 — Air balloon:** Hold the air-filled balloon near the flame. POP! It bursts quickly. Ask: *"What happened? Why did it pop?"* (Flame heated rubber → rubber got weak → burst).',
          '**STEP 2 — Water balloon:** Hold up the water-filled balloon. Ask one more time: *"Do you think this one will do the same?"* Then slowly hold the water-filled part over the flame. **It does NOT pop. Let the moment land.**',
          '**STEP 3 — Observe closely:** Ask kids to look at the bottom — they may see a black soot mark. Ask: *"The fire is touching the balloon. Where is the heat going?"*',
          '**STEP 4 — Compare:** Write on board: 🔥→🎈 Air balloon: rubber heats fast → POP. 🔥→💧 Water balloon: heat goes into water → rubber stays cool.',
          '⚠️ **Safety:** Students stay seated. Only teacher handles the flame.',
        ],
      },
      {
        time: '22–35 min',
        phase: 'Discussion & Challenges',
        instructions: [
          '**Challenge 1 — Observe:** "I noticed that ___" — kids share observations (air balloon popped immediately, water balloon survived, soot mark on bottom).',
          '**Challenge 2 — Predict:** "What would happen if there were only a tiny amount of water inside the balloon?" (It might pop faster — less water to absorb heat).',
          '**Challenge 3 — More vs Less:** Show two choices: Balloon A (lots of water) vs Balloon B (tiny bit of water). "Which absorbs more heat?" Guide toward: more water = more absorption.',
          '**G3–4:** Write on board: FLAME → RUBBER → WATER. Ask: "Why doesn\'t all the heat stay in the rubber?" (Water absorbs much of it).',
        ],
      },
      {
        time: '35–43 min',
        phase: 'Explain the Science',
        instructions: [
          'Ask: *"Were your predictions correct?"* Celebrate both right and wrong — *"Scientists make predictions and sometimes discover their original idea was wrong. That\'s how science works!"*',
          'Write on board: 🔥 HEAT → 💧 WATER. Then: **WATER ABSORBS HEAT.**',
          'Explain: *"Water can absorb a lot of heat before its temperature rises much. The water keeps taking in the heat, so the rubber never gets hot enough to pop right away."*',
          '**G3–4:** Introduce "specific heat capacity" — the scientific name for how much heat a material absorbs before its temperature changes. Water\'s value is very high.',
        ],
      },
      {
        time: '43–48 min',
        phase: 'Real World Connections',
        instructions: [
          'Ask: *"Where else do we use water to control heat?"*',
          '🚒 Firefighters spray water — it absorbs heat from flames.',
          '🍲 Water in a pot absorbs heat while food cooks.',
          '🚗 Car engines use water-based coolant to carry heat away.',
          '🥵 Sweat — water on skin absorbs your body heat and evaporates.',
          'Ask: *"So is water only something we drink?"* — No! It also moves and absorbs heat.',
        ],
      },
      {
        time: '48–50 min',
        phase: 'Draw & Write / Share Out',
        instructions: [
          'Kids draw: 🔥 flame, 🎈 balloon, 💧 water inside. Add arrows: HEAT → BALLOON → WATER.',
          '**G1–2:** Complete the sentence: *"The water balloon did not pop because ___."* Circle: 🔥 Heat · 💧 Water · 🎈 Balloon.',
          '**G3–4:** Write 2–4 sentences explaining why the air balloon popped but the water balloon did not. Use: heat, energy, absorb, water.',
          '2–3 students share. Close: *"The fire was trying to heat the balloon, but the water inside acted like a heat sponge. Today, water helped a balloon survive fire!"*',
        ],
      },
    ],
    discussionQuestions: [
      { question: 'Why did the air-filled balloon pop?', answer: 'The flame heated the rubber very quickly — with only air inside, nothing absorbed the heat, so the rubber weakened and burst.' },
      { question: 'Why didn\'t the water balloon pop immediately?', answer: 'The water absorbed much of the heat energy and kept the rubber cooler.' },
      { question: 'Where did the heat go?', answer: 'From the flame → through the balloon rubber → into the water.' },
      { question: 'What does it mean to absorb heat?', answer: 'To take in heat energy — like a sponge soaking up water.' },
      { question: 'Why is water especially good at absorbing heat?', answer: 'Water has a high specific heat capacity — it can absorb a large amount of heat energy before its temperature rises much.' },
      { question: 'Could the water balloon eventually pop?', answer: 'Yes — if the flame heats a part without enough water behind it, or stays too long, the rubber can still burst.' },
      { question: 'Where do we use water to control heat in real life?', answer: 'Car engines (coolant), firefighting, cooking, sweating, oceans stabilising climate.' },
    ],
    scienceBehindIt:
      'A balloon is made from thin rubber or latex. When an air-filled balloon is placed near a flame, the rubber absorbs heat rapidly. The rubber becomes weaker as its temperature rises, and the air pressure inside helps cause it to burst. A water-filled balloon behaves differently: when the flame heats the rubber, much of that thermal energy transfers into the water touching the inside. Water has a high specific heat capacity (~4,186 J/kg·°C), meaning it can absorb a large amount of heat energy without its temperature increasing quickly. Because the water continuously absorbs heat from the rubber, the rubber stays much cooler than it would in an air-filled balloon, allowing it to survive over the flame for much longer. Eventually, if the flame heats a part of the balloon not backed by water, the balloon may still burst.',
    safetyNotes:
      '🔥 Teacher demonstration only — students must not hold balloons over an open flame. Keep all flammable materials away from the candle. Place the candle inside a tray. Keep water nearby to extinguish the flame. Students stay a safe distance from the demo table. Wear safety goggles. Never leave the flame unattended. Extinguish immediately after the experiment.',
    referenceVideo: '',
  },

  {
    id: 'sep-25-food-detective',
    date: '2026-09-25',
    weekNumber: 4,
    emoji: '🕵️',
    title: 'The Food Detective Experiment',
    conceptShort: 'Food Science · Dissolving · Mixtures · Observation',
    wowFactor: 'Students become food detectives and compare cookie cream with real dairy cream to see how differently they behave in water!',
    kidExplanation:
      'Different foods are made from different ingredients. When we put them into water, they can behave differently. Some things mix easily, while others stay in lumps, float, or separate. Today, we are food detectives — using our eyes and observations to look for clues about how cookie cream and dairy cream are different!',
    vocab: [
      { word: 'Observation', definition: 'Something we notice using our senses or tools', color: 'blue' },
      { word: 'Dissolve', definition: 'When a substance mixes evenly into a liquid', color: 'green' },
      { word: 'Mixture', definition: 'Two or more substances combined together', color: 'orange' },
      { word: 'Separate', definition: 'When parts of a mixture move apart instead of staying evenly mixed', color: 'purple' },
      { word: 'Fair Test', definition: 'An experiment where we keep important things the same so we can compare results', color: 'red' },
      { word: 'Evidence', definition: 'Information or observations that help us answer a question', color: 'blue' },
    ],
    realWorld: [
      '🥗 Salad dressing — oil and water separate because fats don\'t mix with water',
      '🥛 Chocolate milk — we stir ingredients together to make a mixture',
      '🧈 Butter — contains a lot of fat and behaves differently from water',
      '🧃 Drink powders — some dissolve in water while others don\'t',
      '🧪 Food scientists test foods to understand their ingredients and properties',
    ],
    materials: [
      'Cream-filled cookies or biscuits',
      'Real dairy cream',
      '2 clear transparent cups per group',
      'Water',
      'Measuring tablespoon',
      'Spoon or small scraper',
      'Stirring sticks or spoons',
      'Labels or masking tape + marker',
      'Timer',
      'Observation worksheet or paper',
    ],
    setupNotes: [
      'Separate the cream from several cookies before class — collect 2 tablespoons.',
      'Measure 2 tablespoons of real dairy cream separately.',
      'Prepare two clear cups labelled: CUP A — COOKIE CREAM · CUP B — DAIRY CREAM.',
      'Add the same amount of water to each cup.',
      '⚠️ Check for food allergies before conducting the experiment.',
      'Keep samples hidden or covered before the prediction stage for more mystery.',
      'Dairy cream should not sit unrefrigerated for long — prepare close to class time.',
      'Have students wash hands after handling food materials.',
      'Dispose of all mixtures after the activity — do not allow eating after mixing.',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: '🕵️ Hook & Mystery Question',
        instructions: [
          'Hold up a cream-filled cookie. Ask: "What do you think this white cream is made of?" (Students may say: milk, cream, sugar, butter, dairy.)',
          'Ask: "Do you think the cream inside this cookie is the same as real dairy cream?"',
          'Do NOT answer yet. Say: "Today, you are going to become FOOD DETECTIVES!"',
          '"Scientists don\'t just guess — they compare, observe, and collect evidence."',
        ],
      },
      {
        time: '5–10 min',
        phase: '🔮 Predictions',
        instructions: [
          'Show both samples: 🍪 Cookie cream and 🥛 Real dairy cream.',
          'Ask: "If we put both into water, will they behave the same way?"',
          'Students write: "I think the cookie cream and dairy cream will __________ because __________."',
          'Class vote: 👍 Same behaviour / 👎 Different behaviour. Ask 2–3 to explain.',
        ],
      },
      {
        time: '10–20 min',
        phase: '🧪 The Experiment',
        instructions: [
          'CUP A — COOKIE CREAM: Measure 2 tbsp cookie cream into Cup A. Add your chosen equal amount of water. Observe BEFORE stirring: colour, texture, thickness, float/sink.',
          'CUP B — DAIRY CREAM: Measure exactly the same amount of dairy cream into Cup B. Add exactly the same amount of water. Ask: "Does this look the same before stirring?"',
          'STIR: Start timer. Stir both cups for the same 10–20 seconds at similar speed. Ask: "What is happening?"',
          'STOP stirring. Wait and watch — what happens when you stop?',
        ],
      },
      {
        time: '20–32 min',
        phase: '🔍 Detective Observations',
        instructions: [
          'Students compare both cups using an observation chart: colour, mixed easily?, lumps?, separation?, float or sink?, what happened after stirring?',
          'Challenge 1 — Which mixed faster?',
          'Challenge 2 — Look for lumps: "Do you see any pieces left behind?"',
          'Challenge 3 — Wait and watch: observe separation, floating, or settling.',
          'Challenge 4 — The verdict: "Based on evidence, do you think these two creams behave the same way?"',
          'Remind: "One experiment gives us CLUES. Scientists usually need more than one test to prove something."',
        ],
      },
      {
        time: '32–40 min',
        phase: '💡 Explain the Science',
        instructions: [
          'Ask: "Why might these two creams behave differently in water?"',
          '🥛 Dairy cream contains water, fat, and proteins from milk.',
          '🍪 Cookie filling is usually a manufactured mixture — often sugar, vegetable fats/oils, and flavourings.',
          'When put into water, foods may: dissolve, form a mixture, separate, float, sink, or form lumps.',
          'Many fats and oils do NOT mix easily with water — this is why we see differences.',
          'This experiment gives us CLUES, but to know exactly what\'s inside, scientists need additional tests.',
        ],
      },
      {
        time: '40–45 min',
        phase: '🌍 Real-World Connections',
        instructions: [
          'Ask: "Where else do we see things that don\'t mix?"',
          '🥗 Salad dressing — oil and water separate. 🥛 Chocolate milk — stir to mix. 🧈 Butter — lots of fat.',
          '🧃 Some drink powders dissolve; others don\'t. 🧪 Food scientists test foods professionally.',
        ],
      },
      {
        time: '45–50 min',
        phase: '✏️ Draw & Write / Share Out',
        instructions: [
          'Students draw: 🟦 Cup A (Cookie Cream + Water) and 🟩 Cup B (Dairy Cream + Water) — what they actually observed.',
          'G1–2: Complete "The two creams were __________." and "I noticed that __________."',
          'G3–4: Write "My evidence shows that the cookie cream and dairy cream behaved differently because __________."',
          'Encourage use of: observe, mix, dissolve, separate, evidence.',
          'Close: "Today you became food detectives! You tested, compared, and collected evidence — that\'s exactly what scientists do!"',
        ],
      },
    ],
    discussionQuestions: [
      { question: 'Did both creams behave the same way in water?', answer: 'Students answer based on their own observations.' },
      { question: 'Why did we use the same amount of water in both cups?', answer: 'To make it a fair test — so the only difference is the type of cream.' },
      { question: 'Why did we use the same amount of cream?', answer: 'So we could compare the two samples fairly.' },
      { question: 'Why did we stir both cups for the same amount of time?', answer: 'To keep the experiment fair — same stirring, same conditions.' },
      { question: 'Can one experiment tell us everything about what a food contains?', answer: 'No. Scientists often need multiple tests and evidence to draw conclusions.' },
    ],
    scienceBehindIt:
      'Foods are made from different ingredients that interact with water in different ways. Real dairy cream contains water, fat, and proteins — some of which can mix with water. Cookie filling typically contains sugar, vegetable oils or fats, and flavourings. Many fats and oils are hydrophobic (they repel water), which is why they may form lumps, float, or separate rather than dissolving evenly. Observing how a substance behaves in water gives us clues about its composition — a key technique in food science.',
    safetyNotes:
      '⚠️ Check for food allergies before conducting this experiment. Do NOT allow students to eat samples after mixing with water. Use clean utensils when preparing dairy cream. Dairy cream should not sit unrefrigerated for long. Dispose of all mixtures after the activity. Students should wash hands after handling food materials.',
    referenceVideo: '',
  },

  // ── Week 5 — The Amazing Refraction Mystery ───────────────────────────────
  {
    id: 'w5-refraction-mystery',
    date: '2026-10-02',
    weekNumber: 5,
    emoji: '🔬',
    title: 'The Amazing Refraction Mystery',
    conceptShort: 'Light · Refraction · Transparent Materials',
    wowFactor: 'An arrow appears to reverse direction, a pencil looks broken, a comb looks distorted — all just by looking through water!',
    kidExplanation:
      'The arrow didn\'t really turn around. The pencil didn\'t really break. The fish didn\'t really change. What changed was the path of the LIGHT! When light travels from air into water, it bends. This is called REFRACTION. Our eyes receive that bent light, and our brain thinks the object is in a different position or shape — but it\'s not. The object stayed exactly the same. The light just took a different path to reach your eyes.',
    vocab: [
      { word: 'Light', definition: 'Energy that allows us to see objects around us', color: 'orange' },
      { word: 'Refraction', definition: 'The bending of light when it travels from one material into another', color: 'blue' },
      { word: 'Transparent', definition: 'A material that allows light to pass through — like water, clear glass, or clear plastic', color: 'green' },
      { word: 'Distortion', definition: 'When something appears different from its real shape or position', color: 'purple' },
      { word: 'Observe', definition: 'To carefully watch and collect information about what you see', color: 'red' },
    ],
    realWorld: [
      '🐟 Fish in water look like they are in a different position because of refraction — this affects fishing!',
      '🌈 Rainbows form because light refracts and separates into colors as it passes through water droplets.',
      '👓 Eyeglasses use curved lenses to bend light and help people see clearly.',
      '📷 Camera lenses use refraction to focus light and capture sharp images.',
      '🔭 Telescopes and microscopes use lenses to bend light and magnify objects.',
      '🥤 Objects in a glass of water always look distorted or shifted — now you know why!',
    ],
    materials: [
      'Clear glass or transparent plastic container',
      'Water',
      'White paper (for arrow and fish drawings)',
      'Bold marker (for arrow)',
      'Colored pencils or markers (for fish)',
      'Pencil',
      'Comb',
      'Clear Ziploc bag (sealed with fish drawing inside)',
      'Paper towels',
    ],
    setupNotes: [
      'Draw a bold arrow on white paper pointing clearly RIGHT →.',
      'Draw a multicolor fish on white paper with a clear black outline.',
      'Place the fish inside a clear Ziploc bag — seal it completely so water cannot reach the paper.',
      'Fill clear containers with water before class.',
      'Try each experiment yourself first — the effect depends on container shape, water amount, and viewing angle.',
      'The arrow reversal effect is strongest when the arrow is 5–10 cm behind the container.',
      'Encourage students to describe what they actually see, not what they think they should see.',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: 'Hook & Predictions',
        instructions: [
          'Hold up a pencil: "Is this pencil straight?" Students agree.',
          'Ask: "What if I put part of it in water? Can water make it look bent?"',
          'Show the arrow: "Can water make this arrow look like it changed direction?"',
          'Show the fish: "What will happen to this fish inside water?"',
          'Collect predictions for all four objects — don\'t reveal answers yet.',
          'Say: "Today we test what happens when LIGHT travels through water!"',
        ],
      },
      {
        time: '5–12 min',
        phase: 'Predictions written',
        instructions: [
          'Students write predictions for arrow, pencil, comb, and fish.',
          'Share predictions as a class — record on the board.',
        ],
      },
      {
        time: '12–40 min',
        phase: 'Four Experiments',
        instructions: [
          'Exp 1 — Arrow: place behind empty container, then fill with water. Move arrow until effect appears. "Did we turn it?" No!',
          'Exp 2 — Pencil: place diagonally into water. Students look at the air/water boundary. "Did it bend?" No!',
          'Exp 3 — Comb: place behind or inside the water container. Observe from different angles — spacing may look different.',
          'Exp 4 — Fish: show dry, then in bag, then bag in water. Ask: "What looks different now?"',
          'After each: ask what they observe. Do NOT tell them what they must see.',
        ],
      },
      {
        time: '40–45 min',
        phase: 'Science Explanation',
        instructions: [
          'Write on board: 💨 AIR → 💧 WATER → 👀 EYES',
          'Explain: light travels at different speeds through different materials — when it moves from air to water, it bends.',
          'Write: REFRACTION — the bending of light when it passes from one material to another.',
          'G1–2: "Water can make things look ___." / "Light can ___ when it goes through water." (BEND!)',
          'G3–4: "Why can an object look different when we see it through water?" (use: light, water, bend, refraction)',
        ],
      },
      {
        time: '45–50 min',
        phase: 'Draw & Write / Share Out',
        instructions: [
          'Students divide paper into 4 sections — one per experiment.',
          'Draw what they saw before and through water for each object.',
          'Share one observation they found most surprising.',
          'Close: "Water bends LIGHT — and that changes what our eyes see. That\'s REFRACTION!"',
        ],
      },
    ],
    discussionQuestions: [
      { question: 'Did the arrow actually change direction?', answer: 'No — the light changed direction, which made the arrow appear reversed.' },
      { question: 'What do all four experiments have in common?', answer: 'They all show refraction — light bending as it passes from air into water.' },
      { question: 'Why does a fish in a pond appear to be in a different position than it really is?', answer: 'Light from the fish bends as it travels from water into air, making the fish appear shifted.' },
      { question: 'What is refraction?', answer: 'The bending of light when it travels from one material into another.' },
      { question: 'Why is it important that scientists describe what they actually see instead of what they expect to see?', answer: 'Because real observations — even surprising ones — are more valuable than confirming what we already believed.' },
    ],
    scienceBehindIt:
      'Light travels at approximately 300,000 km/s through air but slows to about 225,000 km/s through water. When light crosses the boundary between two materials at an angle, it changes direction — a phenomenon called refraction, described by Snell\'s Law. The degree of bending depends on the angle of incidence and the refractive indices of both materials. Because the bent light rays diverge differently than straight rays, our visual system (which assumes light travels in straight lines) places the apparent position of the object in the wrong location. A convex water container acts like a converging lens and can actually flip the arrow\'s apparent direction when the object is beyond the focal point.',
    safetyNotes: 'No significant hazards. Ensure containers are stable and water spills are cleaned up promptly to prevent slipping.',
    referenceVideo: '',
  },
  {
    id: 'oct-08-magic-color-potion',
    date: '2026-10-08',
    weekNumber: 6,
    emoji: '🧪',
    title: 'Magic Color Potion',
    conceptShort: 'Acids · Bases · Indicators · Chemical Reactions',
    wowFactor: 'A purple liquid made from red cabbage turns pink with vinegar and blue-green with baking soda — no paint, no dye, just chemistry!',
    kidExplanation:
      'Today\'s magic potion is actually SCIENCE! The purple liquid is made from red cabbage. Inside the cabbage is a special pigment (a colored molecule) that changes shape when it meets certain chemicals. When it meets an ACID (like vinegar or lemon juice), it turns pink or red. When it meets a BASE (like baking soda), it turns blue or green. When it meets plain water (NEUTRAL), it stays purple. We call this liquid an INDICATOR — because it INDICATES (tells us!) whether something is an acid or a base just by changing color.',
    vocab: [
      { word: 'Acid', definition: 'A substance that turns the indicator pink or red — like vinegar or lemon juice', color: 'red' },
      { word: 'Base', definition: 'A substance that turns the indicator blue or green — like baking soda or soap', color: 'blue' },
      { word: 'Indicator', definition: 'A substance that changes color to show whether something is an acid or base', color: 'purple' },
      { word: 'Neutral', definition: 'Neither acid nor base — like plain water. The indicator stays purple!', color: 'green' },
      { word: 'pH', definition: 'The scientific scale (0–14) that measures how acidic or basic something is', color: 'orange' },
    ],
    realWorld: [
      '🍋 Lemons and vinegar are acids — that\'s why they taste sour',
      '🧼 Soap and baking soda are bases — that\'s why they feel slippery',
      '🌧️ Acid rain is caused by pollution and can harm trees and buildings',
      '🌱 Farmers test soil pH to make sure it\'s right for their crops',
      '💊 Antacids are bases — they neutralize stomach acid when you have heartburn',
      '🏊 Swimming pool managers test pH every day so the water is safe',
    ],
    materials: [
      'Red cabbage (or blueberries or turmeric)',
      'Blender or mortar and pestle',
      'Strainer or cheesecloth',
      'Small clear plastic cups (4+ per group)',
      'Pipettes or droppers',
      'White vinegar',
      'Baking soda + water (dissolved)',
      'Plain water',
      'Mystery liquid (lemon juice, soapy water, or sparkling water)',
      'Prediction/recording sheet',
      'Paper towels',
    ],
    setupNotes: [
      'Make the indicator the day before: blend red cabbage, strain through cheesecloth, refrigerate the purple liquid.',
      'Prepare Liquid A: 1 tsp baking soda dissolved in ½ cup water.',
      'Prepare Liquid B: straight white vinegar.',
      'Prepare Liquid C: plain water.',
      'Prepare mystery liquid: lemon juice and soapy water give the most dramatic, contrasting colors.',
      'Test all reactions yourself first — cabbage indicator is more vivid than blueberry or turmeric.',
      'Pre-pour indicator into small cups at each station for quick turnaround.',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: 'Hook & The Big Question',
        instructions: [
          'Hold up a cup of purple indicator. Say: "This is a magic color-changing potion. When I pour it onto certain things, it turns a completely different color — without any paint."',
          'Ask: "What do you think is IN the potion?" (take guesses).',
          'Introduce the three mystery liquids: A = baking soda + water, B = vinegar, C = water.',
          'Say: "Before we pour, we predict. Scientists always predict first."',
        ],
      },
      {
        time: '5–12 min',
        phase: 'Predictions',
        instructions: [
          'Students fill in prediction table: Liquid A / B / C / Mystery liquid — "What color do you think it will turn?"',
          'Share predictions aloud — record on board. Don\'t correct anyone.',
        ],
      },
      {
        time: '12–35 min',
        phase: 'Test the Three Substances',
        instructions: [
          'Liquid A (baking soda): add to indicator → should turn BLUE or GREEN.',
          'Liquid B (vinegar): add to fresh indicator → should turn PINK or RED.',
          'Liquid C (water): add to fresh indicator → should STAY PURPLE.',
          'After each: students record actual color, compare to prediction.',
          '👻 Mystery liquid: classify as acid / neutral / base from color alone.',
        ],
      },
      {
        time: '35–45 min',
        phase: 'Science Explanation',
        instructions: [
          'Write on board: ACID (pink) · NEUTRAL (purple) · BASE (blue/green)',
          'Explain: the cabbage pigment changes shape when it meets an acid or base — different shapes absorb different colors of light.',
          'Introduce the pH scale (0–14): vinegar ≈ 3, water = 7, baking soda ≈ 9.',
          'G1–2: "An indicator TELLS us whether something is an acid or base."',
          'G3–4: "Why did vinegar and baking soda produce different colors from the same liquid?"',
        ],
      },
      {
        time: '45–55 min',
        phase: 'Draw & Write / Share Out',
        instructions: [
          'Students draw three cups with their actual colors and label: acid / neutral / base.',
          'G1–2 complete sentence starters: "An indicator is something that ___" / "Vinegar is a ___"',
          'G3–4 explain in writing using: acid, indicator, pH, color change.',
          'Close: "You built a chemistry lab from plant juice and kitchen liquids — real chemists use the same idea."',
        ],
      },
    ],
    discussionQuestions: [
      { question: 'What is an indicator?', answer: 'A substance that changes color to show whether something is an acid or base.' },
      { question: 'Why did vinegar and baking soda turn the indicator different colors?', answer: 'Vinegar is an acid (turns indicator pink); baking soda is a base (turns indicator blue-green).' },
      { question: 'What color did the indicator turn with plain water, and why?', answer: 'It stayed purple — water is neutral, neither acid nor base.' },
      { question: 'How did you classify the mystery liquid?', answer: 'By the color the indicator turned: pink = acid, purple = neutral, blue/green = base.' },
      { question: 'Where do acids and bases show up in everyday life?', answer: 'Lemon juice and vinegar are acids; soap and baking soda are bases; antacids neutralize stomach acid.' },
    ],
    scienceBehindIt:
      'Red cabbage contains anthocyanins — pH-sensitive pigments that change molecular structure in acidic or basic environments. In acids (low pH), the pigment gains protons and reflects red/pink wavelengths. In bases (high pH), it loses protons and reflects blue/green wavelengths. At neutral pH (~7), the pigment is in an intermediate form and appears purple. This is the same principle used in industrial pH paper and electronic pH meters, which use synthetic dyes that respond to hydronium (H₃O⁺) ion concentration.',
    safetyNotes: 'All substances used are food-safe. Vinegar is mildly irritating to eyes — remind students not to touch their faces. Clean up spills promptly. Do not label mystery liquids in a way that could encourage tasting.',
    referenceVideo: '',
  },
  {
    id: 'oct-15-homemade-lava-lamp',
    date: '2026-10-15',
    weekNumber: 7,
    emoji: '🌋',
    title: 'Homemade Lava Lamp',
    conceptShort: 'Density · Immiscibility · Chemical Reactions · Carbon Dioxide',
    wowFactor: 'Colored blobs rise and fall through oil — just like a real lava lamp — using nothing but baking soda, vinegar, and food coloring from the kitchen!',
    kidExplanation:
      'Oil and vinegar (or water) don\'t mix — ever. No matter how much you shake them, they always separate. This is called being IMMISCIBLE. Oil is also less dense than vinegar, so it floats on top. When we drop colored vinegar into the oil, it sinks straight through (because vinegar is denser than oil). When it hits the baking soda at the bottom, a chemical reaction happens and CO₂ gas is produced — the same fizzy gas in soda! The gas bubbles grab onto the colored liquid and carry it UP through the oil. When the bubbles pop at the surface, the gas escapes and the colored liquid sinks back DOWN. That\'s the lava lamp effect!',
    vocab: [
      { word: 'Density', definition: 'How heavy something is for its size — denser liquids sink, less dense liquids float', color: 'blue' },
      { word: 'Immiscible', definition: 'Two liquids that cannot mix — like oil and water', color: 'orange' },
      { word: 'Carbon dioxide', definition: 'The gas (CO₂) produced when baking soda and vinegar react — same gas that makes soda fizzy!', color: 'green' },
      { word: 'Chemical reaction', definition: 'When two substances combine and create something new', color: 'purple' },
      { word: 'Observation', definition: 'Carefully watching and describing what you see during an experiment', color: 'red' },
    ],
    realWorld: [
      '🫧 Soda and sparkling water — CO₂ dissolved under pressure; bubbles rise when you open the can',
      '🥗 Salad dressing — oil and vinegar always separate; you shake it to mix temporarily',
      '🛢️ Oil spills in the ocean — oil floats on water and won\'t mix, making cleanup very hard',
      '🌋 Real lava lamps — use wax heated by a bulb; warm wax is less dense and rises, cool wax sinks',
      '🌋 Real volcanoes — molten rock rises through the earth because it\'s less dense than surrounding solid rock',
      '🎈 Baking and bread-making — CO₂ from yeast or baking soda makes bread and cakes rise',
    ],
    materials: [
      'Transparent bottle or tall glass (one per group)',
      'Baking soda (1–2 tablespoons per group)',
      'Vegetable oil',
      'White vinegar',
      'Food coloring (red, blue, and yellow)',
      'Small cups or bowls (3 per group for colored vinegar)',
      'Dropper or spoon',
      'Paper towels',
    ],
    setupNotes: [
      'Taller, narrower containers create a more dramatic lava lamp effect than short wide ones.',
      'Pre-measure baking soda into small cups so setup is quick during class.',
      'Use bold, saturated food coloring — pale colors are hard to see through the oil.',
      'Test the reaction yourself first to find the right amount of vinegar for your containers.',
      'Have droppers ready — they give students more control than spoons.',
      'Safety: keep containers uncovered at all times — CO₂ gas is produced and must escape.',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: 'Hook & Predictions',
        instructions: [
          'Show a lava lamp (real or video clip — 10–15 seconds).',
          'Ask: "What do you notice? What makes the blobs move?"',
          'Reveal materials: baking soda, oil, vinegar, food coloring.',
          'Ask: "Can these kitchen things make the same effect?"',
          'Students write 3 predictions before anything is added.',
        ],
      },
      {
        time: '5–15 min',
        phase: 'Experiment',
        instructions: [
          'Add 1–2 tbsp baking soda to the bottom of the container.',
          'Slowly pour oil until three-quarters full. Observe layering.',
          'Mix colored vinegar in 3 separate cups (red, blue, yellow).',
          'Drop colored vinegar in slowly — one color at a time.',
          'Watch: vinegar sinks through oil → hits baking soda → fizzes → colored blobs rise → fall.',
          'Add more drops as reaction slows. Try two colors at once for a rainbow effect.',
          'Safety reminder: never seal the container — CO₂ gas must escape.',
        ],
      },
      {
        time: '15–25 min',
        phase: 'Observe & Explain',
        instructions: [
          'Pause and complete observation notes for all 7 observations.',
          'Explain the three science concepts: density, immiscibility, CO₂ reaction.',
          'Write on board: DENSITY · IMMISCIBILITY · REACTION.',
          'Kid-friendly summary: "Oil and vinegar hate each other. Vinegar sinks, reacts with baking soda, CO₂ lifts the color up. When the bubble pops, the color falls back down."',
        ],
      },
      {
        time: '25–35 min',
        phase: 'Real World + Draw & Write',
        instructions: [
          'Discuss real-world examples: soda bubbles, oil spills, salad dressing, real lava lamps.',
          'G1-2: draw and label the lava lamp with arrows showing movement. Complete sentence starters.',
          'G3-4: write a full explanation using density, immiscible, carbon dioxide, reaction.',
          'Close: "Today we built a lava lamp from kitchen ingredients — density, immiscibility, and chemistry all at once!"',
        ],
      },
    ],
    discussionQuestions: [
      { question: 'Why does oil float on top of the vinegar?', answer: 'Oil is less dense than vinegar, so it floats. Denser liquids sink below less dense ones.' },
      { question: 'What would happen if you used water instead of oil — would the vinegar pass through it?', answer: 'No — water and vinegar are both polar and would mix completely. The lava lamp effect depends on oil and vinegar being immiscible.' },
      { question: 'Why does adding more vinegar restart the lava lamp effect?', answer: 'The baking soda at the bottom is gradually used up by the reaction. Adding more vinegar provides fresh acid to react with any remaining baking soda and produce more CO₂.' },
      { question: 'What force pulls the colored liquid back down after the bubble pops?', answer: 'Gravity. Once the CO₂ bubble bursts and the gas escapes, the colored liquid is denser than oil again and sinks.' },
      { question: 'How is our homemade lava lamp similar to a real one? How is it different?', answer: 'Both show blobs rising and falling due to density changes. Real lava lamps use wax heated by a bulb — warm wax becomes less dense and rises, cools and sinks. Ours uses a chemical reaction (CO₂ bubbles) instead of heat.' },
    ],
    scienceBehindIt:
      'Oil and water (including vinegar) are immiscible because oil molecules are non-polar while water molecules are polar — "like dissolves like," and these are chemically incompatible. Oil is also less dense (~0.91 g/cm³) than water/vinegar (~1.0 g/cm³), so it floats. When acidic vinegar contacts alkaline baking soda (sodium bicarbonate), a neutralization reaction produces CO₂ gas (NaHCO₃ + CH₃COOH → CO₂ + H₂O + CH₃COONa). CO₂ bubbles nucleate on the colored vinegar droplets and reduce the effective density of the droplet-gas system enough to rise through the oil. When bubbles reach the surface and burst, CO₂ escapes, the density of the remaining colored liquid increases again, and it sinks — creating the oscillating lava lamp effect.',
    safetyNotes: 'Keep containers uncovered at all times — CO₂ gas produced by the reaction must escape freely. Never seal the container. Clean up any vinegar or oil spills promptly. The reaction is gentle and safe for all ages.',
    referenceVideo: '',
  },

  {
    id: 'oct-22-invisible-ink',
    date: '2026-10-22',
    weekNumber: 8,
    emoji: '🍋',
    title: 'Invisible Ink',
    conceptShort: 'Thermal Decomposition · Oxidation · Combustion Thresholds · Steganography',
    wowFactor: 'When the paper goes from completely blank white to bright brown text in seconds.',
    kidExplanation:
      'Lemon juice is nearly colorless — when it dries on paper, it\'s completely invisible! But hidden inside it are carbon-based compounds from the citric acid. When we hold the paper near heat, those compounds break apart and release tiny bits of carbon. Carbon is dark-colored, so the writing turns brown. The clever part: the compounds in lemon juice break down at a LOWER temperature than the paper itself. So the heat reveals the secret message before the paper even gets warm enough to burn! This is the same trick real spies used in George Washington\'s army during the Revolutionary War.',
    vocab: [
      { word: 'Substrate', definition: 'The surface you write on — in this experiment, the paper is the substrate', color: 'blue' },
      { word: 'Evaporation', definition: 'When a liquid turns into invisible gas — what happens when the water in lemon juice dries up', color: 'green' },
      { word: 'Pyrolysis', definition: 'When heat causes something to break down chemically without catching fire', color: 'orange' },
      { word: 'Oxidation', definition: 'A chemical change when a substance reacts with oxygen in the air, often turning brown', color: 'red' },
      { word: 'Steganography', definition: 'The art of hiding a secret message inside something totally normal-looking', color: 'purple' },
    ],
    realWorld: [
      '🍎 Apples turn brown when cut — the surface reacts with oxygen in the air (oxidation)',
      '🍞 Toast browns in the toaster — heat breaks down sugars in bread (thermal decomposition)',
      '🍂 Leaves turn brown in autumn — chemical breakdown of green chlorophyll pigment',
      '🔒 Digital steganography hides secret data inside image files — modern spies use this technique',
      '🧑‍🍳 Cooking changes food chemically — a raw egg is transparent, a cooked egg is white (chemical change!)',
    ],
    materials: [
      'Fresh lemon juice (pre-squeezed into small cups)',
      'Cotton swabs or a thin paintbrush (2–3 per student)',
      'White paper (1–2 sheets per student)',
      'Small bowl or cup',
      'A candle (teacher demo only)',
      'A lighter or matchbox (adult use only)',
      'Glass of water (safety precaution)',
      'Paper towels',
    ],
    setupNotes: [
      'Squeeze fresh lemon juice before class — one small cup per student or pair.',
      '⚠️ Only ONE candle at the front for teacher demo. Students never handle the flame.',
      'Test the heat reveal yourself first: hold paper 3–5 cm above the flame, move in slow circles.',
      'Short words (3–5 letters) or simple pictures (a star, a heart) work best for younger students.',
      'Let students think of their secret message BEFORE dipping — the swab dries out quickly.',
      'Allow 3–5 minutes drying time after writing — the paper must look completely blank.',
      'Have a glass of water nearby as a safety precaution during the candle step.',
    ],
    sessionPlan: [
      {
        time: '0–7 min',
        phase: '🕵️ Hook: The Spy Story',
        instructions: [
          'Tell the story: "During the Revolutionary War, General Washington needed to send secret messages. His spies wrote normal letters about farming — and between the lines, in invisible ink, they hid TOP SECRET war plans."',
          'Ask: "How do you think the invisible ink worked?" Take 3–4 guesses.',
          'Ask: "Why didn\'t the whole paper catch fire when they used the candle?"',
          'Ask: "What everyday ingredient do you think they used?"',
          'Reveal the materials: lemon juice, cotton swab, white paper, candle. Let students predict.',
        ],
      },
      {
        time: '7–14 min',
        phase: '🍋 Prepare the Ink & Write Messages',
        instructions: [
          'Students squeeze or collect lemon juice into their small cup.',
          'Ask: "What color is the lemon juice? Is this a good secret ink?" (Nearly colorless — yes!)',
          'Dip cotton swab in lemon juice. Students think of a short secret word or simple picture.',
          'Write the secret message on white paper — press gently, work quickly before the swab dries.',
          'Set paper aside to dry for 3–5 minutes.',
          'While waiting, ask: "What is happening to the lemon juice right now? What part of it is disappearing?" (The water is evaporating.)',
        ],
      },
      {
        time: '14–22 min',
        phase: '🕯️ Reveal the Secret (Teacher Demo)',
        instructions: [
          '⚠️ TEACHER ONLY handles the candle. Students stay seated and watch.',
          'Light the candle. Hold a student\'s paper a few cm above (not touching) the flame.',
          'Move in slow circles so heat reaches all parts of the writing.',
          'Ask as it reveals: "What do you see happening?" / "Where is the brown color appearing?" / "Why ONLY where the lemon juice was?"',
          'Reveal all students\' messages one by one — build suspense for each one!',
          'Reference videos: https://youtu.be/_MPVJtSZTxo and https://youtu.be/poCnU_crpjQ',
        ],
      },
      {
        time: '22–35 min',
        phase: '💡 Explain the Science',
        instructions: [
          'Ask: "Why did the lemon juice turn brown? Why didn\'t the paper burn too?"',
          'Write on board: EVAPORATION · PYROLYSIS · COMBUSTION THRESHOLD',
          '💧 EVAPORATION: When juice dried, the water turned to invisible gas — but citric acid stayed in the paper.',
          '🔥 PYROLYSIS: Heat broke the acid down into carbon-based substances. Carbon is dark — that\'s the brown color.',
          '📊 COMBUSTION THRESHOLD: Lemon juice compounds break down at a LOWER temperature than paper fibers. Heat was enough to reveal the ink, but not enough to burn the paper.',
          'G1–2: "The heat changed the lemon juice but not the paper — because they break down at different temperatures."',
          'G3–4: Push for full explanation using all three vocabulary terms.',
        ],
      },
      {
        time: '35–43 min',
        phase: '🌍 Real-World Connections',
        instructions: [
          'Ask: "Where else do we see things changing color because of heat or air?"',
          '🍎 Cut apple turns brown — oxidation (same process as our lemon juice reacting with air).',
          '🍞 Toast browns — heat breaks down sugars (thermal decomposition).',
          '🔒 Modern steganography: spies hide data inside normal-looking image files.',
          'Ask: "Can you think of other ways people hide secret messages today?"',
          'G3–4: "The reaction between our brown carbon and oxygen is called oxidation — same word as the apple."',
        ],
      },
      {
        time: '43–50 min',
        phase: '✏️ Draw & Write / Share Out',
        instructions: [
          'G1–2: Draw 4 boxes — (1) writing with lemon juice, (2) paper drying (blank), (3) paper near candle, (4) secret message appears brown!',
          'G1–2 fill in: "I wrote with ___" / "The ___ evaporated and my message disappeared." / "The paper near the candle turned ___."',
          'G3–4: Write a full explanation using ALL 5 words: substrate, evaporation, pyrolysis, oxidation, steganography.',
          'G3–4 prompt: "Explain what happened at each stage AND how Washington\'s spies used this technique."',
          '3–4 students share. Close: "Today you discovered the same chemistry real spies used 250 years ago — and now you know exactly WHY it works!"',
        ],
      },
    ],
    discussionQuestions: [
      { question: 'Why did only the lemon juice areas turn brown — not the rest of the paper?', answer: 'The citric acid compounds in the lemon juice have a lower combustion threshold than the cellulose in paper. The heat broke down the lemon juice first, producing dark carbon, while the paper itself stayed intact.' },
      { question: 'Why did the lemon juice need to dry completely before applying heat?', answer: 'If wet, the water would absorb the heat first — evaporating before the citric acid could break down. The paper must be dry so the heat acts directly on the acid compounds.' },
      { question: 'What is steganography, and how is it different from just writing in code?', answer: 'Steganography hides that a message exists at all — to the enemy the paper looked like a normal letter. A code is visible but scrambled. Steganography is invisible; codes are hidden in plain sight.' },
      { question: 'Do you think other citric acids (orange juice, vinegar) would also work as invisible ink? Why?', answer: 'Yes — any organic acid with carbon-based compounds would undergo similar thermal decomposition. Citric acids from other fruits or mild acids like vinegar (acetic acid) would work, though the effect strength varies.' },
      { question: 'Why is "combustion threshold" an important concept for this experiment?', answer: 'Because it explains why we can reveal the ink without burning the paper. The lemon juice compounds break apart at a lower temperature than the paper fibers, so we can "reveal" the message at a temperature that\'s still safe for the paper.' },
    ],
    scienceBehindIt:
      'Lemon juice contains citric acid (C₆H₈O₇) and other organic compounds. When applied to paper and dried, the water evaporates (leaving the paper looking blank) but the citric acid is absorbed into the cellulose fibers. When heat is applied, the citric acid undergoes thermal decomposition (pyrolysis): the organic compound breaks down into simpler carbon-based substances, releasing elemental carbon. Carbon is dark-colored, producing the brown marks. Simultaneously, this carbon reacts with atmospheric oxygen (oxidation), darkening further — the same process that browns a cut apple. Crucially, the combustion threshold (the temperature at which decomposition begins) of the citric acid compounds is significantly lower than that of cellulose (paper). Paper\'s ignition temperature is ~233°C; the lemon juice compounds begin to decompose and darken at a much lower temperature, allowing the ink to appear without the paper catching fire. This is also a classic example of steganography — hiding a message within an innocent-looking carrier.',
    safetyNotes:
      '⚠️ The candle step is a teacher demonstration only — students must not handle the flame. Light candles on a fireproof surface. Keep a glass of water nearby. Hold paper with tongs if available. Never leave the flame unattended. Extinguish immediately after use.',
    referenceVideo: 'https://youtu.be/_MPVJtSZTxo',
  },
  // ── Week 9 — Color Changing Slime ───────────────────────────────────────────
  {
    id: 'oct-29-color-changing-slime',
    date: '2026-10-29',
    weekNumber: 9,
    emoji: '🌡️',
    title: 'Color Changing Slime',
    conceptShort: 'Thermochromism · Temperature · Pigments',
    wowFactor: 'Slime changes color when you squeeze it — your own body heat is the trigger!',
    kidExplanation:
      'When we kneaded the slime with our hands, we weren\'t just mixing it — we were WARMING it! Our hands are about 37°C. The special powder in our slime is called a thermochromic pigment. "Thermo" means temperature, and "chromism" is about color changing — so thermochromism means a material changes color when its temperature changes! At warmer temperatures the pigment changes how it reflects light, so the color you see changes too. When we put ice on it, the pigment cools down and the color shifts back. No new dye, no new paint — just TEMPERATURE doing all the work.',
    vocab: [
      { word: 'Thermochromism', definition: 'When a material changes color because its temperature changes', color: 'orange' },
      { word: 'Temperature increase', definition: 'Getting warmer — like when your hands heat the slime', color: 'red' },
      { word: 'Temperature decrease', definition: 'Getting cooler — like when ice touches the slime', color: 'blue' },
      { word: 'Pigment', definition: 'Tiny particles or powder that give color to things by absorbing some light and reflecting the rest', color: 'purple' },
    ],
    realWorld: [
      '☕ Heat-sensitive mugs change design when you pour hot coffee in them',
      '🌡️ Mood rings — the band reacts to your skin temperature and appears to change "mood" color',
      '🩺 Fever strips — forehead thermometer strips change color at different temperatures',
      '🚦 Smart road signs — some change color/pattern based on temperature to warn of ice',
      '🐡 Some fish and squid change color in response to temperature in the ocean',
    ],
    materials: [
      '9 oz cup (or larger) per student',
      'Popsicle sticks to stir',
      'Plates or disposable table cover',
      '5 oz of liquid glue per student',
      '1 tbsp baking soda per student',
      '1 tsp thermochromic pigment powder per student',
      '2 tsp activator (with boric acid or borax) per student',
      'Ice cubes for the reveal step',
    ],
    setupNotes: [
      'Pre-measure baking soda and pigment into small cups before class — speeds up the activity.',
      'Thermochromic pigment is available at artnglow.com — Green-to-Yellow is dramatic and visible.',
      'Cover tables with disposable covers or plates — slime can stain.',
      'Have ice cubes ready in a bowl for the reveal step.',
      'Test the slime recipe yourself first — the activator amount may need slight adjustment.',
      'Warn students: the color change is subtle at first — it gets more vivid as the slime warms up.',
      '⚠️ Do not let students taste the slime. Wash hands thoroughly after handling.',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: '🌡️ Hook & The Big Question',
        instructions: [
          'Hold up a small ball of pre-made color-changing slime.',
          'Squeeze it in your hand for 10 seconds. Show the class: "What just happened?"',
          'Ask: "I didn\'t add any paint or dye — so why did the color change?"',
          'Say: "Today you are going to make your own slime — AND figure out the science behind the color change."',
          'Ask: "What do you think is in this slime that makes it change color?"',
        ],
      },
      {
        time: '5–12 min',
        phase: '🔮 Predictions',
        instructions: [
          'Ask: "If I squeeze the slime in my warm hands, what color will it change to?"',
          'Ask: "What if I put ICE on the slime — what will happen to the color?"',
          'Students write: "I predict the slime will turn ___ when warm because ___."',
          'Class vote — count predictions. Don\'t confirm answers yet.',
        ],
      },
      {
        time: '12–30 min',
        phase: '🧪 Make the Slime',
        instructions: [
          'STEP 1: In the cup, add 5 oz of liquid glue using the popsicle stick.',
          'STEP 2: Add 1 tbsp of baking soda. Stir until blended.',
          'STEP 3: Add 1 tsp of thermochromic pigment powder. Mix until no powder lumps remain.',
          'STEP 4: Add 2 tsp of activator. Stir continuously — it will start to pull away from the cup.',
          'STEP 5: Once the slime is mostly together, remove from the cup onto the plate/table cover.',
          'STEP 6: Knead with hands for 1–2 minutes until it feels like dough. The SLIME IS READY!',
          '⚠️ If too sticky: add a tiny drop more activator. If too stiff: add a tiny bit of glue.',
        ],
      },
      {
        time: '30–40 min',
        phase: '🌈 Reveal & Observe',
        instructions: [
          'Ask students: "Knead your slime in your hands for 30 seconds. What are you noticing?"',
          'Let the class observe each other\'s slime — does color change vary?',
          'Hand out ice cubes: "Place the ice on your slime for 10 seconds. What happens?"',
          'Ask: "Knead it again with warm hands. And again with the ice. Can you go back and forth?"',
          'Ask: "What force is changing the color?" (Temperature — warmth from hands / cold from ice).',
          'Write on board: WARM → color changes. COLD → color returns.',
        ],
      },
      {
        time: '40–47 min',
        phase: '💡 Explain the Science',
        instructions: [
          'Say: "The special ingredient is a THERMOCHROMIC PIGMENT. Let\'s break that word down."',
          'Write on board: THERMO = temperature · CHROMISM = color change.',
          'Explain: "Inside the pigment are tiny crystals. When they get warm, the crystals rearrange — and that changes which color of light they reflect."',
          'Ask: "What temperature warms the slime?" (Our body heat — about 37°C).',
          'Ask: "What temperature cools it back?" (Ice — under 10°C).',
          'G1–2: "No new color was added — TEMPERATURE changed the color."',
          'G3–4: "The pigment\'s molecules change their structure with temperature. Different structures absorb and reflect different wavelengths of light."',
        ],
      },
      {
        time: '47–50 min',
        phase: '✏️ Draw & Write / Share Out',
        instructions: [
          'G1–2: Draw the slime twice — once warm (show color) and once with ice (show different color). Fill in: "The slime changed color because ___."',
          'G3–4: Write a full explanation using: thermochromism, temperature, pigment, warm, cool.',
          '2–3 students share. Close: "Your own hands — just 37°C — were enough to trigger a chemical change in the pigment. That\'s thermochromism in action!"',
        ],
      },
    ],
    discussionQuestions: [
      { question: 'What made the slime change color?', answer: 'Heat from our hands — the thermochromic pigment changes color when its temperature changes.' },
      { question: 'Did we add any new paint or dye during the color change?', answer: 'No — temperature alone caused the pigment to reflect different colors of light.' },
      { question: 'What happened when we put ice on the slime?', answer: 'The slime cooled down and the color started shifting back toward its cooler-temperature color.' },
      { question: 'What does "thermochromism" mean?', answer: '"Thermo" = temperature, "chromism" = color change — so thermochromism means a material that changes color with temperature.' },
      { question: 'Can you think of something in real life that uses this idea?', answer: 'Mood rings, heat-sensitive mugs, forehead thermometer strips, some road signs.' },
      { question: 'Why does the color go back to normal when the slime cools down?', answer: 'The pigment crystals rearrange themselves back to their original structure at cooler temperatures.' },
    ],
    scienceBehindIt:
      'Thermochromic pigments are typically made from microencapsulated liquid crystals or leuco dyes. At specific temperature thresholds, the molecular structure of the pigment changes — liquid crystal pigments rotate their molecular arrangement, which alters which wavelengths of light they reflect. Leuco dye systems (more common in student-grade pigments) work because the dye molecules shift between a colored and a colorless form as temperature crosses a threshold. Below the threshold the dye is colored; above it, the dye becomes transparent and reveals the base pigment color underneath. In our slime, body heat (~37°C) is above the threshold — the slime shifts to its warm-state color. Ice (~0°C) is below the threshold — it returns to its cool-state color. The baking soda thickens the glue and adjusts pH; the activator (sodium tetraborate/borax) cross-links the polyvinyl acetate in the glue to form the slime\'s polymer network.',
    safetyNotes:
      '⚠️ Do not allow students to taste or eat the slime — it contains borax or boric acid. Wash hands thoroughly with soap and water after the activity. Keep slime away from eyes. Thermochromic pigment may temporarily stain skin — wash off promptly. Dispose of slime in the trash, not down the drain.',
    referenceVideo: 'https://www.artnglow.com/collections/thermochromic-pigments/products/green-to-yellow-thermochromic-pigment',
  },

  // ── Week 10 — Nails vs Screws ──────────────────────────────────────────────
  {
    id: 'w10-nails-screws-potato',
    date: '2026-11-05',
    weekNumber: 10,
    emoji: '🔩',
    title: 'Nails vs Screws: Which Fastener Wins?',
    conceptShort: 'Force · Simple Machines · Friction · Inclined Plane (Screw Thread)',
    wowFactor: 'A screw grips so hard it resists a hanging weight — but the same screw unscrews out cleanly by just turning backwards!',
    kidExplanation:
      'A nail and a screw both hold things together — but they work in completely different ways! A nail uses FORCE: you push it straight in by hammering, and it stays put because of friction (the material squeezing it on all sides). A screw uses a SIMPLE MACHINE called an inclined plane — the thread is a ramp wrapped in a spiral around the shaft. When you turn the screw, that ramp bites into the material and pulls the screw deeper with every turn. Because the thread locks into the surrounding material, a screw grips much harder against being pulled straight out. That is why screws are used in furniture and buildings — and why a claw hammer can pull a nail out with leverage, but cannot easily "un-thread" a screw.',
    vocab: [
      { word: 'Fastener',       definition: 'Any device that holds two materials together — nails and screws are both fasteners',                      color: 'blue'   },
      { word: 'Force',          definition: 'A push or pull — hammering a nail is using force to push it into the material',                           color: 'orange' },
      { word: 'Friction',       definition: 'The gripping force between two surfaces — what stops a nail from sliding straight back out',               color: 'red'    },
      { word: 'Thread',         definition: 'The spiral ridge on a screw — acts like a ramp that locks into surrounding material as the screw turns',   color: 'green'  },
      { word: 'Leverage',       definition: 'Using a long tool (like a claw hammer) to multiply force — makes pulling out a nail much easier',         color: 'purple' },
    ],
    realWorld: [
      '🍎 Apple peeler/corer: the coring spike is a screw mechanism — turning the handle drives a spiral cut through the apple',
      '💡 Light bulb: the base has a screw thread — you twist it in and the thread locks it into the socket',
      '🫙 Mason jar lid: screw threads on the jar and lid seal it tightly and release it cleanly by turning',
      '🚰 Garden faucet: threaded fittings connect the faucet to the pipe and the hose to the faucet — screwing them on creates a watertight seal',
      '🪑 Furniture: flat-pack furniture uses screws because they resist being pulled apart under load far better than nails',
      '🔩 Bolts and nuts: a bolt is just a screw that is fastened by a matching nut — the two sets of threads lock together',
    ],
    materials: [
      '2–3 large firm potatoes (raw, not soft)',
      '1 nail — approximately 6–8 cm (2.5 inch), round-head',
      '1 wood screw — approximately the same length as the nail, with visible threads',
      'Hammer',
      'Screwdriver (matching the screw head — Phillips or flathead)',
      'Claw hammer or nail remover',
      'String or twine — about 30 cm per load test',
      'A light hanging load: a full water bottle, a bag of coins, or a small heavy pouch (~200–400 g)',
      'Stable work surface (cutting board on a table, NOT held in hand)',
      'Observation worksheet and pencil',
    ],
    setupNotes: [
      'Choose firm, fresh potatoes — a soft or sprouting potato will not give good grip data.',
      'Pre-select a nail and screw of similar length so the comparison is fair.',
      'Test the screw fits your screwdriver BEFORE the session — a stripped or mismatched screwdriver ruins the demo.',
      'Prepare the hanging load in advance: tie string around it and leave a loop at the top ready to hook over the nail/screw head.',
      'Secure the potato on a stable cutting board on the table — NEVER let students hold the potato while hammering.',
      'For Step 3 (load test): insert nail and screw only halfway so they stick out enough to hang the string from.',
      'Have a spare potato ready in case one breaks apart during hammering.',
      'The teacher should do all hammering for G1–2; older G3–4 students may assist under close supervision.',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: '🔍 Hook & Predictions',
        instructions: [
          'Hold up a nail and a screw side by side. Ask: *"What is the difference between these two things?"* — take 3–4 responses.',
          'Ask: *"Which one do you think will be EASIER to push into the potato? Which will HOLD tighter? Which will be easier to pull back OUT?"*',
          'Take a silent vote for each question (thumbs up / thumbs down). Write the split on the board.',
          '**Do not confirm anything yet.** Tell students: "We are going to test all three questions today."',
        ],
      },
      {
        time: '5–18 min',
        phase: '🔨 Step 1 — Hammer In vs Screw In',
        instructions: [
          'Place the first potato on the cutting board on a stable table. All students watching from a safe distance.',
          '**Nail first:** Carefully hammer the nail fully into the potato with steady blows. Count the hammer strikes aloud with the class.',
          'Ask: *"How did the nail go in — straight push or did it spin? Did it need lots of force or a little?"*',
          '**Screw next:** Using the screwdriver, turn the screw into the same potato (or a fresh spot). Let students count the turns.',
          'Ask: *"How did the screw go in — straight push or did it spin? Which needed more total effort?"*',
          '**Expected:** The nail enters quickly with repeated blows. The screw requires more time and turning effort, but the threads visibly bite into the potato with each turn.',
          'Students record observations on their worksheet: "Ease of insertion" and "Force/effort needed" for each.',
        ],
      },
      {
        time: '18–32 min',
        phase: '⚖️ Step 2 — Load Test: Which Holds Better?',
        instructions: [
          'Take a fresh potato. Insert the nail halfway in. Insert the screw halfway in (same potato, different spots, well separated).',
          'Loop the hanging load string over the nail head. Observe: does the nail move, slip, or hold?',
          'Loop the same (or identical) load over the screw head. Observe: does the screw move, slip, or hold?',
          'Ask: *"Which fastener is sliding? Which is holding steady? WHY do you think that is?"*',
          '**Expected:** The screw holds noticeably better against the downward pull because its threads grip the potato flesh in all directions, not just on the shaft sides.',
          'If both hold with the first load, gradually and carefully add more weight to each. Stop the moment a fastener looks unstable.',
          'Students record: "Grip in the potato" and "Behaviour under a load" on their worksheet.',
          '⚠️ **Safety:** Keep all students back from the hanging load. Stop the test if the potato shifts or the fastener looks about to fail suddenly.',
        ],
      },
      {
        time: '32–44 min',
        phase: '🪝 Step 3 — Removal: Claw Hammer vs Screwdriver',
        instructions: [
          'Use the claw end of the hammer to lever the nail out of the potato. Let students watch the leverage in action.',
          'Ask: *"Did the nail come straight out? Was it easy or hard? What tool did we use?"*',
          'Now use the screwdriver to unscrew the screw by turning counter-clockwise. Count the turns as it comes out.',
          'Ask: *"Did the screw come straight out or did it spin out? Could we use the claw hammer on the screw? Why not?"*',
          '**Expected:** The nail levers out using the claw hammer\'s fulcrum. The screw must be turned out — the threads that made it grip also mean it resists being pulled straight; it must be "un-threaded." A claw hammer cannot remove a screw because it cannot engage the thread.',
          'Compare the two holes left behind in the potato. Which is bigger? Cleaner? More torn?',
          'Students complete: "Ease of removal" and "Hole left behind" on their worksheet.',
        ],
      },
      {
        time: '44–50 min',
        phase: '✏️ Draw, Write & Conclude',
        instructions: [
          'Students complete the observation table on their worksheet.',
          'G1–2: Draw a nail and a screw. Add an arrow showing how each goes INTO the potato (straight arrow vs. spiral arrow). Write one sentence: *"The screw held better because ___."*',
          'G3–4: Write a full conclusion paragraph using at least THREE of the vocab words: thread, friction, force, leverage, fastener.',
          '2–3 students share their conclusion. Close with: *"A nail is quick — force in, force out. A screw is smart — it uses a simple machine to grip from the inside. Builders choose screws when they cannot afford things to fall apart."*',
          '**Extension (finish early):** Point out the real-world images — apple peeler, light bulb, mason jar, faucet. Ask students to identify WHERE the screw thread is on each one and what job it is doing.',
        ],
      },
    ],
    discussionQuestions: [
      {
        question: 'Which fastener was easier to insert into the potato, and why?',
        answer: 'The nail was generally faster to insert — it goes in with straight hammer blows. The screw required more turns and effort but its thread gave it more grip.',
      },
      {
        question: 'What is the purpose of the thread (the spiral ridge) on a screw?',
        answer: 'The thread acts like a ramp wrapped in a spiral — as the screw turns, the ramp bites into the surrounding material and pulls the screw deeper. The threads also lock into the material, making it very hard to pull the screw straight out.',
      },
      {
        question: 'Why did the screw hold the hanging weight better than the nail?',
        answer: 'The screw\'s threads grip the material in all directions around the shaft. A nail only has friction on its sides — a strong enough pull overcomes that friction. The threads of a screw mechanically interlock with the material, so it resists being pulled out much more strongly.',
      },
      {
        question: 'How does a claw hammer help remove a nail? What is that called?',
        answer: 'The claw acts as a lever — the head of the hammer is the fulcrum, and the long handle multiplies the force you apply. This is called leverage. It lets you pull out a nail with far less effort than pulling it straight by hand.',
      },
      {
        question: 'Could you use a claw hammer to remove a screw? Why or why not?',
        answer: 'No — a claw hammer can only pull things straight up. A screw must be turned out because its threads are wound into the material. Pulling it straight would damage both the screw and the material. You need a screwdriver to follow the thread back out.',
      },
      {
        question: 'Where else in everyday life do you see screw threads being used?',
        answer: 'Jar lids, light bulb bases, faucet fittings, hose connectors, bottle caps, bolts and nuts in furniture — anywhere something needs to seal tightly or resist being pulled apart.',
      },
    ],
    scienceBehindIt:
      'A nail is a simple fastener that works by friction: hammering displaces material (the potato flesh, or wood fibres in timber) laterally, and the compressed material squeezes the nail shaft on all sides. The holding force is purely frictional — proportional to the radial compression. This is why nails resist lateral loads (shear) reasonably well but are relatively poor at resisting axial withdrawal loads (being pulled straight out).\n\nA screw incorporates a helical inclined plane — the thread — which is one of the six classical simple machines. As the screw turns, each point on the thread travels a long helical path while the screw advances only a short distance axially. This mechanical advantage means a relatively small turning force (torque) produces a large axial force, driving the screw deep into the material. More importantly, the displaced material interlocks mechanically with the thread valleys, creating a much stronger resistance to axial withdrawal than friction alone provides. The thread geometry essentially turns "pull-out" resistance into a shear problem for the surrounding material — the material would have to shear along a cylindrical surface to release the screw.\n\nRemoval by lever (claw hammer) exploits the principle of moments: Force × distance from fulcrum = torque. The long hammer handle gives a large mechanical advantage, allowing the small applied force to generate enough torque at the fulcrum to overcome the nail\'s frictional holding force.',
    safetyNotes:
      '⚠️ Secure the potato on a stable cutting board on the table — never hold it in your hand while hammering. Keep all fingers well clear of the nail/screw during insertion. The teacher should handle all hammering for younger students. Nails and screws have sharp points — handle with care and keep them away from eyes. When testing the hanging load, stand back and stop immediately if the fastener or potato becomes unstable. Dispose of nails and screws in a closed container, not loose in the bin.',
    referenceVideo: '',
  },


  // ── Week 11 — Ramp It Up! ─────────────────────────────────────────────────
  {
    id: 'w11-ramp-it-up',
    date: '2026-11-12',
    weekNumber: 11,
    emoji: '🚗',
    title: 'Ramp It Up!',
    conceptShort: 'Simple Machines · Inclined Plane · Force · Motion',
    wowFactor: 'The same car rolls farther and faster just by changing the height of the ramp — no pushing, no extra force!',
    kidExplanation:
      'A ramp is a SIMPLE MACHINE — a tool that helps us do a job more easily. Its scientific name is an INCLINED PLANE, which just means a flat surface set at an angle. Instead of lifting something straight up, we can slide or roll it along the ramp. The ramp spreads the force over a longer distance, making the job easier. When we roll a car DOWN a ramp, the ramp also changes how fast the car moves: a steeper ramp lets gravity pull the car down more sharply, so it reaches the bottom faster and travels farther. A gentler ramp slows it down. The height of the ramp controls the speed — that is physics!',
    vocab: [
      { word: 'Simple Machine', definition: 'A tool that makes a job easier by changing the direction or size of a force', color: 'blue' },
      { word: 'Inclined Plane', definition: 'The scientific name for a ramp — a flat surface set at an angle', color: 'orange' },
      { word: 'Force', definition: 'A push or pull — ramps change how much force we need to move an object', color: 'red' },
      { word: 'Fair Test', definition: 'An experiment where we only change ONE thing at a time so the results are trustworthy', color: 'green' },
      { word: 'Variable', definition: 'The one thing we intentionally change in an experiment — here it is ramp height', color: 'purple' },
    ],
    realWorld: [
      '♿ Wheelchair ramps — a gentle inclined plane lets people move between heights without steps',
      '🛻 Loading ramps on trucks — workers slide heavy boxes up instead of lifting them straight',
      '🛝 Playground slides — an inclined plane that lets you roll or slide down safely',
      '🛹 Skateboard ramps — steeper ramps = faster speed at the bottom',
      '🏔️ Mountain roads — roads zigzag up a mountain (gentler angle) instead of going straight up',
      '🛗 Spiral car parks — a long gentle ramp instead of a steep vertical lift',
    ],
    materials: [
      '1 toy car or small wheeled vehicle per group',
      '1 piece of stiff cardboard or a smooth wooden board (the ramp)',
      'A stack of books — start with 1–2 books, then increase to 4–5 for the steeper ramp',
      'Ruler or measuring tape',
      'Tape (to mark the starting line and landing spot)',
      'Pencil and recording sheet',
    ],
    setupNotes: [
      'Test the ramp yourself first — the cardboard needs to be stiff enough not to buckle under the car.',
      'Mark a starting line on the ramp with tape — cars must always be released from the same point.',
      'Mark a "landing zone" on the floor past the end of the ramp to measure distance easily.',
      'Use the same car for all trials — switching cars changes the results.',
      'Make the floor surface consistent under the ramp — carpet vs. tile gives very different distances.',
      'Build the low ramp with 1–2 books and the high ramp with 4–5 books — the contrast should be obvious.',
      'Practice releasing without pushing — open fingers and let go. Do not flick the car.',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: '🚗 Hook — Up the Ramp',
        instructions: [
          'Place a toy car on the table next to a stack of 4–5 books. Ask: *"I need to get this car to the top of the books — without picking it up. How could I do it?"*',
          'Take 3–4 ideas from students. Introduce a piece of cardboard as a possible answer.',
          'Ask: *"What do you notice about this cardboard? Where have you seen something like this before?"*',
          'Guide toward the words: slope, angle, ramp.',
          '**Do not explain the science yet — let curiosity build.**',
        ],
      },
      {
        time: '5–12 min',
        phase: '📐 Discover What a Ramp Is',
        instructions: [
          'Lean the cardboard against the books to make a ramp. Roll the car slowly UP the ramp.',
          'Ask: *"Is a ramp flat like a table, or does it slope?"*',
          'Introduce the vocabulary: *"A ramp is a SIMPLE MACHINE — it helps us do jobs by changing how we apply a force. Its scientific name is an INCLINED PLANE — a flat surface set at an angle."*',
          'Ask: *"Instead of lifting something straight up, what does a ramp let us do?"* (Move it along a slope.)',
          'Ask: *"Can you name another place where people use ramps?"* — expect: slides, wheelchair ramps, skateboard ramps, loading truck ramps.',
          'Write on board: **SIMPLE MACHINE — INCLINED PLANE**.',
        ],
      },
      {
        time: '12–20 min',
        phase: '🔮 Predict — Down the Ramp',
        instructions: [
          'Now shift focus to rolling DOWN. Set up two ramps: low (1–2 books) and high (4–5 books).',
          'Say: *"We have a LOW ramp and a HIGH, steeper ramp. I will release the same car from the same starting line on each one — no pushing."*',
          'Ask: *"What do you think will happen? Will the car travel farther from the low ramp or the high ramp? Will it be faster or slower?"*',
          'Students write: *"I predict the car will travel ________ on the high ramp because ________."*',
          'Take a class vote — record the split on the board.',
          'Ask: *"What are we CHANGING? What must we KEEP THE SAME to make it a fair test?"* — only ramp height changes; car, surface, and release point stay the same.',
        ],
      },
      {
        time: '20–36 min',
        phase: '🧪 Hands-On Ramp Experiment',
        instructions: [
          'Groups set up their LOW ramp (1–2 books). Mark or confirm the starting line.',
          '**Low ramp — Trial 1:** Place the car at the starting line, release without pushing. Measure how far it travels from the bottom of the ramp. Record.',
          '**Low ramp — Trial 2:** Repeat exactly. Record. Average the two distances.',
          '**Switch to HIGH ramp (4–5 books).** Ask: *"Before we test — has your prediction changed?"*',
          '**High ramp — Trial 1:** Release from the same starting line. Measure and record.',
          '**High ramp — Trial 2:** Repeat. Record. Average.',
          'Ask during the experiment: *"Did the car travel the same distance every time?"* / *"What changed when we raised the ramp?"* / *"Was the result what you predicted?"*',
          '⚠️ **If results vary:** check the car starts at exactly the same line and is released without any push. Repeat the trial — do not tell students what the result should be.',
        ],
      },
      {
        time: '36–45 min',
        phase: '💡 Compare, Explain & Real World',
        instructions: [
          'Come back together. Groups share their distances — write them on the board.',
          'Ask: *"When we changed the ramp from low to high, the car ______."* (Traveled farther / moved faster.)',
          'Explain: *"A steeper ramp lets gravity pull the car down more sharply — more of gravity\'s force goes into moving the car forward. A gentler ramp spreads that same force over a longer distance, so the car moves more slowly."*',
          '**Key teaching point:** A steeper ramp is NOT always easier. A steep ramp makes going DOWN faster — but it takes MORE force to push something UP it. A gentler ramp requires LESS force to push up, but the object has to travel farther.',
          'Write on board: ⬇️ STEEP ramp = less force needed to go down (but harder to push up). ⬆️ GENTLE ramp = more force to go down (but easier to push up).',
          'Ask: *"Would a very steep ramp always be the easiest way to move a heavy box upward?"* (No — a gentler ramp uses less force going up.)',
          'Ask: *"Would the results be different if the ramp surface were rough?"* (Yes — friction would slow the car down on both ramps.)',
        ],
      },
      {
        time: '45–50 min',
        phase: '✏️ Record & Share Out',
        instructions: [
          'Students complete the recording sheet:',
          '*"My prediction: I think the car will travel farther on the ________ ramp because ________."*',
          '*"My observation: The car traveled ________ on the low ramp and ________ on the high ramp."*',
          '*"My conclusion: I learned that changing the ramp ________ can change ________."*',
          'Draw or list 3 ramps used to carry something UP. Draw or list 3 ramps used to carry something DOWN.',
          'G3–4 extension: *"Which ramp would you choose to move a heavy box UP? Why?"*',
          '2–3 students share. Close: *"Today you discovered that ramps are one of the oldest and most useful simple machines ever invented. The inclined plane has been used for thousands of years — from building the pyramids to loading delivery trucks today."*',
        ],
      },
    ],
    discussionQuestions: [
      {
        question: 'What is a simple machine?',
        answer: 'A tool that makes a job easier by changing the direction or amount of force needed.',
      },
      {
        question: 'What is the scientific name for a ramp, and what does it mean?',
        answer: 'An inclined plane — a flat surface set at an angle.',
      },
      {
        question: 'Why did the car travel farther from the high ramp than the low ramp?',
        answer: 'The steeper angle means more of gravity\'s force is directed along the ramp, so the car accelerates faster and has more speed at the bottom, carrying it farther.',
      },
      {
        question: 'What made our experiment a "fair test"?',
        answer: 'We only changed one thing — the ramp height. The car, the surface, and the release point all stayed the same.',
      },
      {
        question: 'Is a steeper ramp always better? Why or why not?',
        answer: 'No. A steeper ramp is faster going down but requires more force to push something up. A gentler ramp requires less force going up, but the object travels farther.',
      },
      {
        question: 'Where do you see ramps used in real life to carry things UP?',
        answer: 'Loading ramps on trucks, wheelchair ramps, mountain roads, car park spirals.',
      },
      {
        question: 'Where do you see ramps used to safely carry things DOWN?',
        answer: 'Playground slides, skateboard ramps, moving walkways, luggage chutes at airports.',
      },
    ],
    scienceBehindIt:
      'A ramp (inclined plane) is one of the six classical simple machines. It allows a load to be moved between two heights with less instantaneous force than lifting directly, at the cost of moving the load through a greater total distance. The mechanical advantage (MA) of a ramp is: MA = length of ramp ÷ height of ramp. A longer, gentler ramp has a higher MA — less force needed, but over a longer distance.\n\nWhen a wheeled vehicle rolls DOWN an inclined plane, its acceleration depends on the angle of inclination (θ): the component of gravity acting along the ramp is g·sin(θ). For a steeper angle, sin(θ) is larger, so the car accelerates more quickly. By the time it reaches the bottom, it has greater velocity. Greater velocity at the bottom means greater kinetic energy and therefore a greater horizontal distance traveled after leaving the ramp (assuming a consistent surface and no additional force).\n\nFriction complicates the relationship: rougher ramp surfaces or wheels absorb kinetic energy, reducing final speed. This is why controlling the surface and car (the controlled variables) is essential to a valid comparison — a core concept in experimental design.',
    safetyNotes:
      'No significant hazards. Ensure the ramp is stable and cannot tip off the books. Keep the floor around the landing zone clear. Students release the car with a flat palm (not a flick) to avoid launching it in an uncontrolled direction. Retrieve the car after each trial before the next student attempts.',
    referenceVideo: '',
  },

  // ── Week 12 — Rotation and Gears ──────────────────────────────────────────
  {
    id: 'w12-rotation-and-gears',
    date: '2026-11-19',
    weekNumber: 12,
    emoji: '⚙️',
    title: 'Rotation and Gears',
    conceptShort: 'Rotation · Geometry · Gears · Simple Machines',
    wowFactor: 'When you turn one gear, the connected gear spins in the OPPOSITE direction — and a small gear connected to a big one makes the big gear turn more slowly!',
    kidExplanation:
      'ROTATION means turning around a fixed point — like a wheel, a clock hand, or your whole body spinning. Not all shapes look the same when you rotate them: a circle always looks the same, but a rectangle looks different after a quarter turn. GEARS are special circular wheels with teeth around the edges. When two gears connect, their teeth push each other and make both gears turn — but in OPPOSITE directions. If Gear A turns clockwise, Gear B turns counterclockwise. The SIZE of the gears matters too: a small gear connected to a big gear makes the big gear turn more slowly, and the big gear connected to a small one makes the small gear spin faster. Gears are how machines like clocks, bicycles and car engines control speed and direction.',
    vocab: [
      { word: 'Rotation', definition: 'Turning around a fixed point — like a wheel spinning around its center', color: 'blue' },
      { word: 'Gear', definition: 'A circular wheel with teeth that connects to other gears to transfer movement', color: 'orange' },
      { word: 'Teeth', definition: 'The little points around a gear\'s edge that lock into another gear\'s teeth', color: 'red' },
      { word: 'Driver Gear', definition: 'The gear that starts the movement — the one you turn first', color: 'green' },
      { word: 'Driven Gear', definition: 'The gear that gets moved by the driver gear', color: 'purple' },
      { word: 'Interlocking', definition: 'When two gear\'s teeth fit perfectly together so they can push each other', color: 'blue' },
      { word: 'Direction', definition: 'Which way something turns — clockwise (like a clock) or counterclockwise (the opposite)', color: 'orange' },
    ],
    realWorld: [
      '🚲 Bicycle — the pedal gear drives the wheel gear through a chain; different gear sizes change how hard you pedal',
      '🕰️ Clock — tiny gears inside keep the hour, minute and second hands turning at exactly the right speeds',
      '🚗 Car engine — gear systems convert the engine\'s fast rotation into the right speed for the wheels',
      '🪛 Hand drill — turning the handle slowly makes the drill bit spin very fast through connected gears',
      '🏗️ Crane — gears multiply your turning force so you can lift enormous loads with one handle',
      '🎡 Ferris wheel — large gear systems keep the wheel turning smoothly and slowly',
    ],
    materials: [
      '2 large paper cups per group',
      '2 small paper cups per group',
      'Scissors',
      'Tape or pins to mount the gears (a corkboard or cardboard base works well)',
      'Pencils or skewers as axles',
      'Optional: markers to color-code the teeth and track rotation direction',
    ],
    setupNotes: [
      'Cut evenly-spaced teeth into the rims of the paper cups — 8 teeth for large cups, 6 for small cups works well.',
      'Fold the right side of each tooth slightly outward — this angle helps the teeth interlock smoothly.',
      'Mount gears on a flat base (corkboard or cardboard) using pencils as axles through the cup base.',
      'Make sure the teeth of two connected gears mesh snugly — if they slip, adjust the distance between axles.',
      'Have one large and one small gear ready to demonstrate gear ratio before students build their own.',
      'Test your gear train yourself before class — paper cup gears require some patience to get right.',
    ],
    sessionPlan: [
      {
        time: '0–8 min',
        phase: '🌀 Warm-Up — What Do You Know About Rotation?',
        instructions: [
          'Ask everyone to stand up. "We\'re going to rotate our bodies — a rotation is when something turns around a fixed point."',
          'Lead: quarter turn (90°), half turn (180°), full turn (360°). Have students do each one.',
          'Ask: *"What happens when you turn your body? Do you end up looking in the same direction?"*',
          'Ask: *"What if a shape rotates? Does it always look the same after a turn?"*',
          'Show: a circle drawn on paper — rotate it. Looks the same. A rectangle — rotate it 90°. Looks different.',
          'Key point: *"A circle always looks the same after any rotation — that\'s exactly why gears are circular. If gears were square, they\'d wobble!"*',
        ],
      },
      {
        time: '8–18 min',
        phase: '⚙️ What Are Gears?',
        instructions: [
          'Show two interlocked gears (or draw on the board). Ask: *"What do you notice about the shape? What are those points around the edge?"*',
          'Introduce vocabulary: *"A gear is a circular wheel with TEETH — the little points around the edge. The teeth of one gear lock into the teeth of another gear."*',
          'Ask: *"Why do gears have teeth? What would happen if the edges were smooth?"* (They\'d slip and not transfer movement.)',
          'Ask: *"Why are gears ROUND and not square?"* (A circle keeps a consistent distance from its center as it rotates — a square wouldn\'t.)',
          'Demonstrate: turn one gear slowly. Ask: *"Which direction does the connected gear turn?"* (Opposite direction.)',
          'Key rule: *"When two gears touch, they always turn in OPPOSITE directions. If one goes clockwise, the other goes counterclockwise."*',
          'Ask: *"What do you think happens if one gear is BIGGER than the other?"* Take predictions — don\'t confirm yet.',
        ],
      },
      {
        time: '18–22 min',
        phase: '🔮 Predict the Gear Train',
        instructions: [
          'Set up: one large gear and one small gear connected. Ask students to predict: *"If I turn the big gear slowly, what will the small gear do — spin faster or slower?"*',
          'Class vote. Record on board.',
          'Ask: *"If the big gear has 20 teeth and the small gear has 10 teeth, how many times do you think the small gear turns for every one turn of the big gear?"*',
          'Write predictions down — reveal the answer during the hands-on activity.',
        ],
      },
      {
        time: '22–38 min',
        phase: '🛠️ Build a Gear Train',
        instructions: [
          'Distribute materials. Students cut teeth into their paper cups — aim for evenly spaced teeth, then fold the right side of each tooth slightly outward.',
          'Mount two gears on the base so their teeth just touch. Turn one gear — observe the other.',
          '**Investigation 1:** Turn the BIG gear. Record prediction and observation — what does the small gear do?',
          '**Investigation 2:** Turn the SMALL gear. Record prediction and observation — what does the big gear do?',
          '**Investigation 3:** Add a THIRD gear between the two. Now what happens to the first and last gear — same direction or opposite?',
          'Ask during the activity: *"Which gear is the DRIVER? Which is DRIVEN?"* / *"Do the gears turn in the same direction when you add a third?"* (Yes — the middle gear reverses direction twice, so first and last end up the same.)',
          '⚠️ If teeth are slipping: adjust the distance between the axle holes — teeth need to mesh snugly but not bind.',
        ],
      },
      {
        time: '38–43 min',
        phase: '💡 Gear Size — Slow and Fast',
        instructions: [
          'Bring class together. *"What did you discover? Does the size of the gear matter?"*',
          'Explain: *"A small gear connected to a big gear makes the big gear turn MORE SLOWLY. A big gear connected to a small gear makes the small gear spin FASTER."*',
          'Example: *"If the big gear has 20 teeth and the small one has 10 teeth, the small gear makes TWO complete rotations for every ONE rotation of the big gear."*',
          'Ask: *"Where might you WANT something to turn slowly?"* (Clock hands, Ferris wheel.) *"Where do you want something to spin fast?"* (Drill bit, fan.)',
          'G3–4 extension: *"Can you design a gear system where the first and last gears turn in the SAME direction? How many gears would you need?"* (3 — the middle gear reverses direction twice.)',
        ],
      },
      {
        time: '43–50 min',
        phase: '✏️ Draw, Record & Exit Ticket',
        instructions: [
          'Students draw three connected gears and add arrows showing the direction each one turns.',
          'Label the DRIVER gear and the DRIVEN gear.',
          'Exit ticket questions: *"What is rotation? What is a gear? Why do gears have teeth? If two gears touch, do they turn in the same or opposite directions? Why are most gears circular?"*',
          'G3–4: *"How does changing the size of a gear affect how it moves?"*',
          'Close: *"Today you discovered that rotation is more than just spinning — it\'s how machines transfer movement and control speed. Gears are geometry in action: shapes + rotation + interlocking teeth = movement. That\'s engineering!"*',
        ],
      },
    ],
    discussionQuestions: [
      {
        question: 'If Gear A turns clockwise, which way will Gear B turn when they touch?',
        answer: 'Counterclockwise — connected gears always turn in opposite directions.',
      },
      {
        question: 'Why do gears have teeth?',
        answer: 'The teeth lock into each other so the gears can push each other and transfer movement without slipping.',
      },
      {
        question: 'Why are most gears round (circular)?',
        answer: 'A circle keeps a consistent distance from its center as it rotates — a square or rectangle would wobble and the teeth would not stay connected.',
      },
      {
        question: 'What happens when a small gear drives a larger gear?',
        answer: 'The larger gear turns more slowly — it takes more teeth passing to complete one full rotation.',
      },
      {
        question: 'What happens when you add a third gear between two gears?',
        answer: 'The first and last gears turn in the same direction — the middle gear reverses direction twice, cancelling out.',
      },
      {
        question: 'Where do you see gears in real life?',
        answer: 'Bicycles, clocks, car engines, hand drills, cranes, Ferris wheels, can openers.',
      },
      {
        question: 'What would happen if gears were square instead of round?',
        answer: 'They would wobble as they turned, the teeth would not stay connected, and the movement would be uneven and jerky.',
      },
    ],
    scienceBehindIt:
      'Rotation is the motion of a body around a fixed axis. The angle of rotation is measured in degrees: 90° = quarter turn, 180° = half turn, 360° = full rotation. A circle has rotational symmetry of infinite order — it maps onto itself after any angle of rotation. This is why gears are circular: a circular gear maintains a constant distance from its center to the contact point (the pitch radius), keeping the teeth engaged at a consistent depth.\n\nGear ratio is the relationship between the number of teeth on two meshed gears: Gear Ratio = teeth on driven gear ÷ teeth on driver gear. If the driver gear has 10 teeth and the driven gear has 20, the gear ratio is 2:1 — the driven gear rotates once for every two rotations of the driver (slower output). Conversely, a 10-tooth driven gear driven by a 20-tooth driver has a gear ratio of 0.5:1 — the driven gear rotates twice for every one rotation of the driver (faster output, less torque).\n\nDirection rule: two directly meshed gears always rotate in opposite directions. Adding an idler gear (a third gear between two others) reverses the output direction again, so the first and last gears rotate in the same direction. This is used in clock mechanisms and gearboxes to control both speed and direction of output.',
    safetyNotes:
      'Scissors are used to cut teeth into paper cups — ensure students cut away from fingers and use blunt-nosed scissors where possible. Pencils used as axles should be pointed downward into a stable base, not held in the hand. No significant injury risk; the main challenge is patience with the tooth-cutting process.',
    referenceVideo: '',
  },

  // ── Week 13 — Insulation & Igloos ─────────────────────────────────────────
  {
    id: 'w13-insulation-igloos',
    date: '2026-12-03',
    weekNumber: 13,
    emoji: '🏔️',
    title: 'Insulation & Igloos',
    conceptShort: 'Insulation · Heat Transfer · Conductors vs Insulators · Air Pockets',
    wowFactor: 'Igloos are made of ice but stay warm inside — because snowflakes are 90% air, and air is a terrible conductor of heat!',
    kidExplanation:
      'Insulation is like a cozy winter coat for your food, drinks, or house. It works by SLOWING DOWN how heat moves. Heat always tries to move from warm places to cold places — but insulation acts like a wall that slows that movement way down. The secret? TINY AIR POCKETS. Air is really bad at conducting heat, meaning heat can barely pass through it. Foam cups are full of tiny trapped air bubbles — that\'s why your hot chocolate stays warm and your ice cream stays cold! Snowflakes are made of ice but they\'re also about 90% air pockets. So a wall of snow blocks heat the same way a foam cup does. That\'s the igloo secret: body heat from the people inside gets TRAPPED by the snowy walls, and the freezing outside air can\'t get in!',
    vocab: [
      { word: 'Insulation', definition: 'A material that slows down how heat moves from one place to another', color: 'blue' },
      { word: 'Heat Transfer', definition: 'Heat moving from a warm place to a cold place', color: 'orange' },
      { word: 'Conductor', definition: 'A material that lets heat pass through it easily (like ceramic or metal)', color: 'red' },
      { word: 'Insulator', definition: 'A material that blocks heat from passing through (like foam or snow)', color: 'green' },
      { word: 'Air Pockets', definition: 'Tiny bubbles of trapped air — air is a poor conductor, so air pockets slow heat down', color: 'purple' },
    ],
    realWorld: [
      '🏠 House walls — filled with foam or fiberglass insulation to keep heat inside in winter',
      '☕ Thermos — vacuum + foam layers trap heat so drinks stay hot for hours',
      '🧥 Puffy jacket — tiny air pockets trapped between the feathers or fibers keep you warm',
      '🧊 Foam cooler — air pockets block outside heat from reaching the ice',
      '🏔️ Igloo — packed snow\'s 90% air pockets insulate against -40°C outside temperatures',
    ],
    materials: [
      '1 ceramic mug',
      '1 foam/Styrofoam cup',
      'Ice cubes (6 per cup)',
      'Space heater (low/gentle setting)',
      'Timer',
      'Optional: thermometer probe to measure cup exterior temperatures',
      'Optional: thermos or puffy jacket to show as insulation examples',
    ],
    setupNotes: [
      'Place both cups at equal distance from the heater before class so the demo is ready to go',
      'Use equal numbers (or equal mass) of ice cubes in each cup for a fair test',
      'Set the heater to a gentle/low setting — the goal is a noticeable difference after 10 minutes, not instant melting',
      'Have students touch the outside of each cup after a few minutes — the ceramic will feel warmer, reinforcing the concept',
      'Optional: probe the exterior of each cup with a thermometer midway through for a concrete data point',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: 'Hook: The Igloo Mystery',
        instructions: [
          'Ask: "Igloos are built from blocks of ICE and SNOW — which are freezing cold. So why are igloos actually warm inside?"',
          'Let students debate. Write their ideas on the board.',
          'Ask: "Have you worn a puffy coat? Why does it keep you warm? What about a foam cup?"',
          'Say: "All of these have something in common. Today we\'re going to discover what it is — and then prove it with an experiment."',
        ],
      },
      {
        time: '5–12 min',
        phase: 'What is Insulation?',
        instructions: [
          'Explain: "Insulation is like a cozy winter coat — it slows down how heat moves."',
          '"Heat always tries to move from warm to cold. Insulation acts like a wall that slows that movement."',
          '"The secret ingredient in most good insulators: TINY AIR POCKETS. Air is really bad at conducting heat."',
          'Examples: puffy jacket (air pockets between fibers), foam cup (95% air bubbles), snowflakes (ice + 90% air pockets).',
          'Show or squeeze the foam cup — let students feel how spongy/air-filled it is.',
        ],
      },
      {
        time: '12–15 min',
        phase: 'Predictions',
        instructions: [
          'Show both cups: ceramic mug vs foam cup.',
          '"Which cup is better insulation? In which cup will the ice melt faster?"',
          'Take a class vote — tally on the board. Have 2–3 students explain their reasoning.',
        ],
      },
      {
        time: '15–25 min',
        phase: 'The Experiment',
        instructions: [
          'Place equal ice in both cups. Turn space heater on gentle heat behind both cups at equal distance.',
          'Set a timer for 10 minutes.',
          'While waiting: "Touch the outside of each cup — which feels warmer? What does that tell you?"',
          'After 10 minutes: compare meltwater. Ceramic will show significantly more melting.',
        ],
      },
      {
        time: '25–35 min',
        phase: 'Explain the Results',
        instructions: [
          'Write on board: CERAMIC = poor insulator → heat passes through → ice melts fast.',
          'FOAM = great insulator → air pockets block heat → ice stays frozen longer.',
          '"Ceramic is a solid, dense material — like stone. Heat moves through dense, solid things easily."',
          '"Foam is full of tiny trapped air bubbles. Heat can\'t travel well through air."',
          'Back to the igloo: "Snowflakes = ice + 90% air pockets. Same as foam — the air does the insulating."',
          '"Can you think of things in your life that use insulation?" (thermos, foam lunchbox, house walls, sleeping bag)',
        ],
      },
      {
        time: '35–40 min',
        phase: 'Draw & Share',
        instructions: [
          'Students draw both cups with arrows showing which lets heat in.',
          'Draw an igloo — label where the air pockets are, draw people warm inside.',
          'Fill in: "Insulation works by _____." / "Igloos stay warm because snowflakes are ___% air pockets."',
          '2–3 students share their igloo drawing and explanation.',
        ],
      },
    ],
    discussionQuestions: [
      {
        question: 'Why does the foam cup keep ice colder than the ceramic cup?',
        answer: 'Foam is full of tiny trapped air pockets. Air is a poor conductor of heat, so it blocks the warm air from reaching the ice. Ceramic is denser and lets heat pass through more easily.',
      },
      {
        question: 'How can an igloo made of ice keep people warm inside?',
        answer: 'Snowflakes are made of ice but are about 90% air pockets. Those trapped air pockets act as insulation — they block the cold outside air from entering and trap the body heat of the people inside.',
      },
      {
        question: 'Can you think of things that use insulation to keep something warm or cold?',
        answer: 'Thermos, foam cooler, puffy jacket, sleeping bag, house walls (foam/fiberglass insulation), oven mitts, foam coffee cup sleeves.',
      },
      {
        question: 'What would happen if you made the igloo walls thicker?',
        answer: 'The thicker the wall, the more air pockets between inside and outside, so the better the insulation — heat would transfer even more slowly.',
      },
    ],
    scienceBehindIt:
      'Heat always moves from warmer areas to cooler areas through three mechanisms: conduction (direct contact), convection (fluid movement), and radiation (electromagnetic waves). Insulation primarily reduces conduction. The key property is thermal conductivity — a measure of how easily heat passes through a material. Air has extremely low thermal conductivity (~0.025 W/m·K), which is why trapping air in a material makes it a good insulator. Ceramic has moderate-to-poor insulation: it allows heat to transfer through its dense molecular structure relatively easily, so the ice absorbs heat faster and melts sooner. Foam (Styrofoam) is ~95% air by volume — the polymer matrix just holds the air pockets in place. Snow has a similar structure: snowflakes are ice crystals with ~90% trapped air, giving compressed snow thermal conductivity closer to foam than to solid ice. Inside a real igloo, body heat from occupants (each person radiates ~100W) is trapped by the insulating walls, maintaining interior temperatures well above freezing even when outside temperatures reach -40°C.',
    safetyNotes:
      'Space heater: keep at low/gentle setting and supervise at all times. Do not let students touch the heater. Keep a safe distance (at least 60cm) from the cups. No significant hazards — this is an observation experiment.',
    referenceVideo: '',
  },

  // ── Week 14 — Hot Rises, Cold Sinks ────────────────────────────────────────
  {
    id: 'w14-hot-rises-cold-sinks',
    date: '2026-12-10',
    weekNumber: 14,
    emoji: '🌡️',
    title: 'Hot Rises, Cold Sinks',
    conceptShort: 'Convection · Density · Molecules & Temperature · Warm Water Rises',
    wowFactor: 'Red hot water and blue cold water can sit in the same straw without mixing — and flipping the order makes them swirl together instantly!',
    kidExplanation:
      'Everything is made of tiny molecules that are always moving. In HOT water the molecules zoom around fast and spread out. In COLD water they move slowly and stay packed close together. That is why food color spreads faster in hot water. Because hot water is more spread out, it is LIGHTER than the same amount of cold water. Lighter things float up, heavier things sink down — so hot water RISES and cold water SINKS. When you put hot water on top of cold in the straw, everything is already in the right place, so it stays layered (red on top, blue on the bottom). When you put cold water on top of hot, the heavy cold water sinks and the light hot water rises — so they swap places and mix! Igloos use this trick: warm air rises and gets trapped in the dome, a small hole at the top lets smoke out, and a low entrance lets fresh air in without letting the warm air escape.',
    vocab: [
      { word: 'Molecules', definition: 'Tiny particles that everything is made of — they are always moving', color: 'blue' },
      { word: 'Density', definition: 'How tightly packed the molecules are. Cold water is denser (heavier) than hot water', color: 'purple' },
      { word: 'Convection', definition: 'Warm liquid or air rising while cool liquid or air sinks, creating a circular flow', color: 'orange' },
      { word: 'Rise', definition: 'Hot, spread-out water or air floats up', color: 'red' },
      { word: 'Sink', definition: 'Cold, packed-together water or air drops down', color: 'green' },
    ],
    realWorld: [
      '🚿 Water heater tank — hot water collects at the top and is drawn off there, while cold water enters at the bottom',
      '🏠 Multi-level homes — the top floor is warmer than the bottom floor when heating is on',
      '🎈 Hot air balloons — heated air is lighter than the cool air around it, so the balloon floats up',
      '🍲 A simmering pot — you can see the water circulating as hot water rises and cooler water sinks',
      '🏔️ Igloos — the dome traps warm air, a small hole at the top lets smoke and harmful gases escape, and a low entrance brings in fresh air without letting warm air out',
    ],
    materials: [
      '2 clear glass cups with hot/warm water (1 for demo, 1 spare)',
      '1 clear glass cup with ice and cold water',
      '1 empty cup for discarding water',
      'Blue (cool) food coloring',
      'Red (warm) food coloring',
      '2 clear straws (more so students can test it themselves)',
    ],
    setupNotes: [
      'Use warm water from the tap or a kettle that has cooled slightly — hot enough to see a difference, but safe for students to handle',
      'Add ice to the cold cup a few minutes ahead so the water is properly cold; remove the ice before the straw test',
      'Use clear glass cups so everyone can see the colors mix',
      'Put the blue food coloring in the cold water and the red in the warm water',
      'Have an empty cup ready to discard water between rounds, and extra straws for students to try it themselves',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: 'Hook: Why Does Hot Air Rise?',
        instructions: [
          'Ask: "Have you ever noticed the top floor of a house is warmer than the bottom floor? Why?"',
          'Let students share ideas. Write them on the board.',
          'Say: "Today we will see this with colored water — and then connect it to how igloos work."',
        ],
      },
      {
        time: '5–12 min',
        phase: 'Predict: Drops of Food Color',
        instructions: [
          'Show the hot cup and the cold cup side by side.',
          'Ask: "What will happen when we add a drop of food color to each, without stirring? Which will mix faster?"',
          'Take a class vote and have 2–3 students explain their reasoning.',
          'Add a drop of red to the hot water and a drop of blue to the cold water at the same time. Watch.',
        ],
      },
      {
        time: '12–17 min',
        phase: 'Observe & Explain: Molecules',
        instructions: [
          'The color spreads faster in the hot water.',
          'Explain: "Molecules in hot water move faster and spread out. In cold water they move slowly and stay close together."',
          'Stir both cups to mix the colors well before the next step.',
        ],
      },
      {
        time: '17–27 min',
        phase: 'Experiment 1: Hot on Top',
        instructions: [
          'Teach the straw trick: put a straw in the water, place your thumb over the top end, and lift — suction holds the water in the straw. Do NOT lift your thumb until you are over the cup.',
          'Step 1: Lift red hot water into the straw.',
          'Step 2: With the same straw, lower it deeper into the cold blue water and lift again.',
          'Result: red hot water sits on top, blue cold water sits on the bottom — they do NOT mix. (They will slowly blend as their temperatures even out.)',
          'Discard the water in the empty cup.',
        ],
      },
      {
        time: '27–35 min',
        phase: 'Experiment 2: Cold on Top',
        instructions: [
          'Do the opposite. Step 1: Lift cold blue water into the straw.',
          'Step 2: With the same straw, lower it deeper into the hot red water and lift again.',
          'Result: the colors MIX. The heavy cold water sinks while the light hot water rises, so they swap places.',
          'Let students try both versions themselves with their own straws.',
        ],
      },
      {
        time: '35–40 min',
        phase: 'Real World & Igloos',
        instructions: [
          'Examples of hot rises and cold sinks: water heater tank, multi-level homes (top floor warmer), hot air balloon.',
          'Igloos: the dome traps the warm air. A small hole at the top lets smoke and harmful gases escape. A small low entrance lets fresh air in without letting the warm air out.',
          'Ask: "Last week we learned why igloos stay warm — insulation. What did we learn today about how warm air moves inside?"',
        ],
      },
    ],
    discussionQuestions: [
      {
        question: 'Why does food coloring spread faster in hot water than in cold water?',
        answer: 'The molecules in hot water move faster and are more spread out, so they mix with the color more quickly. Cold-water molecules move slowly and stay packed closer together.',
      },
      {
        question: 'Why did the red and blue stay separate when hot was on top of cold?',
        answer: 'Hot water is lighter than cold water, so it was already in the right place on top. Nothing needed to move, so the layers stayed separate.',
      },
      {
        question: 'Why did the colors mix when cold water was on top of hot?',
        answer: 'The heavy cold water sinks while the lighter hot water rises, so they trade places and swirl together.',
      },
      {
        question: 'How does an igloo use the idea that hot rises and cold sinks?',
        answer: 'The dome traps warm air at the top. A small hole at the top lets smoke and harmful gases escape, and a small low entrance lets fresh air in without letting the warm air out.',
      },
    ],
    scienceBehindIt:
      'Temperature measures the average kinetic energy of molecules. In hot water, molecules move faster and, on average, are farther apart, so hot water is less dense than cold water. Food coloring diffuses faster in hot water because faster-moving molecules collide and mix more rapidly. Density differences drive convection: less dense warm fluid is pushed upward by buoyancy while denser cold fluid sinks. In the straw test, hot-over-cold is a stable arrangement (low density on top of high density), so the layers stay stratified until heat conduction slowly evens out their temperatures. Cold-over-hot is unstable, so the fluids overturn and mix. The same principle drives hot water tanks, building air currents, hot air balloons, and igloo ventilation: warm air collects near the dome ceiling, a top vent releases smoke and gases, and a low, small entrance admits fresh air with minimal loss of warm air.',
    safetyNotes:
      'Use warm water, not boiling, so students can handle the cups safely. Glass cups can break — keep them away from table edges and handle with care. Food coloring can stain clothing and surfaces. Remind students not to drink from the straws or cups.',
    referenceVideo: '',
  },

  // ── Week 15 — Instant Ice (Supercooled Water) ──────────────────────────────
  {
    id: 'w15-instant-ice',
    date: '2026-12-17',
    weekNumber: 15,
    emoji: '🧊',
    title: 'Instant Ice',
    conceptShort: 'Supercooling · Freezing Point · Ice Crystals · Crystallization',
    wowFactor: 'A bottle of water can be colder than ice and still be liquid — until one tap or one ice cube turns it to ice right before your eyes!',
    kidExplanation:
      'Water normally freezes at 32°F (0°C). But if water is very clean, very still, and has nothing to grab onto, it can get colder than 32°F and STILL stay liquid. That is called supercooling. The water is ready to freeze — it is just waiting for a starting point. Imagine water molecules as tiny building blocks floating around. When one tiny ice crystal forms, it gives the other blocks a pattern to follow. More and more blocks join in, and the whole bottle turns to ice in seconds! A tap on the bottle or a touch from an ice cube gives the water that starting point.',
    vocab: [
      { word: 'Freezing Point', definition: 'The temperature where water normally freezes: 32°F (0°C)', color: 'blue' },
      { word: 'Supercooling', definition: 'When water stays liquid even though it is colder than its freezing point', color: 'purple' },
      { word: 'Ice Crystals', definition: 'Tiny organized structures that form when water freezes', color: 'green' },
      { word: 'Crystallization', definition: 'The process of forming crystals', color: 'orange' },
      { word: 'Trigger', definition: 'Something that starts the freezing process, like a tap or an ice crystal', color: 'red' },
    ],
    realWorld: [
      '🌧️ Freezing rain — raindrops can be supercooled and turn to ice the moment they hit a cold surface',
      '✈️ Airplanes — supercooled water droplets in clouds can freeze onto wings, which is why planes have de-icing systems',
      '🍦 Slushies and slush drinks — drinks cooled below freezing that turn slushy when you open or shake them',
      '🏔️ Frost on windows — ice crystals spread across a surface from a starting point',
      '❄️ Snowflakes — ice crystals that grow by water molecules joining a crystal pattern',
    ],
    materials: [
      'Unopened plastic bottles of purified/distilled water (1 per demo, plus 1–2 spares)',
      'Freezer (around 0°F / -18°C)',
      'Ice cubes',
      'Bowl or glass (to set upside down) and a tray',
      'Clean glass for pouring',
      'Timer',
      'Prediction and observation sheets',
    ],
    setupNotes: [
      'Put unopened plastic bottles of water in the freezer about 1.5 to 2 hours before class — do NOT shake or bump them',
      'Use purified or distilled water if possible; very clean water supercools more reliably',
      'Pull a bottle out GENTLY and check it: if it is still liquid, you are ready. If it already froze solid, it cannot be reliably reused',
      'Prepare spares because timing varies by freezer — pull one first as a test',
      'Ice tower setup: set a bowl or glass upside down on a tray, put an ice cube on top, then pour the supercooled water slowly onto the ice cube',
    ],
    sessionPlan: [
      {
        time: '0–5 min',
        phase: 'The Mystery',
        instructions: [
          'Ask: "Imagine taking a bottle of water out of the freezer. It is colder than ice, but it is still liquid! What do you think will happen if we pour it over an ice cube?"',
          'Big Question: "Can water be colder than freezing temperature and still remain liquid?"',
          'Collect a few ideas on the board.',
        ],
      },
      {
        time: '5–10 min',
        phase: 'Predictions',
        instructions: [
          'Students complete the prediction sheet: Will water below 32°F always freeze? What will happen when we pour it over an ice cube? Freeze immediately or slowly? What do you think triggers the freezing?',
          'Take a class vote and have 2–3 students explain their reasoning.',
        ],
      },
      {
        time: '10–20 min',
        phase: 'The Experiment',
        instructions: [
          'Show the bottle: it is still liquid, colder than ice. Remind students: heat boils and evaporates water; cold freezes it into ice.',
          'Ice tower: place an ice cube on an upside-down bowl on a tray and pour the supercooled water slowly onto the ice cube. Watch the "ice mountain" grow.',
          'Tap or pour: give a sealed bottle a sharp tap to watch it freeze inside, or pour it into a clean glass with an ice cube.',
          'Have students watch closely and time how fast it freezes.',
        ],
      },
      {
        time: '20–30 min',
        phase: 'Explain: What is Supercooling?',
        instructions: [
          'Water normally freezes at 32°F (0°C), but clean, still water can stay liquid below that — this is supercooling.',
          'Use the building-block explanation: molecules float freely; when one ice crystal forms it gives the others a pattern to follow, and ice spreads quickly through the water.',
          'Ask: What triggered the freezing? (the tap or the ice cube)',
        ],
      },
      {
        time: '30–40 min',
        phase: 'Record and Reflect',
        instructions: [
          'Students record: what the water looked like before, what happened when it touched the ice, how quickly it froze, and what surprised them most.',
          'Review the vocabulary: freezing point, supercooling, ice crystals, crystallization, trigger.',
          'Emphasize: cold does not always mean frozen; water needs a starting point to freeze; freezing spreads.',
        ],
      },
    ],
    discussionQuestions: [
      {
        question: 'Can water be colder than 32°F (0°C) and still be liquid?',
        answer: 'Yes. If water is very clean, still, and has nothing to start ice crystals, it can stay liquid below its freezing point. This is called supercooling.',
      },
      {
        question: 'What made the supercooled water freeze so fast?',
        answer: 'A trigger — a tap, a disturbance, or an ice crystal from the ice cube — gave the water molecules a starting point. Once one ice crystal formed, nearby molecules joined it and the freezing spread through the water.',
      },
      {
        question: 'Why does the water not freeze right away in the freezer?',
        answer: 'For water to freeze, tiny ice crystals need to start forming. Very clean, still water has no easy starting point, so it can stay liquid below freezing until something triggers it.',
      },
      {
        question: 'What did you notice about how fast the ice formed?',
        answer: 'Once the first ice crystal formed, the freezing spread quickly through the water — it looked almost instant.',
      },
    ],
    scienceBehindIt:
      'Water normally freezes at 0°C (32°F), but freezing requires ice crystals to begin forming. Very clean, still water can lack a nucleation site, so it can remain liquid below 0°C. This is called supercooling. Water molecules are always moving; tiny particles, impurities, or an existing ice crystal can provide a surface where ice formation begins. Tiny air bubbles may influence freezing too, but they are not necessarily the main trigger. When supercooled water is disturbed, or an ice crystal is introduced, stable ice crystals form and act as a template for nearby molecules to join the ice structure. The ice formation spreads rapidly through the water, making it appear to freeze instantly. The water does not become colder as it freezes: freezing releases a small amount of heat, called latent heat, into the surroundings.',
    safetyNotes:
      'Use plastic bottles only (never glass) and do not leave them in the freezer longer than needed — frozen bottles can burst or crack. Handle bottles gently so they do not freeze before the demo. The water is very cold: pour slowly and keep hands away from ice mountains if they feel painfully cold. Wipe up spills so floors do not become slippery.',
    referenceVideo: 'https://www.youtube.com/watch?v=dGbhHX7WBu0',
  },

]

export const scienceLabGeneralTips: string[] = [
  'Always practice the demo at home the day before. What looks easy on video can go wrong in front of 13 kids.',
  'Never tell kids what will happen before the demo. The prediction phase is what makes the reveal powerful.',
  'Wrong predictions are gold — when kids are surprised, that is when learning sticks. Celebrate being wrong.',
  'Ask questions during the demo, not just after. "What do you think will happen next?" keeps everyone engaged.',
  'Let kids touch, feel and handle materials where safe — the magnetic pen especially benefits from kids feeling the repulsion force themselves.',
  'Draw & Write time is not optional — it forces kids to consolidate what they saw into their own words and images.',
  'G1–2 and G3–4 sitting together is intentional — older kids reinforce learning by explaining to younger ones.',
  'If a demo fails — do not panic. Ask kids: "What went wrong? How would we fix it?" That is real science.',
]

/**
 * Dashboard card: only show a lab during its week or up to 3 days before.
 * Returns null at all other times so the card doesn't appear permanently.
 */
export function getLabForDashboard(): ScienceLab | null {
  const now  = new Date()
  const today = now.toISOString().slice(0, 10)
  const pad  = (n: number) => String(n).padStart(2, '0')

  // Current week Mon–Fri
  const dow  = now.getDay()
  const mon  = new Date(now)
  mon.setDate(now.getDate() + (dow === 0 ? -6 : 1 - dow))
  const fri  = new Date(mon)
  fri.setDate(mon.getDate() + 4)
  const monStr = `${mon.getFullYear()}-${pad(mon.getMonth() + 1)}-${pad(mon.getDate())}`
  const friStr = `${fri.getFullYear()}-${pad(fri.getMonth() + 1)}-${pad(fri.getDate())}`

  // 3 days from now
  const soon = new Date(now)
  soon.setDate(now.getDate() + 3)
  const soonStr = `${soon.getFullYear()}-${pad(soon.getMonth() + 1)}-${pad(soon.getDate())}`

  return scienceLabs.find(l =>
    (l.date >= monStr && l.date <= friStr) ||   // this week
    (l.date > today && l.date <= soonStr)        // coming up within 3 days
  ) ?? null
}

/** Look up a lab by school week number (preferred over date-based lookup) */
export function getLabByWeek(weekNumber: number): ScienceLab | null {
  return scienceLabs.find(l => l.weekNumber === weekNumber) ?? null
}

/** Returns the lab for this week (Mon–Fri), or the most recent past lab */
export function getCurrentLab(): ScienceLab | null {
  const now  = new Date()
  const pad  = (n: number) => String(n).padStart(2, '0')
  const dow  = now.getDay()
  const mon  = new Date(now)
  mon.setDate(now.getDate() + (dow === 0 ? -6 : 1 - dow))
  const fri  = new Date(mon)
  fri.setDate(mon.getDate() + 4)
  const monStr = `${mon.getFullYear()}-${pad(mon.getMonth() + 1)}-${pad(mon.getDate())}`
  const friStr = `${fri.getFullYear()}-${pad(fri.getMonth() + 1)}-${pad(fri.getDate())}`

  // This week's lab first
  const thisWeek = scienceLabs.find(l => l.date >= monStr && l.date <= friStr)
  if (thisWeek) return thisWeek

  // Fall back to most recent past lab
  const today = now.toISOString().slice(0, 10)
  const past  = scienceLabs.filter(l => l.date <= today)
  if (past.length === 0) return scienceLabs[0] ?? null
  return past[past.length - 1]
}

/** Returns the next upcoming lab (date > today) */
export function getUpcomingLab(): ScienceLab | null {
  const today = new Date().toISOString().slice(0, 10)
  return scienceLabs.find(l => l.date > today) ?? null
}
