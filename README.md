# Drive X • Alpine Series

![Drive X dashboard showing the silver 911 GT3 RS with red wheels and the four main menu options](Dashboard.jpg)

Race three AI drivers or chase your best time across three alpine roads. Choose the Porsche 911 GT3 RS conversion or the BMW M5 and personalize the car before you drive.

## How to play

1. On GitHub, choose **Code → Download ZIP**, extract the folder and open **index.html** in a WebGL-enabled browser with hardware acceleration. The separate offline package calls the same file **Drive X.html**. The game includes the models, maps, launch movie, textures, fonts and engine recordings. No install or build step is needed.
2. Watch or skip the intro, read the controls, then enter a driver name or choose **Play as guest**. Select **Open dashboard**.
3. Use the arrows or the two markers under the car to switch models. Drag the car to inspect it or tap **360° View** to spin it. Select **Car details** for specifications.
4. Select **Race**, choose a challenge or set up your own drive. Press **Race** for a four-car start or choose **Time trial** and press **Drive** for a solo run. Hold **W**, **↑** or **Gas** to accelerate.
5. Pause with **Esc** or **Ⅱ** to resume, restart, change cars, edit controls or go **Back to dashboard**. Returning to the dashboard ends the current run.

## Dashboard

| Option | What you can do |
| --- | --- |
| Race | Choose a road, mode, difficulty and lap count. |
| Garage | Switch cars, inspect specifications, and type a custom number plate. Select **Use car** to return. |
| Customize | Change paint, wheels, brakes, graphics and cabin accents. Select **Done** to return. |
| Settings | Set your starting camera, sound, map and turn cues, edit the driver profile or configure steering and controls. |

Select your name on the dashboard to edit it. Vehicle choice, paint, plate, settings, personal bests and awards are saved locally when browser storage is available. A different browser or file path may have separate storage.

## Mobile and gyro steering

Use **landscape** orientation. Turning upright pauses the drive. Turn back and tap **Resume**.

1. On a supported phone, open **Settings → Gyro steering** or pause and tap **Gyro steering**. Hold your phone sideways in your usual driving position.
2. Tap **Enable gyro** and allow motion access if prompted. Hold still while the steering centers. Lower the left or right edge to turn. Check the moving indicator and adjust **Sensitivity**.
3. Tap **Center** to set a new neutral angle. Use the pedals for gas and brake. The steering arrows override tilt while pressed. **Turn off** switches back to touch steering.

Motion access is optional and enabled per session. Sensitivity is saved on this device. If the browser blocks sensors for a downloaded file, open the game from an HTTPS host in a supported mobile browser, or use the arrows. See [MDN’s device orientation permission guide](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static).

## Arrange the controls

Open **Settings → Driving controls** or pause and tap **Controls**. The game starts with a steering arrow on each side. You can also put both arrows on the left or the right. Drag any arrow or pedal to move it. Use ⇅ to move the settings panel out of your way.

Choose **All controls** or a specific button to adjust opacity and size. Steering response applies to the whole car. Lower values make steering more gradual. **Always** displays the controls on a mouse-only computer. **Save** remembers the layout in your browser. **Cancel** discards changes. To restore defaults, select **Reset** and **Save**.

## Garage

- Choose between the Porsche 911 GT3 RS conversion and the 2018 BMW M5. **Your plate** accepts up to 12 characters.
- In **Customize**, use **Paint** for body color, custom colors, finish, roof and lighting. Choose the silver or red RS-style livery on the Porsche. The BMW has nine extra swatches based on the supplied image. Color values are screen approximations.
- **Details** includes wheel finishes, rim borders, brake calipers, side graphics and stripes. **Cabin** previews upholstery and accents in the 3D dashboard and seat views. Scroll the panel to see lower settings on small screens. **Compare** previews stock settings. **Reset** restores them for the selected car.
- Drive X adapts the supplied 992 GT3 model with a raised and widened rear wing, fender louvers, hood vents, RS graphics, shorter gearing and revised handling. **Car details** shows manufacturer specifications for reference. In-game performance is approximate.
- **Cockpit** adapts the supplied images with live wheel, speed, gear, route and mirror displays. **3D cabin** uses separate interactive geometry with a working wheel. It is an interpretation shared across the cars.

## Levels and racing

Select **Race** and tap a route to configure its challenge. All three are open from the start. Completed challenges are marked for the current driver. You can change the setup independently for a custom drive.

| Level | Road | Objective |
| --- | --- | --- |
| 01 · Rush | Lake Run, 3.20 km | Complete a solo sprint within 2 min 10 s |
| 02 · Pursuit | Pine Ring, 1.60 km per lap | Finish first or second over two laps on Sport or Pro |
| 03 · Finale | Sunset Bay, 2.20 km per lap | Win a two-lap race on Pro |

In custom races, choose Club, Sport or Pro and one to five laps on the circuits. Lake Run is a one-way sprint. Rivals plan braking points, seek passing gaps and respond to nearby cars. The translucent map sits at the top center on desktop and to the left on phones. It shows the road ahead in green, your car in cyan and nearby opponents in orange. The next bend, turn distance and braking advice update as you drive. Suggested speeds are game estimates.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Accelerate | W or ↑ | Gas |
| Brake | S or ↓ | Brake |
| Reverse | Hold S or ↓ at a stop | Hold Brake, then Reverse |
| Return to forward driving | Hold W or ↑ | Drive |
| Steer | A / D or ← / → | Left / right arrows or tilt |
| Handbrake | Space | Slide |
| Change view | C | Camera button |
| Pause | Esc | Ⅱ |

