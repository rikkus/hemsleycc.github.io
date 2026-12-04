'use strict'
const $ = (id) => document.getElementById(id)
const paths = {
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01',
  sound: 'M11 4 5 9H2v6h3l6 5zM15 9q3 3 0 6m3-9q6 6 0 12',
  mute: 'M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5',
  play: 'M6 4v16l14-8z',
  pause: 'M7 5h3v14H7zM15 5h3v14h-3z',
  reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  step: 'M4 5v14l11-7zM19 5v14',
  trail: 'M15 6a6 6 0 1 1 0 12 6 6 0 1 1 0-12M2 8h4M1 12h5M3 16h3',
  rewind: 'M12 5 3 12l9 7zM21 5l-9 7 9 7z',
}
const icon = (k) =>
  '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="' +
  (['play', 'pause', 'step'].includes(k) ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  paths[k] +
  '"/></svg>'
document
  .querySelectorAll('[data-icon]')
  .forEach((b) => (b.innerHTML = icon(b.dataset.icon) + b.innerHTML))
const pad = (n) => String(n).padStart(2, '0'),
  press = (el, v) => el.setAttribute('aria-pressed', v)
function thumbnail(i) {
  const shape = (x, y, c, r = 10, s = false) =>
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    r / 10 +
    ')">' +
    (s ? '<rect x="-10" y="-10" width="20" height="20" rx="3"' : '<circle r="10"') +
    ' fill="' +
    c +
    '"/><path d="M-4-2v2m8-2v2m-7 3q3 4 6 0" fill="none"/></g>'
  const a = '#ff705d',
    b = '#65caff',
    m = '#5bdeaa',
    y = '#ffce49',
    p = '#bd91ff'
  const art = [
    shape(28, 22, a, 12, true) + '<path d="M10 39h36M23 2v4m9-5v5"/>',
    shape(15, 15, b) + shape(38, 29, a, 12, true) + '<path d="m28 13 3-5m1 9 5-2"/>',
    shape(11, 28, b, 9) + shape(28, 12, a, 9, true) + shape(45, 29, y, 9),
    shape(14, 15, m) + shape(40, 25, '#ff8abd', 11) + '<path d="M2 33h22m10 8h19M31 8l4-4"/>',
    shape(25, 23, m, 10) + '<path d="M43 4h4v38h-4zM2 18h8M0 23h11M4 28h6" fill="' + p + '"/>',
    '<path d="M6 4v37m44-37v37M9 32l17-10L9 11m38 21-8 5" fill="none"/>' + shape(32, 20, y),
    shape(28, 37, b, 7, true) +
      shape(28, 22, m, 7, true) +
      shape(28, 7, a, 7, true) +
      '<path d="M13 45h30"/>',
  ]
  return (
    '<svg aria-hidden="true" viewBox="-2 -2 60 50" stroke="#191a25" stroke-width="2.3" stroke-linecap="round">' +
    art[i] +
    '</svg>'
  )
}
Scenes.list.forEach(([name, desc], i) => {
  const b = document.createElement('button')
  b.className = 'scene'
  b.innerHTML =
    thumbnail(i) +
    '<span><strong>' +
    name +
    '</strong><small>' +
    desc +
    '</small></span><b>' +
    pad(i + 1) +
    '</b>'
  b.onclick = () => {
    tour = false
    start(i, true)
  }
  $('scenes').append(b)
})
const ctx = document.querySelector('canvas').getContext('2d')
ctx.scale(2, 2)
const ink = '#111326',
  tau = 2 * Math.PI
function rect(x, y, w, h, c, r = 0, stroke = 0) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fillStyle = c
  ctx.fill()
  if (stroke) {
    ctx.strokeStyle = ink
    ctx.lineWidth = stroke
    ctx.stroke()
  }
}
function line(x, y, u, v, c, w = 2) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(u, v)
  ctx.strokeStyle = c
  ctx.lineWidth = w
  ctx.stroke()
}
function dot(x, y, r, c) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  ctx.fillStyle = c
  ctx.fill()
}
function star(x, y, r, c) {
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      d = i % 2 ? r * 0.28 : r
    ctx.lineTo(x + d * Math.cos(a), y + d * Math.sin(a))
  }
  ctx.closePath()
  ctx.fillStyle = c
  ctx.fill()
}
function background() {
  rect(0, 0, 800, 440, '#1d2039')
  for (let x = 16; x < 800; x += 24) for (let y = 14; y < 398; y += 24) dot(x, y, 1.15, '#414661')
  for (const [x, y, r, c] of [
    [128, 97, 8, '#ffda65'],
    [660, 310, 8, '#ba9aff'],
    [578, 104, 5, '#7ad9fb'],
    [200, 294, 5, '#ff937f'],
    [735, 164, 4, '#ffda65'],
    [77, 240, 4, '#b7a3ff'],
  ])
    star(x, y, r, c)
  for (let y = 78; y < 398; y += 16)
    for (const x of [0, 800])
      line(x, y, x + (x ? -1 : 1) * ((398 - y) % 80 ? 7 : 16), y, '#727590', 1.5)
  rect(0, 398, 800, 42, '#ffca46')
  rect(0, 398, 800, 5, '#ffed99')
  for (let x = -30; x < 850; x += 32) line(x, 440, x + 25, 411, '#e6a12b', 13)
  line(0, 397, 800, 397, ink, 3)
}
function drawBody(b, mode = 'solid') {
  if (!b.inv && (b.x < 0 || b.x > 800 || b.y < 0 || b.y >= 398)) return
  const w = b.r * 2 || b.w,
    h = b.r * 2 || b.h,
    r = b.r || Math.min(10, w * 0.13, h * 0.22),
    x = -w / 2,
    y = -h / 2
  ctx.save()
  ctx.translate(b.x, b.y)
  if (mode === 'ghost') {
    ctx.setLineDash([7, 5])
    ctx.strokeStyle = 'white'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.stroke()
  } else if (mode === 'trail') {
    rect(x, y, w, h, b.color, r)
  } else {
    rect(x + 2, y + 4, w, h, ink, r, 3)
    rect(x, y, w, h, b.color, r, 3)
    ctx.save()
    ctx.clip()
    rect(x, h * 0.34, w, h, '#3c14332b')
    ctx.restore()
    if (!b.inv) {
      if (w > 15) line(x + 6, y + 4, -x - 6, y + 4, '#efdeff', 3)
    } else {
      ctx.scale(w / 80, h / 80)
      ctx.lineCap = 'round'
      if (!b.r) {
        line(-28, -30, -12, -30, '#ffffffa6', 4)
        dot(-5, -30, 2, '#ffffffa6')
      } else {
        ctx.beginPath()
        ctx.arc(0, 0, 30, 3.85, 4.4)
        ctx.strokeStyle = '#ffffffa6'
        ctx.lineWidth = 4
        ctx.stroke()
      }
      for (const s of [-1, 1]) {
        rect(s * 14 - 4, -10, 8, 15, ink, 4)
        dot(s * 14 - 1, -7, 1.3, 'white')
        rect(s * 23 - 5, 7, 10, 5, '#ff48788c', 3)
      }
      ctx.beginPath()
      ctx.moveTo(-9, 9)
      ctx.quadraticCurveTo(0, 23, 9, 9)
      ctx.strokeStyle = ink
      ctx.lineWidth = 3.6
      ctx.stroke()
    }
  }
  ctx.restore()
}
let index = 0,
  world,
  tick,
  num,
  elapsed,
  latest,
  firstTick,
  inspect,
  history,
  speed = 1,
  playing = true,
  tour = true,
  trails = true,
  audio,
  sound = false,
  lastTone = 0,
  failed = false
