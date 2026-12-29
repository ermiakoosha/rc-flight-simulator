# RC flight simulator

A 3D flight simulator that runs in the browser. You fly five foam RC aircraft designed by Ermiya Bahrami.

**Fly it:** [ermiya-bahrami.pages.dev/simulator](https://ermiya-bahrami.pages.dev/simulator)

## What it does

- **Handling:** each aircraft has its own flight behaviour, including stalls and propeller torque.
- **Controls:** mouse, keyboard, gamepad, touch or an RC radio over USB.
- **Modes:** free flight, a gate race, a trick show and combat against computer pilots who fly on the same physics.
- **Trick spotting:** the simulator recognises manoeuvres such as rolls, loops and hovers as you fly them.
- **Rolling coach:** shows how much elevator and rudder a slow roll needs, and whether yours is early, late or right.

## Run it

Download the project and open `index.html` in a browser with WebGL.

## How it is organised

| File | Job |
|---|---|
| `js/sim.js` | Flight physics and trick spotting, with no drawing code |
| `js/planes.js` | The five aircraft |
| `js/world.js`, `js/land.js`, `js/look.js` | Scenery, shadows, cameras and image effects |
| `js/fight.js` | Computer pilots, guns and ground targets |
| `js/radio.js` | RC radio setup |
| `js/coach.js` | Rolling coach |
| `js/cockpit.js` | On-screen readouts, sound and input |

The physics can be tested without a browser. With Node.js installed:

```bash
node tests/tricks.js
node tests/coach.js
```

## Credits

- **Simulator:** Ermia Koosha
- **Aircraft designs, paint schemes and photos:** Ermiya Bahrami. Please don't reuse them without permission.
- **3D library:** [three.js](https://threejs.org/)
- **Gun sounds:** US Navy and US Army recordings, public domain, from Wikimedia Commons
