// Units are world pixels and seconds. A body's x,y is its centre.
// Circles and axis-aligned rectangles share a rounded Minkowski boundary.
const Physics = (() => {
  const EPS = 1e-6,
    V = 1e-7,
    axes = ['x', 'y']
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
  const evalAt = (p, t) => p.reduceRight((s, c) => s * t + c, 0)
  // Split a polynomial at its extrema. Each interval has at most one crossing.
  function roots(p, end) {
    while (p.length > 1 && p.at(-1) === 0) p.pop()
    if (p.length < 2) return []
    if (p.length === 2) {
      const t = -p[0] / p[1]
      return t >= 0 && t <= end ? [t] : []
    }
    if (p.length === 3) {
      const [c, b, a] = p,
        d = b * b - 4 * a * c
      if (d < 0) return []
      const q = -0.5 * (b + (b < 0 ? -1 : 1) * Math.sqrt(d))
      return (q ? [q / a, c / q] : [-b / (2 * a)]).filter((t) => t >= 0 && t <= end)
    }
    const cuts = [
      0,
      ...roots(
        p.slice(1).map((c, i) => c * (i + 1)),
        end,
      ).sort((a, b) => a - b),
      end,
    ]
    const out = []
    for (let i = 1; i < cuts.length; i++) {
      let l = cuts[i - 1],
        h = cuts[i],
        f = evalAt(p, l),
        g = evalAt(p, h)
      if (f === 0) out.push(l)
      if (g === 0) out.push(h)
      if (f * g >= 0) continue
      for (let j = 0; j < 55; j++) {
        const m = (l + h) / 2
        if (evalAt(p, m) * f > 0) l = m
        else h = m
      }
      out.push((l + h) / 2)
    }
    return out
  }
  function pair(a, b) {
    return { a, b, x: (a.w + b.w) / 2, y: (a.h + b.h) / 2, r: a.r + b.r }
  }
  function gap(p, x = p.b.x - p.a.x, y = p.b.y - p.a.y) {
    const dx = Math.abs(x) - p.x,
      dy = Math.abs(y) - p.y
    const u = Math.max(dx, 0) * Math.sign(x),
      v = Math.max(dy, 0) * Math.sign(y),
      d = Math.hypot(u, v)
    if (d) return { d: d - p.r, x: u / d, y: v / d }
    return dx > dy
      ? { d: dx - p.r, x: Math.sign(x) || 1, y: 0 }
      : { d: dy - p.r, x: 0, y: Math.sign(y) || 1 }
  }
  function next(p, end) {
    const { a, b, r } = p
    const X = [b.x - a.x, b.vx - a.vx, (b.ax - a.ax) / 2],
      Y = [b.y - a.y, b.vy - a.vy, (b.ay - a.ay) / 2]
    if (
      [X, Y].some(
        ([s, v, h], i) =>
          Math.abs(s) > p[axes[i]] + r + Math.abs(v) * end + Math.abs(h) * end * end + EPS,
      )
    )
      return Infinity
    let best = Infinity
    function check(t) {
      if (t <= 1e-12 || t >= best) return
      const n = gap(p, evalAt(X, t), evalAt(Y, t))
      if (Math.abs(n.d) < EPS && n.x * (X[1] + 2 * t * X[2]) + n.y * (Y[1] + 2 * t * Y[2]) < -V)
        best = t
    }
    for (const s of [-1, 1]) {
      for (const t of roots([X[0] - s * (p.x + r), ...X.slice(1)], end)) check(t)
      for (const t of roots([Y[0] - s * (p.y + r), ...Y.slice(1)], end)) check(t)
    }
    if (r)
      for (const i of p.x ? [-1, 1] : [0])
        for (const j of p.y ? [-1, 1] : [0]) {
          const q = [-r * r, 0, 0, 0, 0]
          for (const z of [
            [X[0] - i * p.x, ...X.slice(1)],
            [Y[0] - j * p.y, ...Y.slice(1)],
          ])
            for (let k = 0; k < 3; k++) for (let l = 0; l < 3; l++) q[k + l] += z[k] * z[l]
          for (const t of roots(q, end)) check(t)
        }
    return best
  }
  const normal = (p, k) => axes.reduce((s, i) => s + p.n[i] * (p.b[k + i] - p.a[k + i]), 0)
  function push(p, k, j) {
    for (const i of axes) {
      p.a[k + i] -= p.a.inv * j * p.n[i]
      p.b[k + i] += p.b.inv * j * p.n[i]
    }
  }
  // Project accumulated impulses onto the non-negative half-line. Solving the
  // whole touching set also transmits forces through supported stacks.
  function solve(cs, k) {
    for (const p of cs) p.j = 0
    for (let pass = 0; pass < 320; pass++) {
      let error = 0
      for (const p of cs) {
        const dv = (k === 'v' ? p.target : 0) - normal(p, k),
          m = p.a.inv + p.b.inv
        const j = Math.max(-p.j, dv / m)
        push(p, k, j)
        p.j += j
        error = Math.max(error, Math.abs(j * m))
      }
      if (error < 1e-11) break
    }
  }
  function point(p) {
    const { a, b, n } = p
    const coord = (i, size) => {
      if (a.r) return a[i] + a.r * n[i]
      if (b.r) return b[i] - b.r * n[i]
      return (
        (Math.max(a[i] - a[size] / 2, b[i] - b[size] / 2) +
          Math.min(a[i] + a[size] / 2, b[i] + b[size] / 2)) /
        2
      )
    }
    return { x: coord('x', 'w'), y: coord('y', 'h') }
  }
  function pose(b, t) {
    return {
      ...b,
      x: b.x + b.vx * t + (b.ax * t * t) / 2,
      y: b.y + b.vy * t + (b.ay * t * t) / 2,
      vx: b.vx + b.ax * t,
      vy: b.vy + b.ay * t,
    }
  }
  function step(world, dt) {
    const { bodies, gravity, restitution } = world,
      pairs = [],
      hits = [],
      segments = []
    for (let i = 0; i < bodies.length; i++)
      for (const b of bodies.slice(i + 1)) if (bodies[i].inv + b.inv) pairs.push(pair(bodies[i], b))
    let time = 0
    for (let iteration = 0; ; iteration++) {
      if (iteration >= 256)
        throw Error('Too many contacts in one tick. Paused at the last safe position.')
      // Repair small contact drift and initially overlapping placements.
      for (let k = 0; k < 160; k++) {
        let moved = false
        for (const p of pairs) {
          p.n = gap(p)
          if (p.n.d < -1e-9) {
            push(p, '', -p.n.d / (p.a.inv + p.b.inv))
            moved = true
          }
        }
        if (!moved) break
      }
      const cs = pairs.filter((p) => (p.n = gap(p)).d <= EPS)
      for (const p of cs) {
        p.speed = -normal(p, 'v')
        p.target = p.speed > 12 ? p.speed * restitution : 0
      }
      solve(cs, 'v')
      for (const p of cs)
        if (p.speed > V && p.j > 0)
          hits.push({ time, ...point(p), speed: p.speed, a: p.a.id, b: p.b.id })
      for (const b of bodies) {
        b.ax = 0
        b.ay = b.inv ? gravity : 0
      }
      const resting = cs.filter((p) => Math.abs(normal(p, 'v')) < V)
      solve(resting, 'a')
      let h = dt - time
      segments.push({ time, bodies: bodies.map((b) => ({ ...b })) })
      if (h <= 1e-12) break
      // Re-evaluate sliding contacts frequently as the support normal changes.
      if (
        resting.some(
          (p) => p.j && Math.abs((p.b.vx - p.a.vx) * p.n.y - (p.b.vy - p.a.vy) * p.n.x) > V,
        )
      )
        h = Math.min(h, 1 / 480)
      for (const p of pairs) h = Math.min(h, next(p, h))
      for (const b of bodies) if (b.inv) Object.assign(b, pose(b, h))
      time += h
    }
    return { dt, hits, segments }
  }
  function sample(tick, t) {
    const s = tick.segments.findLast((s) => s.time <= t + 1e-12)
    return s.bodies.map((b) => pose(b, Math.max(0, t - s.time)))
  }
  return { step, sample, pose, gap: (a, b) => gap(pair(a, b)) }
})()
if (typeof module !== 'undefined') module.exports = Physics
