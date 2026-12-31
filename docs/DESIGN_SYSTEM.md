# Design system

One source of truth: the custom properties and rules in `src/game.html`, `src/home.css`, `src/career.css`, `src/race.css` and `src/entry.html`.

## Colour

| Role | Value | Use |
| --- | --- | --- |
| Action, "you are here" | `--y` #daff39 | Next, start, chosen item, progress. Black text on it |
| Secondary information | `--ice` | Links, values, driver name |
| Ground | #08121f to #17283a | Panels and the shade behind text |
| Text | #ffffff, #d5e1ee | Titles, running text |
| Warning, losing | #ff8a78, #ff482d | Counter under its limit, brakes. Always with words, never colour alone |

## Type

- **Race** (Barlow Condensed, black italic): names, numbers, buttons that move you on.
- **Road** (Barlow, 600): everything that is read. At least 11 px while driving, 14 px in texts.
- Capitals with wide spacing only for short labels.

## Components

| Component | Rule |
| --- | --- |
| Next / Start | One per screen, slanted, lime, always at the same place |
| Way to play | Slanted picture card with its name only. Chosen: lime frame, picture in full colour, a step towards the car, and one lime line with road and race; its arrow says that a second press changes them |
| GET IN | The plate of START in steel, always beside it. Two ways to begin, one of them louder |
| Name of the car | On the first page a link to the garage, with a lime arrow |
| In the seat | GET OUT at the bottom left, START ENGINE at the bottom right, nothing in front of the instruments |
| Car arrows | Beside the car, in the garage only |
| Tabs | Two words beside BACK, a lime line under the open one: ROAD and RACE |
| Steel button (`.exit`, tools, settings) | Dark steel with a cut corner and a light upper edge; the cross or arrow in lime; the chosen one filled lime green with `aria-pressed` |
| Keyboard focus | A white frame at least 2 px wide, 4 to 6 px on cards and START. Never only a change of tint |
| Settings | The ways to other pages (controls, plate, driver, help) stand first, in one line, so that a low phone never hides them; the choices follow |
| Option row | Label left, choices right, the chosen one filled; stays pinned above the button when the list scrolls |
| Mode card | Icon, name, one line; two columns with a shorter line on low phones |
| Touch button | At least 64 px, clear dark glass with a light rim, lime while held; can be moved, resized and faded |
| Pedals | Metal, at the other thumb than the steering; gas tall at the edge, brake beside it |
| Steering wheel | 47 % of the picture's height; follows the angle of the finger, 80° each way, springs back; lime mark at the top |
| Steering slider | The middle is wherever the thumb lands, so nobody has to look down; past the end the middle comes along |
| Choice of steering | Four picture tiles (`.ways`), icon above, name below, chosen one lime; the same in the driver page and in Controls |
| Counter in a race | Big number, small line on a dark backing under it |
| Co-driver's call | One dark sign: arrow and distance, a word only for water, mud, stones, ice and jumps. Inside a bend its own arrow stays with NOW until the bend is over, so it never points against the road. A second small arrow if the next bend follows at once. Amber arrow: tight. Red with BRAKE: too fast. Hidden while nothing is near |
| Way back (`#road`) | Same place and size as the call, because only one of the two can be true. Lime arrow turning towards the road, distance in steps of five metres. At least 44 px high. Filled lime with BACK TO THE ROAD when the car is stuck or near the border |
| Note under the car (`#unfit`) | Amber line and sign, a few words, and the way out in the same line: Not made for Rally, Change car |
| Question about the car (`#swap`) | Says why in one sentence, then the cars that fit as cards, then the way to keep the car. Never only a refusal |
| Loading | Name of what is on its way, a turning ring, and "Waiting for the network" when the line is gone |

## Night

Moonlight is blue and weak, lamps are warm (they carry the contrast), the road is wet so that every lamp doubles. Numbers and signs keep their daytime brightness.

## Cockpit

Map in the colours of the road's land, own way in the accent colour of the cabin. The projection on the windscreen shows only speed, gear and the next bend; on phones it is 1.4 times as large.

## Picture on the road

The look of the daytime roads must stay: the colour curve changes nothing below 70 % brightness. Glow is for lamps, sun and reflections, never for walls. The player's own car always stays sharp; only the surroundings blur with speed. Nothing may hide it: leaves in between give way, and the camera comes closer before a wall.

## Movement

Short and with a reason. `prefers-reduced-motion` turns off camera shake, the wheel loader and slides.