Press **C** or tap the camera button to cycle between cockpit, chase, hood, bumper, orbit and 3D cabin. Drag in orbit or 3D cabin view to look around.

Hold the brake for about half a second after stopping to engage reverse. The reverse limit is 25 m behind the start. **SFX** toggles the engine, tire, wind and passing-car mix. Shader preparation may take a few seconds on first use or when switching cameras.

## Support Drive X

Thanks for playing! Help improve the next build by sharing a bug report or a suggestion with the person who gave you the game. Open **Settings → Support and credits** or **Support & Credits** from pause. Select **Create report** to generate a local text file, add the steps that led to the issue and share it yourself. The game never sends a report automatically.

If the scene is blank, check that WebGL and hardware acceleration are available. If the game stutters, close other graphics-heavy tabs and try the bumper camera. On phones, use landscape orientation. If sound is missing, press Drive and check the SFX button and device volume.

## Credits and licenses

- [2022 Porsche 911 GT3 (992)](https://sketchfab.com/3d-models/2022-porsche-911-gt3-992-ba01afbaf32846e598db315be3507db3) by [Ddiaz Design](https://sketchfab.com/ddiaz-design), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [2018 BMW M5](https://sketchfab.com/3d-models/2018-bmw-m5-785e6ad50fae4df5a4abb6a39fcc6fcc) by [Ddiaz Design](https://sketchfab.com/ddiaz-design), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The BMW model and its adaptations are for noncommercial use. Share adaptations of that model under the same license.
- Both supplied GLBs are embedded in the game. Drive X adjusts their scale, orientation, materials, wheel animation and number plates at runtime. The Porsche conversion also changes the wing, vents and graphics. The model adaptations retain their respective licenses.
- [Alps Field](https://polyhaven.com/a/alps_field) and [Rock Face 03](https://polyhaven.com/a/rock_face_03) from Poly Haven, CC0. The game uses a reduced-resolution panorama, runtime lighting effects and textured cliff faces.
- [Asphalt 01](https://polyhaven.com/a/asphalt_01) from Poly Haven, [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The texture is blended with procedural road shading and reflections.
- [Three.js](https://github.com/mrdoob/three.js/tree/r160), including GLTFLoader and geometry utilities, by the Three.js authors, MIT license. The license is included in the HTML.
- [Barlow and Barlow Condensed](https://github.com/jpt/barlow) by The Barlow Project Authors, copyright 2017, SIL Open Font License 1.1. See [Barlow license](barlow-LICENSE.txt) and [Barlow Condensed license](barlow-condensed-LICENSE.txt).
- The mountain backdrop and terrain combine the Alps Field panorama with a procedural ridge and original geometry. [Pine Tree 01](https://polyhaven.com/a/pine_tree_01) by Rico Cilliers and Rob Tuytel supplies bark and pine textures. [Tree Small 02](https://polyhaven.com/a/tree_small_02) by Rico Cilliers supplies leaf textures. [Forest Leaves 02](https://polyhaven.com/a/forest_leaves_02) supplies ground cover. These Poly Haven assets are [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- The player provided the cockpit images, BMW palette and RS graphic reference. The opening film uses the supplied car models rendered in Drive X. The fictional courses are original to Drive X. Strada Passo Sera was a visual and gameplay reference.
- Vehicle data and configuration references include the [Porsche 911 GT3](https://newsroom.porsche.com/dam/jcr%3Afb50dab0-0b3d-4b2d-b4d7-70e42fc381cf/PAG_992_GT3_EN.pdf), [Porsche 911 GT3 RS](https://www.porsche.com/international/models/911/911-gt3-rs/911-gt3-rs/), [Porsche India configurator](https://configurator.porsche.com/en-IN/mode/model/992812) and [BMW M5](https://www.press.bmwgroup.com/global/article/attachment/T0273540EN/399364). Drive X is independent and has no manufacturer affiliation.

### Engine recordings

All five Freesound recordings were excerpted, filtered, retuned, crossfaded and looped. The game layers the recordings with synthesized engine harmonics, road noise and passing-car audio. The Porsche recording is from a GT3 Cup and the BMW recording identifies a tuned BMW without specifying the model. These are approximations of the playable cars.

- Alex Fritz (FritzSounds), [Porsche 911 GT3 Cup Car Engine Ticking Over](https://freesound.org/people/FritzSounds/sounds/570258/) and [Porsche 911 GT3 Cup Car Leaving Pitstop](https://freesound.org/people/FritzSounds/sounds/570255/), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
- neilraouf, [Tuned BMW speeding up (24bit/48khz)](https://freesound.org/people/neilraouf/sounds/474997/), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
- craigsmith, [G13-15-V8 Engine Idle Out.wav](https://freesound.org/people/craigsmith/sounds/437997/), and overmedium, [v8 engine rev.wav](https://freesound.org/people/overmedium/sounds/651534/), [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

This personal build contains noncommercial model and sound assets. Keep these credits and the model license information with the game.

