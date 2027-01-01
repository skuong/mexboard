# Deck outline

A deck outline is JSON that describes slides. Mexboard turns each slide into a 16:9 frame in the theme you pick, so an agent never writes Excalidraw elements.

```json
{
  "theme": "clean",
  "slides": [
    { "key": "intro", "title": "Q1 roadmap", "subtitle": "Team sync, January 6", "notes": "Welcome everyone." },
    { "key": "goals", "title": "Four goals decide this quarter", "bullets": ["Ship sync to everyone", "Halve paste lag", "Set up in three steps", "Answer every report in a day"], "build": "eachBullet", "notes": "Sync comes first, because paste lag depends on it." },
    { "key": "plan", "title": "We fix builds and reviews first", "cards": [
      { "icon": "lucide:gauge", "title": "Speed", "text": "Builds under ten minutes" },
      { "icon": "thesvg:github", "title": "GitHub", "text": "Code and reviews" }
    ], "notes": "Slow builds cost us the most time. Ten minutes is our goal." },
    { "key": "flow", "title": "Clips pass through the server, locked", "diagram": "flowchart LR\n  A[Phone] --> B[Server] --> C[Desktop]", "notes": "Only the phone and the desktop can open a clip." },
    { "key": "part-2", "layout": "section", "title": "What's next", "notes": "Three things come after sync." }
  ]
}
```

## Slide fields

| Field | What it does |
| --- | --- |
| `key` | Required. Your own short name for the slide. Applying again updates the slide with the same key. |
| `layout` | `title`, `section`, `bullets`, `cards`, `diagram`, `chart`, `number`, `compare`, `steps`, `picture` or `free`. Left out, it follows the content. |
| `title` | The slide's title. It also names the slide in the slide rail. |
| `subtitle` | A line under the title, on title and section slides. |
| `icon` | An icon beside the title, or above it on title and section slides. |
| `bullets` | One line each, under the title. A bullet is text, or `{ "icon": "lucide:zap", "text": "Faster sync" }` to show an icon in place of its dot. |
| `cards` | Short points side by side, each with a `title`, and an `icon` and `text` if you like. Up to four go in one row, more in two. |
| `diagram` | Mermaid source. Flowcharts, sequence and class diagrams become shapes the person can edit; other kinds become a picture. |
| `chart` | Numbers as bars, lines or parts of a whole. See below. |
| `number` | One very large number: `{ "value": "3 in 4", "label": "people rent", "detail": "City survey, 2026" }`. |
| `compare` | Two or three `sides`, each with a `title`, and a `value` and `points` if you like. `highlight` names the side you suggest. |
| `steps` | Two to six steps in order, each with a `title`, and a `text` if you like. |
| `picture` | A simple drawing with lines from its parts to their names. See below. |
| `shapes` | Shapes, text, arrows, pictures and icons that you place yourself. See "Draw it yourself" below. |
| `notes` | Speaker notes, shown to the presenter and on the phone remote. |
| `transition` | `cut`, `fade` (default), `fly`, `zoom` or `morph`. Morph moves shapes that appear on both slides. `update_slide` sets its duration and easing. |
| `build` | `eachBullet` shows the bullets, cards, bars, lines, sides, steps or labels one click at a time. Default `allAtOnce`. |
| `hidden` | `true` keeps the slide but skips it when presenting. |

`iconColor`, beside `slides`, colors the Lucide icons of the whole deck. Left out, it follows the theme. It can be `blue`, `black`, `gray`, `red`, `pink`, `violet`, `cyan`, `teal`, `green` or `orange`. Logos and library items keep their own colors.

## Themes

`theme`, beside `slides`, sets the background, colors and fonts of the slides in the outline. Left out, the deck keeps the theme it has, and a new deck is a `sketch`.

| Theme | How it looks |
| --- | --- |
| `sketch` | Hand-drawn on the drawing's own background, with blue as the accent |
| `clean` | Off-white, with a thin line, the title beside the content and one orange accent |
| `night` | Dark blue with a warm yellow accent, for a dark room |
| `poster` | Cream with a yellow band, heavy capital titles and a red accent |

