// Hand-written SVG art for the winter Scratch games (original, storybook style).
//
// Rules: plain shapes and gradients only. No filters, no foreignObject, no CSS,
// so Scratch's SVG renderer draws them exactly as a browser does.
// Every gradient id is globally unique (prefixed per asset) because the cover
// images nest several of these SVGs inside one document.
//
// Palette: warm paper + ink, one strong accent per game.
//   ink   #2b2235   paper #f6ead2
//   Lantern Lookout accent: lantern amber #f4a62a
//   Parcel Post accent:     post-office red #c8453a
//   Moon Signal accent:     console cyan #5fe0d0

const INK = '#2b2235'
const FONT = 'Arial, Helvetica, sans-serif'

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n${body.trim()}\n</svg>\n`

// ── Lantern Lookout ──────────────────────────────────────────────────────────

function house(x, w, h, wall, roof, windows) {
  const top = 250 - h
  const peak = top - 34
  const win = windows
    .map(([wx, wy]) =>
      `<rect x="${x + wx}" y="${top + wy}" width="22" height="28" rx="3" fill="#463a5c" stroke="${INK}" stroke-width="2.5"/>` +
      `<path d="M${x + wx + 11} ${top + wy}v28M${x + wx} ${top + wy + 14}h22" stroke="${INK}" stroke-width="2"/>`)
    .join('\n')
  return `<path d="M${x - 6} ${top}L${x + w / 2} ${peak}L${x + w + 6} ${top}Z" fill="${roof}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${wall}" stroke="${INK}" stroke-width="3"/>
${win}`
}

export const townSquare = svg(480, 360, `
<defs>
<linearGradient id="ll-sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#3a3263"/>
<stop offset="0.55" stop-color="#7d5b8e"/>
<stop offset="1" stop-color="#f0a47c"/>
</linearGradient>
</defs>
<rect width="480" height="360" fill="url(#ll-sky)"/>
<circle cx="404" cy="52" r="16" fill="#f6ead2"/>
<circle cx="411" cy="47" r="14" fill="#3f3567"/>
<circle cx="60" cy="40" r="2" fill="#f6ead2"/>
<circle cx="150" cy="24" r="1.6" fill="#f6ead2"/>
<circle cx="262" cy="46" r="2" fill="#f6ead2"/>
<circle cx="336" cy="22" r="1.6" fill="#f6ead2"/>
<circle cx="452" cy="104" r="1.6" fill="#f6ead2"/>
${house(10, 86, 100, '#8c5a4a', '#5a3540', [[14, 24], [50, 24]])}
${house(104, 70, 130, '#5b6c8a', '#3d4560', [[24, 22], [24, 70]])}
${house(184, 112, 92, '#a07850', '#6b4a35', [[16, 22], [74, 22]])}
<rect x="226" y="208" width="28" height="42" rx="12" fill="#5a3a2c" stroke="${INK}" stroke-width="3"/>
${house(306, 74, 120, '#6b4f6e', '#45334a', [[26, 24], [26, 70]])}
${house(390, 82, 104, '#4f6b5e', '#33473f', [[12, 26], [48, 26]])}
<rect y="250" width="480" height="110" fill="#c9a77c"/>
<path d="M0 250H480" stroke="${INK}" stroke-width="3"/>
<g fill="#b48f62">
<ellipse cx="40" cy="276" rx="22" ry="7"/><ellipse cx="120" cy="300" rx="26" ry="8"/>
<ellipse cx="210" cy="280" rx="20" ry="6"/><ellipse cx="300" cy="306" rx="28" ry="8"/>
<ellipse cx="390" cy="282" rx="22" ry="7"/><ellipse cx="450" cy="318" rx="20" ry="7"/>
<ellipse cx="70" cy="336" rx="26" ry="8"/><ellipse cx="190" cy="340" rx="22" ry="7"/>
<ellipse cx="370" cy="342" rx="26" ry="8"/>
</g>
<ellipse cx="240" cy="318" rx="62" ry="16" fill="#8fa9b8" stroke="${INK}" stroke-width="3"/>
<ellipse cx="240" cy="314" rx="46" ry="9" fill="#b9d3df"/>
<rect x="234" y="282" width="12" height="30" fill="#8fa9b8" stroke="${INK}" stroke-width="3"/>
<ellipse cx="240" cy="282" rx="18" ry="6" fill="#8fa9b8" stroke="${INK}" stroke-width="3"/>
`)

function lantern(lit) {
  const halo = lit
    ? `<circle cx="48" cy="54" r="46" fill="#f6c453" fill-opacity="0.22"/>
