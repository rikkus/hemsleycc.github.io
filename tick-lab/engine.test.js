const test = require('node:test')
const assert = require('node:assert/strict')
const E = require('./engine'),
  S = require('./scenes')
function near(a, b, eps = 1e-7) {
  assert.ok(Math.abs(a - b) < eps, a + ' differs from ' + b)
}
test('free fall hits at the analytical time and uses the remainder for the bounce', () => {
  const w = S.make(0),
    t = E.step(w, 1),
    hit = Math.sqrt((2 * (398 - 44 - 88)) / 900)
  near(t.hits[0].time, hit)
  near(E.sample(t, hit)[0].y, 354)
  near(w.bodies[0].y, 354 - 0.82 * 900 * hit * (1 - hit) + 450 * (1 - hit) ** 2)
})
test('a 6 px wall stops a ball even when both endpoints are clear', () => {
  const w = S.make(4),
    t = E.step(w, 1 / 30),
    [wall, ball] = t.segments[0].bodies
  assert.ok(E.gap(wall, ball).d > 0)
  assert.ok(E.gap(wall, E.pose(ball, t.dt)).d > 0)
  near(t.hits[0].time, 0.02696)
  near(w.bodies[1].vx, -12500)
  near(w.bodies[1].x, 419 - 12500 * (1 / 30 - 0.02696))
})
test('circle hits the actual rounded configuration-space corner', () => {
  const w = S.make(1),
    t = E.step(w, 0.81)
  near(t.hits[0].x, 415)
  near(t.hits[0].y, 178)
  assert.ok(w.bodies[0].vy < 0)
  near(w.bodies[0].vx + w.bodies[1].vx / 0.54, 365)
})
test('accelerated circle against a fixed corner uses the curved trajectory', () => {
  const w = S.make(1),
    [ball, box] = w.bodies
  w.gravity = 400
  box.inv = 0
  // At t=.5 the centre is 21 left and 28 above the corner, exactly radius 35.
  Object.assign(ball, { x: 294, y: 100, vx: 200, vy: 0 })
  const t = E.step(w, 0.55)
  near(t.hits[0].time, 0.5)
  near(t.hits[0].x, 415)
  near(t.hits[0].y, 178)
})
test('a circle grazing a flat top keeps moving', () => {
  const w = S.make(1)
  Object.assign(w.bodies[0], { y: 143, vy: 0 })
  assert.equal(E.step(w, 1.3).hits.length, 0)
})
test('simultaneous floor and side impacts reverse both velocity components', () => {
  const w = S.make(0)
  w.gravity = 0
  w.restitution = 1
  Object.assign(w.bodies[0], { x: 144, y: 254, vx: -200, vy: 200 })
  const t = E.step(w, 0.6)
  assert.equal(t.hits.length, 2)
  near(w.bodies[0].vx, 200)
  near(w.bodies[0].vy, -200)
})
test('two equal moving circles exchange velocities without losing energy', () => {
  const w = S.make(2)
  w.gravity = 0
  w.restitution = 1
  w.bodies.splice(1, 1)
  Object.assign(w.bodies[0], { y: 180, vx: 500, vy: 0 })
  Object.assign(w.bodies[1], { y: 180, vx: -500, vy: 0 })
  E.step(w, 0.6)
  near(w.bodies[0].vx, -500)
  near(w.bodies[1].vx, 500)
})
test('many ricochets in one tick agree with finer ticks', () => {
  const a = S.make(5),
    b = S.make(5)
  assert.ok(E.step(a, 0.2).hits.length > 20)
  for (let i = 0; i < 12; i++) E.step(b, 1 / 60)
  near(a.bodies[2].x, b.bodies[2].x)
  near(a.bodies[2].vx, b.bodies[2].vx)
})
for (const hz of [5, 10, 30, 60])
  test('all seven scenes at ' + hz + ' Hz stay separated and the stack settles', () => {
    for (let i = 0; i < S.list.length; i++) {
      const w = S.make(i)
      for (let j = 0; j < hz * w.duration; j++) {
        const t = E.step(w, 1 / hz)
        for (const { bodies } of t.segments)
          for (const a of bodies)
            if (a.inv) {
              assert.ok(Number.isFinite(a.x + a.y + a.vx + a.vy))
              for (const b of bodies) if (a !== b) assert.ok(E.gap(a, b).d >= -1e-6, w.name)
              if (i === 4) assert.ok(a.x <= 419.000001)
            }
      }
      if (i === 6)
        w.bodies.slice(0, 4).forEach((b, k) => {
          near(b.y, 365 - 66 * k)
          near(b.vy, 0)
        })
    }
  })
