# Bildnachweis
Das Porträt und die 15 Symbole in [atlas.png](atlas.png) wurden mit dem integrierten OpenAI-Bildgenerator (Imagegen) erzeugt und im Spiel per CSS ausgeschnitten.

## Verwendeter Prompt

Use case: stylized-concept. A perfectly square 4x4 game sprite atlas, 16 equal full bleed square artworks tiled in a regular grid edge to edge, no gutters, absolutely NO borders, NO typography or letters or numbers. Beautifully hand-painted high fantasy RPG inventory icons, vivid dramatic saturated rim lighting, detailed painterly brush strokes, like exquisite oil paintings with bright warm highlights, dark deep cool backgrounds. Each square is an independent composition with a single iconic centered large silhouette, occupying 80 percent of its square, strong contrast readable even at tiny size. 
ROW ONE left to right: 1) close-up face portrait of a handsome tan young adult male ranger with swept chestnut brown hair, short stubble and a teal scarf and steel pauldrons, looking right, sunlit forest background. 2) diagonal gleaming silver longsword, gold cross guard, icy blue slash. 3) brilliant roaring orange fireball with fire trail. 4) radiant emerald green healing leaf with gold sparkles and green swirling light.
ROW TWO left to right: 1) broad woodcutting axe on wood background. 2) iron pickaxe striking blue gray rocks. 3) luminous silver fish leaping from blue water with hook. 4) wild red fox head facing left with golden light.
ROW THREE left to right: 1) ruby red glass health potion flask. 2) a pile of cut wooden logs. 3) a lump of silver iron ore. 4) bunch of purple wildflowers with green leaves.
ROW FOUR left to right: 1) golden wheat bread loaf. 2) old wooden treasure chest with gilded corners. 3) shining silver plate breastplate. 4) gold coins pile.
Strict grid. Consistent style. Each icon has its own dark background, independent of neighboring icons. No writing or UI frames.

## Anmeldebild

[lichtfurt.png](lichtfurt.png) entstand mit dem integrierten OpenAI-Bildgenerator Imagegen.

Use case: stylized-concept. A stunning cinematic widescreen 16:9 horizontal landscape illustration for an original fantasy RPG main menu. Full bleed painted artwork only, absolutely NO typography, NO UI, NO letters. A beautiful idyllic German medieval river town in a mountain valley at golden evening twilight in early autumn. View from a hillside footpath framed by a twisting great oak tree on far left, looking down over the town. Strong asymmetric composition: the left third is dark quiet low-contrast deep petrol blue foreground in shadow, shaded trunk and leaves, suitable for later overlay. All focus and details are on right two thirds. In the lower RIGHT foreground a single adult male fantasy ranger with short chestnut hair seen from behind, teal cape embroidered with gold oak leaves, sword at hip, taking in the view. Midground cozy timber framed houses with steep vermilion tiled roofs and warm light in windows, tall timber watchtower with teal banners, ancient arched stone bridge crossing luminous turquoise river with golden reflections, village square with a tiny luminous floating blue magical crystal above a stone well. Golden yellow leaves, green pine forest. Behind, distant majestic blue jagged mountains with ruins, rich layered mist, luminous peach colored clouds and dramatic warm rays of sunset. Fine detailed painterly atmospheric landscape art, premium tabletop fantasy illustration meets romantic oil painting, sophisticated warm/cool contrast, deep blacks. No text, logo, border or watermark.

## Bestiarium

[Die 31 Miniaturen](wesen.webp) sind Renderings der eigenen 3D-Modelle. Die Erzeugung erfolgt lokal über `npm run portraits`.

## Grafikvergleich

Die 14 JPEGs in [vergleich](../vergleich/) zeigen eigene Renderings aus Eichenwacht 0.12.0 und 0.14.0, jeweils mit 1280 × 800 Pixeln. Die fünf Außenansichten stammen aus einer lokalen Testwelt in Chromium bei Sonnenschein, gleicher Kameraposition und ausgeblendeter Bedienoberfläche. Für die zwei weiteren Ansichten wurden die originalen Figuren und Kreaturen beider Versionen im gleichen Licht nebeneinander aufgestellt. Die Muster für Holz, Mauerwerk und Wasser erzeugt [surfaces.js](../surfaces.js). Das Laub entsteht im Browser mit [woodland.js](../woodland.js).

## Web-App

Die drei PNG-Symbole mit dem Namen wappen sind Rasterfassungen des eigenen Baums aus [gate.js](../gate.js) auf dunkelgrünem Grund.