const dt = () => 1 / Number($('rate').value)
function tone(hit) {
  if (!sound || hit.speed < 20 || performance.now() - lastTone < 65 || !playing) return
  lastTone = performance.now()
  const o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime
  o.type = 'sine'
  o.frequency.value = 240 + hit.a * 55 + Math.min(300, hit.speed * 0.21)
  o.frequency.exponentialRampToValueAtTime(o.frequency.value * 1.65, t + 0.075)
  g.gain.setValueAtTime(0.07, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15)
  o.connect(g).connect(audio.destination)
  o.start()
  o.stop(t + 0.16)
}
function update() {
  $('play').innerHTML = icon(playing ? 'pause' : 'play') + (playing ? 'Pause' : 'Play')
  $('sound').innerHTML = icon(sound ? 'sound' : 'mute') + (sound ? 'Sound on' : 'Sound off')
  press($('sound'), sound)
  press($('tour'), tour)
  press($('trails'), trails)
  document.querySelectorAll('[data-speed]').forEach((b) => press(b, +b.dataset.speed === speed))
  $('status').textContent = inspect ? 'Replay' : playing ? 'Live' : 'Paused'
  $('status').classList.toggle('paused', !playing)
  $('first').disabled = !firstTick
  $('replay').disabled = !latest && !inspect
  $('replay').innerHTML =
    icon(inspect ? 'play' : 'rewind') + (inspect ? 'Back to live' : 'Inspect impact')
  $('time').disabled = !latest
  $('ghost').disabled = !latest
  $('end').textContent = (dt() * 1000).toFixed(2) + ' ms'
}
function timeline() {
  const t = inspect?.tick || latest
  $('marks').replaceChildren()
  if (t)
    for (const hit of t.hits) {
      const mark = document.createElement('i')
      mark.style.left = (100 * hit.time) / t.dt + '%'
      $('marks').append(mark)
    }
  const first = t?.hits[0]
  $('detail').textContent = t
    ? 'Tick ' +
      t.num +
      ' · ' +
      t.hits.length +
      ' impact' +
      (t.hits.length === 1 ? '' : 's') +
      '. First contact at ' +
      (first.time * 1000).toFixed(3) +
      ' ms, ' +
      ((100 * first.time) / t.dt).toFixed(1) +
      '% through the tick.'
    : 'Waiting for the first impact. Each orange mark will show a collision within one tick.'
  const time = inspect?.time ?? first?.time ?? 0
  $('time').value = (10000 * time) / dt()
  $('position').textContent = t ? (time * 1000).toFixed(2) + ' ms' : ''
  update()
}
function prepare() {
  try {
    tick = Physics.step(world, dt())
    tick.num = num
  } catch (e) {
    playing = false
    failed = true
    $('notice').textContent = e.message
    update()
  }
}
function start(i, defaults = false) {
  index = i
  world = Scenes.make(i)
  if (defaults) {
    $('gravity').value = world.gravity
    $('bounce').value = world.restitution * 100
  }
  world.gravity = +$('gravity').value
  world.restitution = +$('bounce').value / 100
  $('g').value = world.gravity + ' px/s²'
  $('e').value = $('bounce').value + '%'
  $('number').textContent = 'Experiment ' + pad(i + 1)
  $('level').textContent = world.level
  $('title').textContent = world.name
  Array.from($('scenes').children).forEach((b, j) => press(b, i === j))
  history = []
  latest = firstTick = inspect = null
  num = 1
  elapsed = 0
  playing = true
  failed = false
  $('notice').textContent = ''
  $('ghost').checked = false
  prepare()
  timeline()
}
function advance(amount, manual = false) {
  while (amount > 1e-12 && !failed) {
    const before = elapsed,
      h = Math.min(amount, tick.dt - elapsed)
    elapsed += h
    amount -= h
    const seen = tick.hits.filter((e) => e.time <= elapsed + 1e-12)
    if (seen.length && latest !== tick) {
      latest = tick
      firstTick ??= tick
      timeline()
    }
    for (const e of seen) if (e.time > before || before === 0) tone(e)
    if (elapsed >= tick.dt - 1e-12) {
      history.unshift(tick)
      history.length = Math.min(history.length, 24)
      num++
      elapsed = 0
      if (!manual && (num - 1) * dt() >= world.duration) {
        start(tour ? (index + 1) % Scenes.list.length : index, tour)
        continue
      }
      prepare()
    }
  }
}
function draw() {
  if (!tick) return
  const t = inspect?.tick || tick,
    now = inspect?.time ?? elapsed,
    frames = inspect ? [t] : [t, ...history]
  $('counter').textContent =
    'Tick ' + String(t.num).padStart(4, '0') + '  ·  ' + $('rate').value + ' Hz'
  background()
  const bodies = Physics.sample(t, now)
  if (trails) {
    for (let j = 7; j > 0; j--) {
      let age = now - j * ([4, 5].includes(index) ? 0.002 : 0.038),
        k = 0
      while (age < 0 && k + 1 < frames.length) {
        age += frames[++k].dt
      }
      if (age < 0) continue
      ctx.globalAlpha = 0.23 * (1 - j / 8)
      for (const b of Physics.sample(frames[k], age)) if (b.inv) drawBody(b, 'trail')
    }
    ctx.globalAlpha = 1
  }
  for (const b of bodies) {
    if (trails && b.inv && Math.abs(b.vy) > 110 && Math.abs(b.vx) < 50) {
      const s = Math.sign(b.vy),
        y = b.y - s * (b.r || b.h / 2)
      for (const [x, l] of [
        [-22, 23],
        [0, 37],
        [22, 15],
      ])
        line(b.x + x, y - s * 10, b.x + x, y - s * (10 + l), b.color, 3)
    }
    drawBody(b)
  }
  if (inspect && $('ghost').checked)
    for (const b of t.segments[0].bodies) if (b.inv) prediction(b, t.dt)
  let offset = now
  for (const f of frames) {
    for (const e of f.hits) {
      const age = offset - e.time
      if (age < -1e-10 || age > 0.2 || e.speed < 15) continue
      ctx.globalAlpha = Math.max(0, 1 - age / 0.2)
      for (let j = 0; j < 10; j++) {
        const a = (j * tau) / 10 + 0.22,
          d = 12 + age * (140 + (j % 3) * 100)
        star(
          e.x + Math.cos(a) * d,
          e.y + Math.sin(a) * d,
          4 + (j % 4),
          ['#ffda56', '#fff', '#ff826c'][j % 3],
        )
      }
      ctx.globalAlpha = 1
    }
    offset += f.dt
    if (offset > 0.2) break
  }
}
function live(run) {
  inspect = null
  playing = run && !failed
  $('ghost').checked = false
  timeline()
}
function prediction(b, dt) {
  const end = Physics.pose(b, dt)
  ctx.save()
  ctx.setLineDash([5, 6])
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(b.x, b.y)
  ctx.quadraticCurveTo(b.x + (b.vx * dt) / 2, b.y + (b.vy * dt) / 2, end.x, end.y)
  ctx.stroke()
  drawBody(end, 'ghost')
  if (end.x < 0 || end.x > 800 || end.y < 0 || end.y > 440) {
    const right = end.x > 800,
      left = end.x < 0
    const x = right ? 694 : left ? 106 : Math.max(106, Math.min(694, end.x))
    const y = Math.max(65, Math.min(378, end.y))
    const distance = Math.round(
      right ? end.x - 800 : left ? -end.x : end.y < 0 ? -end.y : end.y - 440,
    )
    rect(x - 98, y - 16, 196, 32, ink, 8)
    ctx.fillStyle = 'white'
    ctx.font = 'bold 15px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(
      (left ? '← ' : end.y < 0 ? '↑ ' : '') +
        distance +
        ' px off screen' +
        (right ? ' →' : !left && end.y > 440 ? ' ↓' : ''),
      x,
      y + 5,
    )
  }
  ctx.restore()
}
function scrub(time, t = inspect?.tick || latest) {
  if (!t) return
  playing = false
  inspect = { tick: t, time }
  timeline()
}
$('first').onclick = () => scrub(firstTick.hits[0].time, firstTick)
$('replay').onclick = () => (inspect ? live(true) : scrub(latest.hits[0].time))
$('time').oninput = () => scrub((dt() * $('time').value) / 10000)
$('ghost').onchange = () => {
  if (!inspect) scrub(latest.hits[0].time)
}
$('play').onclick = () => live(!playing)
$('reset').onclick = () => start(index)
$('step').onclick = () => {
  live(false)
  advance(tick.dt - elapsed, true)
}
$('defaults').onclick = () => {
  $('rate').value = 30
  start(index, true)
}
for (const id of ['gravity', 'bounce', 'rate']) $(id).oninput = () => start(index)
$('tour').onclick = () => {
  tour = !tour
  update()
}
$('trails').onclick = () => {
  trails = !trails
  update()
}
$('sound').onclick = () => {
  audio ??= new AudioContext()
  audio.resume()
  sound = !sound
  update()
}
document.querySelectorAll('[data-speed]').forEach(
  (b) =>
    (b.onclick = () => {
      speed = +b.dataset.speed
      update()
    }),
)
const dialog = document.querySelector('dialog')
let resume = false
$('help').onclick = () => {
  resume = playing
  playing = false
  update()
  dialog.showModal()
}
dialog.onclose = () => {
  playing = resume
  update()
}
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.metaKey || e.ctrlKey || e.target.matches('input,select')) return
  const id = { ArrowRight: 'step', KeyR: 'reset', Space: 'play' }[e.code]
  if (id && !(e.code === 'Space' && e.target.matches('button'))) {
    e.preventDefault()
    $(id).click()
  }
})
start(0, true)
let last = performance.now()
function frame(now) {
  if (playing) advance(Math.min(0.1, Math.max(0, (now - last) / 1000)) * speed)
  last = now
  draw()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
