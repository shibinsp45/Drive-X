# Technical decisions

| Decision | Why |
| --- | --- |
| Three.js r160, plain JavaScript, no framework, own build script | One offline file and a website come from the same source; nothing to install |
| Modules are pasted into `src/game.html` by `src/build.mjs` (`MODULES`) | Works by double click from a folder, where browsers refuse separate modules |
| Everything binary sits in `src/blobs` as base64, and becomes files with hashed names on the website | Browser caches never show an old version |
| One table `cars` in `src/game.html` holds size, power, gears, sound, lamps, plates and camera height of each car | A new car is one entry, one model and one light file |
| Cars 2 to 7 load when chosen | The start is as quick as with two cars |
| Rivals and traffic use the first two models and own simple shapes | They are there in every race, so they must not wait for a download |
| Light inside and on the cars is worked out beforehand (`src/bake.mjs`), one byte per point | Real shade in the cabin at no cost while driving |
| Night is a set of shader pieces (`src/night.js`) added to the same materials | Same roads and cars by day and night, no second copy |
| The scene is drawn into a half-float picture and finished in `src/lens.js` (shading, glow, shafts, blur, curve) | Lamps and sun may be brighter than white, so glow comes from real light. Without that ability the browser draws straight to the screen as before |
| Motion blur is worked out from depth and the last camera, with boxes round the cars | No second drawing of the scene, which phones could not afford |
| Interiors of the GT-R, G 63 and Rally 31 are built from measurements in `src/cabin.js` | Their models have none; code weighs almost nothing and is free of other people's rights |
| Off the road the car keeps its two numbers, the metre along the road and the distance beside it (`src/wild.js`); they are found anew at every step as the nearest place of the road | Map, camera, clock, rivals and results go on working without a second kind of driving, and there is always a way back |
| The wheels stand on exactly the triangles that are drawn, plus small waves that only the ground around the car shows | No wheel floats or sinks, and the far land costs nothing more |
| Trees, rocks and houses are circles and boxes in squares of ten metres | Thousands of them, and only a handful to look at per step |
| Leaves in front of the car are left out in the shader, grain by grain, along the line from the camera to the car (`src/night.js`, `Wild.clearOf`); walls pull the camera closer instead | The car must never disappear. Making trees transparent would need sorting and cost much more on phones |
| The open land of the village roads (`src/country.js`) is a second build of the same course, made only when the player chooses Anywhere | With On the road the original courses stay exactly as they were |
| Which car fits Rally follows from its value `snow` (0.8 and more) | A new car needs no second list |
| Plants are made of real blades and leaves in instanced groups, bent in the shader | Thousands move in the wind at the cost of a few drawing calls |
| From day to night: one light is first the sun, then the moon, and changes places while neither shines | A second light with shadows would double the cost |
| The driver's door is cut out of the model in the browser when somebody gets in (`src/door.js`), along an outline measured for each car, and put back afterwards | The models have no doors of their own to turn. Nothing has to be downloaded or changed in the files, and on the road the car is exactly what it was |
| Door, latch and starter are made of noise and tones when they are heard | No recordings whose rights would have to be cleared |
| Physics runs in steps of 8 ms at most, apart from the drawing | Same driving on slow and fast devices; tests can run without pictures |
| New cars were rebuilt from free models by a script (`src/models/make.mjs`) | Every change is on record, as the licences ask |
| The village jeep is drawn completely by a script (`src/models/jeep.mjs`), in metres, with a bevel on every sheet and its light worked out like that of the other cars | No free model of it with a clear licence was needed; every part can be changed by a number, and nobody else has rights in it |
