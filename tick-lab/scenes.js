const Scenes = (() => {
  const red = '#ff6959',
    blue = '#61caff',
    yellow = '#ffcf45',
    mint = '#51dfac',
    purple = '#bd91ff',
    pink = '#ff88bd'
  const body = (x, y, w, h, r, color, vx = 0, vy = 0, inv = 1) => ({
    x,
    y,
    w,
    h,
    r,
    color,
    vx,
    vy,
    inv,
    ax: 0,
    ay: 0,
  })
  const box = (x, y, w, h, c, ...v) => body(x, y, w, h, 0, c, ...v)
  const ball = (x, y, r, c, ...v) => body(x, y, 0, 0, r, c, ...v)
  const wall = (x, y, w, h) => box(x, y, w, h, y === 423 ? yellow : purple, 0, 0, 0)
  const list = [
    [
      'Free fall',
      'A square meets the floor',
      'Basics',
      900,
      0.82,
      7,
      () => [box(400, 88, 88, 88, red)],
    ],
    [
      'Corner kick',
      'A ball clips a square',
      'Basics',
      0,
      0.96,
      9,
      () => [ball(90, 153, 35, blue, 365, 18), box(465, 228, 100, 100, red, 0, 0, 0.54)],
    ],
    [
      'Triple trouble',
      'Three bodies trade momentum',
      'Interactions',
      380,
      0.96,
      10,
      () => [
        ball(88, 110, 36, blue, 310, 30),
        box(392, 264, 74, 74, red, -35, -55),
        ball(701, 128, 43, yellow, -244, 20),
      ],
    ],
    [
      'Bounce house',
      'Gravity, ledges and ricochets',
      'Interactions',
      720,
      0.985,
      12,
      () => [
        wall(196, 248, 204, 18),
        wall(612, 162, 194, 18),
        ball(80, 81, 31, mint, 180),
        ball(350, 130, 34, pink, 170, -90),
        box(560, 75, 58, 58, blue, -115),
        ball(713, 292, 27, yellow, -240),
        box(439, 341, 65, 65, red, 95, -195),
      ],
    ],
    [
      'Thin wall',
      'Can a speedster tunnel through?',
      'Stress test',
      0,
      1,
      7,
      () => [wall(441, 218, 6, 298), ball(82, 222, 19, mint, 12500)],
    ],
    [
      'Pinball rush',
      'Many impacts in a single tick',
      'Stress test',
      0,
      1,
      8,
      () => [
        wall(280, 228, 14, 250),
        wall(520, 228, 14, 250),
        ball(390, 220, 23, yellow, 21500),
        ball(105, 90, 28, pink, 401, 620),
        box(680, 289, 52, 52, blue, -305, -690),
      ],
    ],
    [
      'Stack attack',
      'Can a tower settle cleanly?',
      'Stress test',
      1100,
      0.32,
      7,
      () => [
        box(400, 352, 66, 66, purple),
        box(400, 264, 66, 66, blue),
        box(400, 169, 66, 66, mint),
        box(400, 60, 66, 66, red),
      ],
    ],
  ]
  function make(i) {
    const [name, description, level, gravity, restitution, duration, build] = list[i]
    const bodies = [
      ...build(),
      wall(400, 423, 800, 50),
      wall(-25, 200, 50, 500),
      wall(825, 200, 50, 500),
      wall(400, -25, 800, 50),
    ]
    bodies.forEach((b, id) => (b.id = id))
    return { name, description, level, gravity, restitution, duration, bodies }
  }
  return { make, list }
})()
if (typeof module !== 'undefined') module.exports = Scenes