<circle cx="48" cy="54" r="34" fill="#f6c453" fill-opacity="0.35"/>`
    : ''
  const glass = lit ? 'url(#ll-glow)' : '#5a5074'
  const flame = lit
    ? `<path d="M48 44c7 9 8 15 0 22c-8-7-7-13 0-22z" fill="#fffbe8"/>`
    : `<path d="M48 50c4 5 4 9 0 12c-4-3-4-7 0-12z" fill="#6f5f4a"/>`
  return svg(96, 108, `
<defs>
<radialGradient id="ll-glow" cx="0.5" cy="0.55" r="0.6">
<stop offset="0" stop-color="#fff3c4"/>
<stop offset="1" stop-color="#f4a62a"/>
</radialGradient>
</defs>
${halo}
<circle cx="48" cy="12" r="6" fill="none" stroke="${INK}" stroke-width="3"/>
<path d="M30 28L36 18H60L66 28Z" fill="#3b3046" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<rect x="30" y="28" width="36" height="50" rx="6" fill="${glass}" stroke="${INK}" stroke-width="3"/>
${flame}
<path d="M42 28V78M54 28V78" stroke="${INK}" stroke-width="2.5"/>
<rect x="26" y="78" width="44" height="10" rx="3" fill="#3b3046" stroke="${INK}" stroke-width="3"/>
`)
}
export const lanternDark = lantern(false)
export const lanternLit = lantern(true)

// ── Parcel Post ──────────────────────────────────────────────────────────────

function snowflake(cx, cy, r, color, width) {
  const arms = [0, 60, 120]
    .map(a => {
      const rad = (a * Math.PI) / 180
      const dx = +(Math.cos(rad) * r).toFixed(2)
      const dy = +(Math.sin(rad) * r).toFixed(2)
      return `M${cx - dx} ${cy - dy}L${cx + dx} ${cy + dy}`
    })
    .join('')
  return `<path d="${arms}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`
}

