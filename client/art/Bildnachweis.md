# Bildnachweis

[Die Abenteurer](adventurers.webp) zeigt die 24 Körpervorlagen der Spielwelt. Die Vorschaubilder stammen aus der Porträtansicht von `wardrobe.js` mit Standardfarben, gerendert aus den eigenen GLB-Modellen in `avatars/`.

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

[Die 46 Miniaturen](wesen.webp) sind Renderings der eigenen 3D-Modelle. Die Erzeugung erfolgt lokal über `npm run portraits`.

## Grafikvergleich

Die 14 JPEGs in [vergleich](../vergleich/) zeigen eigene Renderings aus Eichenwacht 0.12.0 und 0.14.0, jeweils mit 1280 × 800 Pixeln. Die fünf Außenansichten stammen aus einer lokalen Testwelt in Chromium bei Sonnenschein, gleicher Kameraposition und ausgeblendeter Bedienoberfläche. Für die zwei weiteren Ansichten wurden die originalen Figuren und Kreaturen beider Versionen im gleichen Licht nebeneinander aufgestellt. Die Muster für Holz, Mauerwerk und Wasser erzeugt [surfaces.js](../surfaces.js). Das Laub entsteht im Browser mit [woodland.js](../woodland.js).

## Web-App

Die drei PNG-Symbole mit dem Namen wappen sind Rasterfassungen des eigenen Baums aus [gate.js](../gate.js) auf dunkelgrünem Grund.

## Gepäck und Zaubersprüche

Die beiden Bildtafeln [gepaeck.webp](gepaeck.webp) und [zauber.webp](zauber.webp) für Version 0.25.0 wurden mit dem integrierten OpenAI-Bildgenerator erzeugt und für die Auslieferung als WebP gespeichert. [itemArt.js](../itemArt.js) ordnet die Felder zu. Schriftrollen kombinieren zwei Felder, Ausrüstungsstücke derselben Art unterscheiden sich durch Randfarbe und Gütezahl.

### Gepäck

```text
Use case: stylized-concept. A production game icon sprite atlas, a perfect SQUARE. Full bleed regular grid of independent equal sized square artworks edge to edge, absolutely NO outer margins, NO borders, NO gaps, NO text, NO letters, NO numbers, NO frames. Each tile is one gorgeous hand-painted inventory icon for a serious AAA medieval fantasy role playing game. Each object is large, occupies 72 percent of its cell and is perfectly CENTERED with breathing room for cropping. Strong simple readable shapes, dramatic bright highlights, thick painterly texture, crisp details. Each has a separate dark softly painted vignette background in a varied complementary jewel tone, moody and cinematic. Distinct directional glow, strong contrast to look great at 40 pixels. No objects crossing from one cell to another. Treat the positions as exact.
EXACTLY 6 columns by 6 rows, 36 tiles. Each row has SIX items in this precise left to right order.
ROW 1: a glowing faceted scarlet ruby gem | lump of golden amber resin | jagged white-blue moon crystal cluster | one pure turquoise dewdrop upon a leaf | a lit wooden torch with orange flame | a brass mechanical sphere with a glowing violet eye.
ROW 2: a double edged steel battle axe | timber and steel medieval crossbow | slender gnarled wizard wand with blue crystal tip | curved wooden longbow with taut string | three feathered arrows | slender silver rapier with an ornate golden swept basket hilt.
ROW 3: a spiked iron mace on a handle | round viking shield with umbo | two slender steel lockpicks | white rolled linen bandage | small jade stone carved with a spiral | rolled parchment scroll tied with crimson ribbon.
ROW 4: a sprig of silver serrated nettle leaves | large luminous yellow sun-leaf | hanging blue bell flowers | bright orange spiky thistle | tuft of dark emerald moss | violet water lotus.
ROW 5: frost-white lily flower | pink wild rose | twisted crimson ginseng roots | a cobalt blue round mana potion flask | tall emerald green potion | a sky-blue vial with feather.
ROW 6: iron-plated gray potion bottle | orange potion in a horn flask | pink healing potion with leaves | glowing purple potion with a star | chestnut horse head in a bridle | brown leather boot with little white wings.
Precisely 6 by 6. Every tile is separate.
```

### Meisterzauber

