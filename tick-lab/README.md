# Tick Lab

Open [index.html](index.html) directly in a browser. Everything runs locally. The tour plays seven experiments in order. Pick a scene to loop it, or switch Auto-play back on to continue the tour.

## See a missed collision

Pick **Thin wall** at the default 30 Hz. Choose **Jump to first impact**, enable the predicted end positions, and drag the timeline. At 0.01× speed you can also follow the ball live. The replay looks back into a recorded tick. Play returns to the live simulation.

The ball starts at x = 82 with radius 19 and moves right at 12,500 pixels per second. The wall spans x = 438 to 444. In one 33.333 ms tick the ball would reach x = 498.67, completely clear of the wall. Testing just those two positions misses it.

Instead, the ball touches at x = 419 after (419 − 82) / 12,500 = **26.960 ms**. It reverses and travels left for the remaining 6.373 ms, finishing at x = 339.33. At 5 Hz there is enough time for several more collisions within that same tick.

## How the engine works

[engine.js](engine.js) is independent of the browser. Physics.step(world, seconds) mutates the world and returns the impacts and trajectory segments. Physics.sample(tick, seconds) reconstructs a frame on that trajectory for playback. [scenes.js](scenes.js) contains all seven setups. Coordinates increase rightwards and downwards. Bodies use centre positions, velocity, inverse mass (zero for scenery), and either a radius or full width and height.

1. Express each pair's relative centre position as a quadratic in time under constant acceleration. Reject pairs too far apart to meet in the remaining interval.
2. Expand one shape by the other. The moving point must now reach the boundary of a rectangle, circle, or rounded rectangle. Flat faces give linear or quadratic equations. Squared distance to a curved corner gives a polynomial of degree at most four. The solver isolates crossings between extrema and bisects them, checking the actual boundary and approach direction.
3. Advance everyone to the earliest contact. Solve normal impulses across touching bodies together, then recompute accelerations for supported bodies. Repeat for the remaining time. Rendering samples these paths independently of the physics tick rate.

## Limits and checks

- Circles and axis-aligned boxes only. No rotation, friction, deformation or arbitrary polygons. Rounded box artwork is decorative. Physics uses square corners.
- Impacts below 12 px/s of closing speed lose their bounce to let objects settle. Touching groups use an iterative solver. Sliding supports are rechecked at intervals of at most 1/480 s. Support changes, simultaneous impacts and small overlap repairs are approximate.
- Pair searches are quadratic in body count per event. Extreme speeds, dense piles, initial intersections and floating-point edge cases can defeat the solver. A 256-iteration guard stops a tick that cannot finish. This is a small experiment with no universal guarantee against tunnelling or sticking.
- Run `node --test engine.test.js` with a recent Node.js. The tests cover analytical impact times, grazing, momentum, simultaneous contacts, ricochets, and separation at recorded segment boundaries across all scenes and tick rates.