function starPath(cx, cy, outer, inner) {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (Math.PI / 5) * i - Math.PI / 2
    pts.push(`${+(cx + Math.cos(a) * r).toFixed(2)} ${+(cy + Math.sin(a) * r).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}

export const postOffice = svg(480, 360, `
<rect width="480" height="360" fill="#efe0c0"/>
<rect y="150" width="480" height="80" fill="#d9bf94"/>
<path d="M0 150H480" stroke="${INK}" stroke-width="3"/>
<rect x="26" y="28" width="104" height="84" rx="6" fill="#bcd6ea" stroke="${INK}" stroke-width="3"/>
<path d="M78 28V112M26 70H130" stroke="${INK}" stroke-width="3"/>
<circle cx="46" cy="50" r="3" fill="#ffffff"/><circle cx="100" cy="44" r="3" fill="#ffffff"/>
<circle cx="58" cy="92" r="3" fill="#ffffff"/><circle cx="114" cy="96" r="3" fill="#ffffff"/>
<rect x="164" y="20" width="152" height="40" rx="8" fill="#c8453a" stroke="${INK}" stroke-width="3"/>
<text x="240" y="48" text-anchor="middle" font-family="${FONT}" font-size="20" font-weight="bold" fill="#f6ead2">POST OFFICE</text>
<rect x="352" y="34" width="96" height="70" rx="6" fill="#f6ead2" stroke="${INK}" stroke-width="3"/>
<path d="M356 38L400 74L444 38" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<rect x="150" y="146" width="180" height="56" fill="#a86b3c" stroke="${INK}" stroke-width="3"/>
<rect x="140" y="138" width="200" height="12" rx="4" fill="#c8894f" stroke="${INK}" stroke-width="3"/>
<path d="M195 150V202M285 150V202" stroke="${INK}" stroke-width="2"/>
<rect y="230" width="480" height="130" fill="#c9a77c"/>
<path d="M0 230H480" stroke="${INK}" stroke-width="3"/>
<path d="M0 270H480M0 314H480" stroke="#b48f62" stroke-width="3"/>
<ellipse cx="90" cy="345" rx="70" ry="9" fill="#a88a62"/>
<path d="M28 262Q28 344 90 344Q152 344 152 262Z" fill="#5d8fc4" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="90" cy="262" rx="64" ry="16" fill="#3d6896" stroke="${INK}" stroke-width="3"/>
<ellipse cx="90" cy="264" rx="48" ry="9" fill="#2b2235"/>
${snowflake(90, 300, 20, '#ffffff', 5)}
<rect x="62" y="322" width="56" height="18" rx="9" fill="#f6ead2" stroke="${INK}" stroke-width="2"/>
<text x="90" y="336" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="bold" fill="${INK}">SNOW</text>
<ellipse cx="390" cy="345" rx="70" ry="9" fill="#a88a62"/>
<rect x="330" y="254" width="120" height="90" fill="#e0a630" stroke="${INK}" stroke-width="3"/>
<rect x="326" y="246" width="128" height="14" fill="#b9821c" stroke="${INK}" stroke-width="3"/>
<rect x="340" y="252" width="100" height="6" fill="${INK}"/>
<path d="${starPath(390, 294, 22, 9)}" fill="#ffffff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
<rect x="362" y="322" width="56" height="18" rx="2" fill="#f6ead2" stroke="${INK}" stroke-width="2"/>
<text x="390" y="336" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="bold" fill="${INK}">STAR</text>
`)

function parcel(kind) {
  const stamp = {
    snow: { bg: '#5d8fc4', icon: snowflake(38, 32, 9, '#ffffff', 3) },
    star: { bg: '#e0a630', icon: `<path d="${starPath(38, 33, 11, 4.5)}" fill="#ffffff" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>` },
    moon: { bg: '#7a5aa6', icon: `<circle cx="37" cy="33" r="10" fill="#f6ead2"/><circle cx="42" cy="29" r="9" fill="#7a5aa6"/>` },
  }[kind]
  return svg(76, 62, `
<rect x="4" y="8" width="68" height="50" rx="4" fill="#c99a62" stroke="${INK}" stroke-width="3"/>
<path d="M4 20H72" stroke="#a87a45" stroke-width="2"/>
<path d="M60 8V58" stroke="#c8453a" stroke-width="4"/>
<path d="M54 2L60 8L66 2" fill="none" stroke="#c8453a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="21" y="16" width="34" height="34" rx="2" fill="#f6ead2" stroke="${INK}" stroke-width="2" stroke-dasharray="3 2"/>
<rect x="24" y="19" width="28" height="28" fill="${stamp.bg}"/>
${stamp.icon}
`)
}
export const parcelSnowflake = parcel('snow')
export const parcelStar = parcel('star')
export const parcelMoon = parcel('moon')

export const moonBin = svg(110, 100, `
<ellipse cx="55" cy="93" rx="50" ry="6" fill="#a88a62"/>
<path d="M10 92V44A45 38 0 0 1 100 44V92Z" fill="#7a5aa6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<rect x="26" y="26" width="58" height="10" rx="5" fill="${INK}"/>
<circle cx="53" cy="56" r="14" fill="#f6ead2"/><circle cx="60" cy="51" r="12" fill="#7a5aa6"/>
<rect x="27" y="74" width="56" height="16" rx="8" fill="#f6ead2" stroke="${INK}" stroke-width="2"/>
<text x="55" y="87" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="bold" fill="${INK}">MOON</text>
`)

// ── Moon Signal ──────────────────────────────────────────────────────────────

export const moonStation = svg(480, 360, `
<defs>
<linearGradient id="ms-sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#121735"/>
<stop offset="1" stop-color="#2f3466"/>
</linearGradient>
</defs>
<rect width="480" height="360" fill="url(#ms-sky)"/>
<g fill="#f6ead2">
<circle cx="34" cy="30" r="1.8"/><circle cx="96" cy="70" r="1.4"/><circle cx="148" cy="22" r="2"/>
<circle cx="214" cy="58" r="1.4"/><circle cx="300" cy="18" r="1.8"/><circle cx="350" cy="84" r="1.4"/>
<circle cx="452" cy="40" r="2"/><circle cx="20" cy="130" r="1.4"/><circle cx="460" cy="150" r="1.4"/>
</g>
<circle cx="396" cy="72" r="30" fill="#4f8fd6" stroke="${INK}" stroke-width="3"/>
<path d="M376 60q12-8 20 2q6 10 18 4M372 82q14 4 22-4" fill="none" stroke="#7fc08a" stroke-width="6" stroke-linecap="round"/>
<path d="M0 238Q120 214 240 234Q360 252 480 228V360H0Z" fill="#b9b4c7" stroke="${INK}" stroke-width="3"/>
<g fill="#9e98b0" stroke="${INK}" stroke-width="2">
<ellipse cx="60" cy="300" rx="30" ry="9"/><ellipse cx="420" cy="290" rx="34" ry="10"/>
<ellipse cx="250" cy="336" rx="26" ry="7"/><ellipse cx="150" cy="262" rx="16" ry="5"/>
</g>
<path d="M-24 238A44 40 0 0 1 64 238Z" fill="#dcd6e6" stroke="${INK}" stroke-width="3"/>
<rect x="14" y="216" width="16" height="22" rx="3" fill="#5fe0d0" stroke="${INK}" stroke-width="2.5"/>
<path d="M318 244V186" stroke="${INK}" stroke-width="4"/>
<path d="M298 186A20 12 0 0 0 338 186Z" fill="#dcd6e6" stroke="${INK}" stroke-width="3"/>
<circle cx="318" cy="176" r="4" fill="#5fe0d0" stroke="${INK}" stroke-width="2"/>
`)

function beacon(shape, onColor, offColor, on) {
  // 110 x 136 costume; the lamp head is centred on (55, 50) so the glow ring
  // (up to 14 px larger) stays inside the canvas on every side.
  const fill = on ? onColor : offColor
  const heads = {
    circle: (g, extra) => `<circle cx="55" cy="50" r="${26 + g}" ${extra}/>`,
    triangle: (g, extra) => `<path d="M55 ${20 - g}L${85 + g} ${74 + g * 0.6}H${25 - g}Z" stroke-linejoin="round" ${extra}/>`,
    square: (g, extra) => `<rect x="${30 - g}" y="${25 - g}" width="${50 + g * 2}" height="${50 + g * 2}" rx="4" ${extra}/>`,
  }
  const head = heads[shape]
  const glow = on
    ? `${head(14, `fill="${onColor}" fill-opacity="0.22"`)}
${head(7, `fill="${onColor}" fill-opacity="0.35"`)}`
    : ''
  const shine = on ? `<circle cx="47" cy="44" r="6" fill="#ffffff" fill-opacity="0.7"/>` : ''
  return svg(110, 136, `
${glow}
<rect x="50" y="74" width="10" height="46" fill="#8c86a0" stroke="${INK}" stroke-width="3"/>
<path d="M32 132L40 118H70L78 132Z" fill="#6c6684" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
${head(0, `fill="${fill}" stroke="${INK}" stroke-width="3"`)}
${shine}
`)
}
export const redBeaconOff = beacon('circle', '#ff5a4e', '#7c3a3f', false)
export const redBeaconOn = beacon('circle', '#ff5a4e', '#7c3a3f', true)
export const greenBeaconOff = beacon('triangle', '#4fd67a', '#335e45', false)
export const greenBeaconOn = beacon('triangle', '#4fd67a', '#335e45', true)
export const blueBeaconOff = beacon('square', '#4aa8ff', '#34507a', false)
export const blueBeaconOn = beacon('square', '#4aa8ff', '#34507a', true)

export const consoleArt = svg(150, 84, `
<path d="M14 80L26 22H124L136 80Z" fill="#dcd6e6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<rect x="38" y="6" width="74" height="34" rx="6" fill="#1d2a3f" stroke="${INK}" stroke-width="3"/>
<path d="M44 24q8-12 16 0t16 0t16 0t14-2" fill="none" stroke="#5fe0d0" stroke-width="3" stroke-linecap="round"/>
<circle cx="46" cy="58" r="7" fill="#ff5a4e" stroke="${INK}" stroke-width="2"/>
<path d="M66 51L74 65H58Z" fill="#4fd67a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
<rect x="82" y="51" width="13" height="13" rx="2" fill="#4aa8ff" stroke="${INK}" stroke-width="2"/>
<circle cx="112" cy="58" r="9" fill="#5fe0d0" stroke="${INK}" stroke-width="2"/>
<path d="M109 53L117 58L109 63Z" fill="${INK}"/>
`)

// ── Rooftop Drop ─────────────────────────────────────────────────────────────
// Accent: post-office red #c8453a on a snowy night. The roofline is flat-topped
// at stage y = -75 (SVG y 255) so a parcel that misses lands on the roof.

function townhouse(x, w, wall, trim, windows) {
  const win = windows
    .map((wx) =>
      `<rect x="${x + wx}" y="276" width="20" height="26" rx="3" fill="#f7c95c" stroke="${INK}" stroke-width="2.5"/>` +
      `<path d="M${x + wx + 10} 276v26M${x + wx} 289h20" stroke="${INK}" stroke-width="2"/>`)
    .join('\n')
  return `<rect x="${x}" y="255" width="${w}" height="105" fill="${wall}" stroke="${INK}" stroke-width="3"/>
<rect x="${x - 4}" y="249" width="${w + 8}" height="10" rx="3" fill="${trim}" stroke="${INK}" stroke-width="3"/>
<path d="M${x - 2} 249q${w / 4} -9 ${w / 2} -2q${w / 4} 7 ${w / 2 + 4} -2v6h-${w + 4}z" fill="#ffffff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
${win}`
}

export const snowyRooftops = svg(480, 360, `
<defs>
<linearGradient id="rd-sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#1f2a52"/>
<stop offset="0.6" stop-color="#3b4f86"/>
<stop offset="1" stop-color="#7d8fc0"/>
</linearGradient>
</defs>
<rect width="480" height="360" fill="url(#rd-sky)"/>
<circle cx="404" cy="58" r="26" fill="#f6ead2"/>
<circle cx="414" cy="52" r="23" fill="#25305b"/>
<g fill="#f6ead2">
<circle cx="150" cy="30" r="2"/><circle cx="230" cy="70" r="1.6"/><circle cx="300" cy="24" r="2"/>
<circle cx="60" cy="60" r="1.6"/><circle cx="450" cy="28" r="2"/><circle cx="20" cy="120" r="1.6"/>
<circle cx="190" cy="118" r="1.4"/><circle cx="420" cy="130" r="1.4"/>
</g>
<g fill="#ffffff" opacity="0.85">
<circle cx="40" cy="190" r="2.5"/><circle cx="120" cy="160" r="2"/><circle cx="210" cy="200" r="2.5"/>
<circle cx="268" cy="150" r="2"/><circle cx="340" cy="196" r="2.5"/><circle cx="400" cy="168" r="2"/>
<circle cx="462" cy="210" r="2.5"/><circle cx="96" cy="226" r="2"/><circle cx="300" cy="232" r="2"/>
</g>
<path d="M0 236Q60 214 120 232T240 226T360 230T480 222V260H0Z" fill="#2c3a68"/>
${townhouse(-4, 92, '#8c5a4a', '#5a3540', [16, 56])}
${townhouse(96, 104, '#5b6c8a', '#3d4560', [18, 66])}
${townhouse(208, 84, '#a07850', '#6b4a35', [14, 50])}
${townhouse(300, 96, '#6b4f6e', '#45334a', [16, 60])}
${townhouse(404, 80, '#4f6b5e', '#33473f', [12, 48])}
`)

export const mailPlane = svg(110, 64, `
<path d="M14 30Q8 18 18 16L30 26Z" fill="#c8453a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M12 32Q20 22 56 22Q90 22 98 34Q90 46 56 46Q22 46 12 32Z" fill="#c8453a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M66 24Q80 25 88 33L66 33Z" fill="#bcd6ea" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M40 36L70 36L58 56L44 56Z" fill="#a8362d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<rect x="24" y="28" width="30" height="9" rx="3" fill="#f6ead2" stroke="${INK}" stroke-width="2"/>
<text x="39" y="35.5" text-anchor="middle" font-family="${FONT}" font-size="7.5" font-weight="bold" fill="${INK}">POST</text>
<rect x="98" y="24" width="5" height="20" rx="2" fill="#f6ead2" stroke="${INK}" stroke-width="2"/>
<circle cx="100" cy="34" r="3" fill="${INK}"/>
`)

export const parcelBox = svg(40, 36, `
<rect x="3" y="5" width="34" height="28" rx="3" fill="#d9a066" stroke="${INK}" stroke-width="3"/>
<path d="M20 5V33M3 19H37" stroke="#c8453a" stroke-width="4"/>
<path d="M20 5Q12 -2 10 4Q14 8 20 5Q28 -2 30 4Q26 8 20 5Z" fill="#c8453a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
`)

export const chimneyArt = svg(64, 76, `
<rect x="8" y="14" width="48" height="62" fill="#a8452f" stroke="${INK}" stroke-width="3"/>
<path d="M8 30H56M8 46H56M8 62H56M24 14V30M40 30V46M24 46V62M40 62V76" stroke="#7a2e22" stroke-width="2.5"/>
<rect x="2" y="6" width="60" height="12" rx="3" fill="#8a3826" stroke="${INK}" stroke-width="3"/>
<path d="M2 9Q12 0 22 5Q32 -1 42 5Q52 0 62 9V12H2Z" fill="#ffffff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
<rect x="16" y="15" width="32" height="5" fill="${INK}" opacity="0.55"/>
`)

// Wind Sock (Storm Night, Mabel Mattos G3-4): a striped sock on a pole that
// shows which way the wind blows. Rotation centre is the foot of the pole.
const sockStripes = (dir) => {
  // dir: 1 = blowing right, -1 = blowing left
  const x0 = 40
  const seg = (i) => {
    const a = x0 + dir * (4 + i * 9)
    const b = x0 + dir * (4 + (i + 1) * 9)
    const h0 = 9 - i * 1.4
    const h1 = 9 - (i + 1) * 1.4
    return `<path d="M${a} ${14 - h0}L${b} ${14 - h1}L${b} ${14 + h1}L${a} ${14 + h0}Z" fill="${i % 2 ? '#ffffff' : '#e8452f'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
  }
  return [0, 1, 2, 3].map(seg).join('\n')
}
const windSock = (body) => svg(80, 90, `
<rect x="37" y="6" width="6" height="84" rx="2" fill="#c9cdd6" stroke="${INK}" stroke-width="2.5"/>
<circle cx="40" cy="6" r="4" fill="#ffd34d" stroke="${INK}" stroke-width="2"/>
${body}
`)
export const windSockRight = windSock(sockStripes(1))
export const windSockLeft = windSock(sockStripes(-1))
export const windSockCalm = windSock(`
<path d="M43 10L49 10L52 44L46 46Z" fill="#e8452f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
<path d="M44 22L50 21L51 32L45 33Z" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
`)