- Write titles as usual. Mexboard turns them into capitals where the theme wants them.
- A new drawing in `clean`, `night` or `poster` keeps its colors when the app is dark. In a drawing that exists, the person can turn that on.
- Anything the person drew keeps its own colors, in a frame or outside it.

## Charts

```json
{ "kind": "bars", "unit": "%", "values": [{ "label": "Cooling", "value": 42 }, { "label": "Light", "value": 18 }], "highlight": ["Cooling"] }
{ "kind": "lines", "unit": "$", "steps": ["2024", "2025", "2026"], "series": [{ "label": "Rent", "values": [700, 760, 840] }, { "label": "Pay", "values": [700, 710, 730] }], "highlight": ["Rent"] }
{ "kind": "parts", "unit": "%", "values": [{ "label": "Home", "value": 61 }, { "label": "Work", "value": 39 }], "highlight": ["Home"] }
```

- `highlight` names the labels that prove the title. They get the accent color.
- Each series needs one value for each step. Bars and parts can't be below zero, but lines can.
- Mexboard sorts nothing, so put the values in the order that people should read them.

## Pictures

```json
{
  "drawing": "<svg viewBox='0 0 200 150'><polygon id='roof' points='20,70 100,15 180,70' fill='deep'/><rect x='35' y='70' width='130' height='70' fill='soft'/><rect id='door' x='85' y='95' width='30' height='45' fill='accent'/></svg>",
  "labels": [{ "part": "roof", "text": "Roof", "detail": "30 cm of wool" }, { "part": "door", "text": "Door", "detail": "Seals when it shuts" }]
}
```

