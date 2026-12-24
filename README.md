# Drive X • Alpine Series

![Drive X dashboard with the BMW M5 in the garage](Dashboard.jpg)

**[Play in the browser](https://drivexracing.vercel.app/)**, or choose **Code → Download ZIP**, unzip it and open **Drive X.html**.

A racing game for the browser: two sports cars, the Porsche 911 GT3 and the BMW M5, four roads with tunnels and bridges, twelve levels. Open **Drive X.html** with a double click in Chrome, Edge, Firefox or Safari. Everything is inside that one file, so it also works without internet.

## First start

1. The cover picture shows, with a turning wheel, while the garage loads.
2. A 15-second film plays: both cars, the roads, and driving seen from inside. **Skip** ends it. It shows on the first visit, and again if you come back after a week.
3. Type your name, or play as a guest.
4. Choose your number plate: your own text, your name, or DRIVE X.
5. See the controls once, then open the dashboard. **Skip** jumps over this and the plate.

Next time you go straight to the dashboard. Your name, plate, car, colors, controls, camera, best times, levels and perks are saved in the browser on that device. Each driver name has its own levels. Another browser, another device or a moved file starts fresh.

## Dashboard

| Page | What it is for |
| --- | --- |
| Garage | Choose a car, edit the plate, press **Drive** for your next level |
| Levels | The twelve levels, your stars and your perks |
| Race | Any road, any time: time trial, race against three rivals, or a duel. Set the difficulty and laps |
| Customize | Paint, details and cabin colors |
| Controls | Tilt or arrows, automatic gas or a pedal, tilt sensitivity; move, resize or fade the touch buttons |
| Help | Driving help, the controls, the intro film, credits |

## Levels

Finish a level to open the next one. Each gives up to three stars, and stars raise your rank from Rookie to Legend. Fit two perks at a time.

| Level | Road | Goal for one star | Unlocks |
| --- | --- | --- | --- |
| 1 First drive | Lake Run | Finish within 3:20 | |
| 2 Into the pines | Pine Ring | Top 3, Beginner | Nitro |
| 3 Smooth hands | Sunset Bay | 5 rail touches or fewer | Sport tyres |
| 4 Valley run | Lake Run | Top 3, Easy | Soft bumpers |
| 5 Over the summit | Summit Pass | Reach 165 km/h | |
| 6 Head to head | Pine Ring, 2 laps | Win the duel, Easy | Big brakes |
| 7 Golden hour | Sunset Bay, 2 laps | Finish within 3:05 | |
| 8 Four tunnels | Summit Pass | Top 3, Easy | Slipstream |
| 9 Lake Azzurro GP | Lake Run | Top 3, Medium | |
| 10 Pine Ring pursuit | Pine Ring, 3 laps | Top 3, Medium | Tuned engine |
| 11 Last light | Sunset Bay, 2 laps | Win the duel, Medium | |
| 12 King of the summit | Summit Pass | Top 3, Hard | Champion plate |

## Roads

- **Lake Run**, 3.2 km: forest, two tunnels, a bridge and the lake shore.
- **Pine Ring**, 1.6 km circuit: deep forest, a tunnel and a bridge.
- **Sunset Bay**, 2.2 km circuit: the harbour at dusk.
- **Summit Pass**, 5.2 km: four tunnels, three bridges, snow at the top.

## Controls

| Action | Keyboard | Phone |
| --- | --- | --- |
| Accelerate | W or ↑ | Automatic |
| Brake | S or ↓ | Brake |
| Reverse | Hold S or ↓ at a stop | Hold Brake |
| Steer | A / D or ← / → | Tilt the phone |
| Slide | Space | Off, can be switched on under Controls |
| Nitro (perk) | Hold Shift | Hold N₂O |
| Change view | C | Camera button |
| Look round (cockpit, orbit) | Drag with the mouse | Swipe |
| Pause | Esc | Ⅱ |
| Sound on or off | SFX button | Pause menu |

On a phone the car accelerates by itself and brakes a little before sharp bends. Arrow buttons and a gas pedal can be chosen under Controls. An iPhone asks for permission before the game may feel it tilt; if the answer is no, the arrows appear.

No hints appear while you drive. The map shows the road in green, you in cyan and rivals in orange. Small text shows the next bend and how far away it is; it turns orange when you are too fast for it.

The view "Cockpit 360°", which a new driver starts in, shows the real interior of the car: working dials, a road map on the center screen, mirrors and a turning steering wheel. Drag or swipe to look round the full circle, also over your shoulder through the rear window. About a second after you let go, your eyes go back to the road. While the car stands, they stay where you look. The same works in the garage, under Customize, Cabin. The M5 has black seats with the M5 badge and black and grey trim. Seat and stitching colors can be changed under Customize.

## On a phone

The picture turns sideways by itself, even if the phone is held upright, and fills the whole screen from the first tap. **Drive** and **Resume** bring full screen back after leaving it. Safari on the iPhone keeps its bars on every web page: there, tap Share, then Add to Home Screen, and open the game from its icon.

Phones load smaller pictures and a smaller film, and fetch the roads while the garage is already open.

If a device is slow, the game lowers the sharpness a little while driving and raises it again when it can. If the graphics card is taken away for a moment, the race pauses. Tap **Resume** when the picture is back. If there is no sound, check the sound button and the device volume.

## Credits and licenses

- [2022 Porsche 911 GT3 (992)](https://sketchfab.com/3d-models/2022-porsche-911-gt3-992-ba01afbaf32846e598db315be3507db3) by [Ddiaz Design](https://sketchfab.com/ddiaz-design), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [2018 BMW M5](https://sketchfab.com/3d-models/2018-bmw-m5-785e6ad50fae4df5a4abb6a39fcc6fcc) by [Ddiaz Design](https://sketchfab.com/ddiaz-design), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The BMW model and its adaptations are for noncommercial use. Share adaptations of that model under the same license.
- Both supplied GLBs are embedded in the game. Drive X adjusts their scale, orientation, materials, wheel animation and number plates at runtime. It also turns the steering wheel, replaces the dials, screens and mirrors with working ones, recolors the M5 interior in black and grey with a redrawn M5 badge, and adds light and shade worked out by `src/bake.mjs`. The model adaptations retain their respective licenses.
- [Rock Face 03](https://polyhaven.com/a/rock_face_03) from Poly Haven, CC0, for the textured cliff faces.
- [Asphalt 01](https://polyhaven.com/a/asphalt_01) from Poly Haven, [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The texture is blended with procedural road shading and reflections.
- [Three.js](https://github.com/mrdoob/three.js/tree/r160), including GLTFLoader and geometry utilities, by the Three.js authors, MIT license. The license is included in the HTML.
- [Barlow and Barlow Condensed](https://github.com/jpt/barlow) by The Barlow Project Authors, copyright 2017, SIL Open Font License 1.1. See [Barlow license](barlow-LICENSE.txt) and [Barlow Condensed license](barlow-condensed-LICENSE.txt).
- The mountain, sky and cloud panoramas, hills, forest and lakes are original to this build and generated by the scripts in `src/`. [Pine Tree 01](https://polyhaven.com/a/pine_tree_01) by Rico Cilliers and Rob Tuytel supplies bark and pine textures. [Tree Small 02](https://polyhaven.com/a/tree_small_02) by Rico Cilliers supplies leaf textures. [Forest Leaves 02](https://polyhaven.com/a/forest_leaves_02) supplies ground cover. These Poly Haven assets are [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- The player provided the BMW palette and the RS graphic reference. The opening film uses the supplied car models rendered in Drive X. The fictional courses are original to Drive X. Strada Passo Sera was a visual and gameplay reference.
- Vehicle data and configuration references include the [Porsche 911 GT3](https://newsroom.porsche.com/dam/jcr%3Afb50dab0-0b3d-4b2d-b4d7-70e42fc381cf/PAG_992_GT3_EN.pdf), [Porsche 911 GT3 RS](https://www.porsche.com/international/models/911/911-gt3-rs/911-gt3-rs/), [Porsche India configurator](https://configurator.porsche.com/en-IN/mode/model/992812) and [BMW M5](https://www.press.bmwgroup.com/global/article/attachment/T0273540EN/399364). Drive X is independent and has no manufacturer affiliation.

### Engine recordings

The 911 GT3 and M5 engine sounds are cut from two recordings supplied by the owner of this build (`porsche.m4a` and `m5.m4a`), made into loops that follow the revs. Where those recordings came from is not known here, so check that you may share them before making the game public.

Road noise, wind, nitro and passing cars are synthesized.

This personal build contains a noncommercial car model. Keep these credits and the model license information with the game.

## Building from source

Node is enough, no packages needed:

```
node src/build.mjs "Drive X.html"  # the single file that opens with a double click
node src/build.mjs --site dist     # dist/, the same game as a website; Vercel runs this on every push
node src/check.mjs                 # syntax check
```

| File | Part |
| --- | --- |
| `src/game.html` | The game: page, cars, driving, sound, dashboard |
| `src/entry.html` | Wheel loader, film, title, driver set-up, saved data |
| `src/career.js`, `career.css` | Levels, stars, perks, dashboard pages |
| `src/cars.js` | The two cars: paint, glass, lamps, interiors, dials, garage reflections |
| `src/bake.mjs` | Works out light and shade for every point of the cars (about 80 seconds, only needed when a model changes) |
| `src/race.js`, `race.css` | Standings and results |
| `src/tilt.js` | Phones: tilt steering, automatic gas |
| `src/files.js`, `unpack.js`, `pack.mjs` | Fetching and unpacking pictures, sound and models, and the script that packs the cars |
| `src/roads.js`, `structures.js`, `scenery.js` | Courses, tunnels and bridges, landscape |
| `src/site/`, `src/icon.mjs`, `share.mjs` | Icons, manifest and the preview picture for shared links, and the scripts that draw them |
| `src/film.mjs`, `film-cut.mjs` | Record the scenes of the film in the game and join them |
| `src/lite/`, `lite.mjs` | Smaller pictures and film for phones, and the script that makes them |
| `src/engine.mjs`, `dsp.mjs` | Cuts recordings into engine loops |
| `src/blobs/` | Embedded models, textures, film and sound |

The tests drive the real game in Chromium through the Playwright copy that comes with gstack: `start.mjs` (first and return visit), `pages-test.mjs` (dashboard), `race-test.mjs` (all roads, all levels), `drive-shots.mjs` (directions and results), `phone.mjs` (upright phone from a website), `look-test.mjs` (looking round in the cockpit, with the mouse and with fingers), `tilt-test.mjs` (tilt, permission, arrows), `tilt-levels.mjs` (all levels by tilt), `fit-test.mjs` (every page on 21 screen sizes), `full-test.mjs` (full screen), `load-test.mjs` (loading time), `sharp-test.mjs`, `recover.mjs` and `listen.mjs`. `around.mjs` photographs both cabins in every direction.