[Meisterzauber](meisterzauber.webp) ist ein mit dem integrierten OpenAI-Bildgenerator Imagegen erstellter Atlas. Die obere Reihe zeigt Lichtlanze, Funkenstoß, Eissplitter und Sturmschritt. Darunter folgen Aderstich, Blutmal, Bluternte und Blutschleier. Unterschiedliche Silhouetten ersetzen die früheren Farbvarianten.

### Zauber und Aktionen

```text
Use case: stylized-concept. A production game icon sprite atlas, a perfect SQUARE. Full bleed regular grid of independent equal sized square artworks edge to edge, absolutely NO outer margins, NO borders, NO gaps, NO text, NO letters, NO numbers, NO frames. Each tile is one gorgeous hand-painted inventory icon for a serious AAA medieval fantasy role playing game. Each object is large, occupies 72 percent of its cell and is perfectly CENTERED with breathing room for cropping. Strong simple readable shapes, dramatic bright highlights, thick painterly texture, crisp details. Each has a separate dark softly painted vignette background in a varied complementary jewel tone, moody and cinematic. Distinct directional glow, strong contrast to look great at 40 pixels. No objects crossing from one cell to another. Treat the positions as exact.
EXACTLY 5 columns by 5 rows. 25 distinct vivid magical fantasy spellbook and action tiles. Each cell has one brilliant magical subject surrounded by dynamic trails or tiny embers against deep shadow. Keep every motif boldly readable, bright and luminous.
ROW ONE left to right: a flying flaming fireball | a green glowing healer hand and golden spark | a sharp flying blue icicle lance | a silver crescent moon protecting a dark blue shield | a dazzling golden lightning bolt from the sky.
ROW TWO: luminous green fountain of healing waters | a violet circular portal with distant warm cottage | tall wall of fire | a blue frozen pond with radial ice cracks | greenish white tornado.
ROW THREE: steel pressure trap with fiery magic sparks | many small bright icicles raining from a storm cloud | shower of three blazing meteors descending diagonally | transparent spectral hooded head dissolving in blue smoke | ornate golden masquerade half mask with emerald jewel.
ROW FOUR: three green glowing silhouettes with healing halo | golden starlight barrier dome around three silhouettes | blazing orange ring of fire | one crimson blood drop with magenta tendrils | forked purple arcs of chain lightning between targets.
ROW FIVE: white snowflake in a swirling blizzard | one huge golden shooting star falling from midnight sky | bright blue targeting circle on stony ground | clenched leather armored fist | a blacksmith hammer striking a hot iron anvil.
Precisely 5 by 5. No gridlines, no frames.
```

## App-Wappen

Das Motiv der goldenen Eiche auf einem Schild entstand mit dem integrierten OpenAI-Bildgenerator Imagegen. Der Browser verwendet [32](eichenwacht-32.png) und [48](eichenwacht-48.png) Pixel, der Apple-Home-Bildschirm [180](eichenwacht-180.png) Pixel. Für die Web-App gibt es [192](eichenwacht-192.png) und [512](eichenwacht-512.png) Pixel sowie [eine Variante mit Sicherheitsrand](eichenwacht-maskable.png) für abgerundete und runde Symbole.

### Prompt für das Wappen

Use case: logo-brand. Design a gorgeous original SQUARE app icon for a serious atmospheric medieval fantasy RPG. One striking, bold, memorable heraldic oak tree forged from warm polished antique GOLD on a deep petrol-teal enamel, darkened forged iron heater shield with a single beveled silver steel outline and a fine gold edge. Powerful branching twisting single trunk, broad three-lobed crown of large sculptural solid gold oak leaves, three spreading strong roots, stark dark negative spaces between them. The silhouette of the whole golden tree is very legible and iconic at extremely small size, simple and easily recognized. Place one modest bright faceted cyan diamond jewel at the center of the roots near the base. Square, precisely centered, symmetrical composition, perfectly front-on. The single shield is large, occupies about 82% of image height, strong top shoulders and pointed bottom, with the entire meaningful tree within the middle 70% of the square. No lettering, numbers, glyphs, ribbons, title, weapons, crowns, scenery or additional motifs. Rich cinematic rim light and selective sparkle, realistic high-relief craftsmanship and detailed brushed metal material. Full bleed dark midnight deep-teal textured background to all four edges with subtle radial illumination behind the shield. No square frame, no rounded app corners, no mockup, no transparency, no tiny filigree. One premium finished icon.

## Lebensstrom

Das [Symbol für Lebensstrom](lebensstrom.svg) ist eine eigens für Eichenwacht erstellte SVG-Zeichnung.