- Draw with `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `path` and `g`. They become shapes the person can edit. Text, images and gradients aren't allowed.
- Color with the theme's own words, so that the picture fits any theme: `ink` for lines, `soft` for large areas, `accent` for what matters, `deep` for strong shapes, `paper` for what's light and `quiet` for the rest. Other colors work too, but stay the same in every theme.
- Give each part that a label names an `id`. A `g` with an `id` is one part too.
- Mexboard chooses the side of each name, draws the line from the part outward and keeps the lines apart. Don't draw names or lines yourself.
- A hole is a shape in the color behind it, drawn on top.
- On a slide with the layout `title` or `section`, the picture stands beside the title, without labels.

## Draw it yourself

When none of the fields above can show the idea, place the shapes yourself in `shapes`. Mexboard still measures and wraps the text, finds the edges for arrows, uses the theme's colors and checks the result.

```json
{ "key": "cache", "title": "The cache answers before the database does", "shapes": [
  { "kind": "rectangle", "id": "app", "x": 100, "y": 400, "width": 280, "height": 160, "fill": "accent", "cornerRadius": 24, "text": "App" },
  { "kind": "diamond", "id": "cache", "x": 560, "y": 360, "width": 360, "height": 240, "fill": "soft", "text": "In the cache?", "fontSize": 30 },
  { "kind": "ellipse", "id": "database", "x": 1160, "y": 400, "width": 320, "height": 160, "fill": "deep", "text": "Database", "click": 1 },
  { "kind": "arrow", "from": "app", "to": "cache" },
  { "kind": "arrow", "from": "cache", "to": "database", "click": 1 },
  { "kind": "text", "x": 980, "y": 420, "text": "No", "click": 1 }
], "notes": "Most requests stop at the cache." }
```

- **The slide** is 1600 wide and 900 high, and `x` and `y` count from its top left corner. Keep 100 free on the left and right, and 60 at the bottom. Mexboard draws the title at the top, so start at y 260 under a title of one line, or 340 under two.
- **Kinds:** `rectangle`, `ellipse` and `diamond` need `x`, `y`, `width` and `height`, and can hold `text`. `line` needs `points`, and a `fill` closes it into a shape. `arrow` needs `points`, or `from` and `to`. `text` needs `x`, `y` and `text`, and wraps at `width`. `picture` is an SVG in `drawing`, with the rules of "Pictures" above. `icon` needs `x`, `y`, `width` and a name in `icon`.
- **Arrows:** give two shapes an `id` and tie them with `from` and `to`. Mexboard starts and ends the arrow at their edges, and it follows when the person moves a shape. Add `points` to lead it around something.
- **Colors** are the theme's own words, so that the slide fits any theme: `ink`, `muted`, `accent`, `onAccent`, `soft`, `paper`, `deep`, `quiet` and `background`. A hex color stays the same in every theme, so use one only when the color means something. Words inside a filled shape get a readable color by themselves.
- **Text** is 36 high when you leave `fontSize` out. `font` can be `hand`, `sans`, `display` or `code`, and code keeps its own lines and spaces, with each line 1.25 times as high as its `fontSize`.
- **The title:** to put it somewhere else, add one shape of the kind `title`. Mexboard then draws no title of its own, and the whole slide is yours. For a background of your own, make the first shape a rectangle of 1600 by 900.
- **Order:** later shapes lie on top of earlier ones.
- **Clicks:** `click` is the number of the click that shows a shape. On one click, shapes come first, then lines and arrows are drawn, then text appears. Draw a line that names a part from the part outward, and put its text where the line ends.
- **Morph:** give a shape the same `id` on two slides and the second slide `"transition": "morph"`, and it moves, grows or changes color between them. Give the shapes that stay the same an `id` on both slides too, and they stay in place while the rest moves.
- **With other content:** `shapes` beside a chart, a diagram or bullets lie on top of it, such as a ring around one bar. Look at the slide first to find the place.

A slide with a wrong shape is refused with the reason, such as an arrow to an `id` that doesn't exist. Always look at a slide you drew yourself with `render_drawing`, and read it back with `get_drawing` and `includeElements`, which gives each slide's outline entry to change and apply again.

## Icons

An icon is a name with its source: `lucide:gauge`, `thesvg:github` or `library:Stick man`. Search first, with `find_icons` or `mxb icon find`, since a name that doesn't exist fails the whole outline.

- **Lucide** has line icons for ideas and things. They're redrawn as shapes the person can edit.
- **theSVG** has brand logos, in their own colors. Add a version after a slash, such as `thesvg:github/wordmark`.
- **The person's Excalidraw library** has whatever they added to the drawing tool. Add a public one with `add_library` or `mxb library add`.

## How applying works

- New slides go at the end of the deck, in outline order. Slides already in the drawing keep their place. Move one with `update_slide` and `position`.
- A slide whose entry hasn't changed is left exactly as it is, including any edits the person made to it.
- When an entry changes, Mexboard replaces everything it made for that slide. Anything else in the frame, such as a person's own drawing, stays.
- Slides that aren't in the outline are never changed or removed.

## The design check

Every time an outline is applied, Mexboard checks its slides against the [slide design guide](mexboard://docs/slide-design), which `mxb agent design` also prints. The answer lists what to fix in `designProblems`:

```json
{ "slideKey": "goals", "rule": "tooManyBullets", "advice": "This slide has 7 bullets. Keep the 5 that matter most, or split it into two slides." }
```

- Problems never stop the slides from being made. Fix the entries and apply the outline again.
- Slides with `hidden` set to `true` aren't checked.
- Rules about the whole deck, such as a missing title slide, are checked only when the outline has every slide of the deck. Those problems have no `slideKey`.
- The person's own slide rules come before this check.

## Tips for the outline

- Long bullets wrap, and Mexboard makes the text smaller to fit, down to a limit.
- Leave an icon out when nothing in the first search fits. A wrong picture is worse than none.
- Use a logo only for the product itself, not as decoration.
- After applying, look at each slide with `render_drawing`, or `mxb drawing render`, and fix what's crowded.
