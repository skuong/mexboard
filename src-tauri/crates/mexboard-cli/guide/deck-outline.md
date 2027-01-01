# Deck outline

A deck outline is JSON that describes slides. Mexboard turns each slide into a 16:9 frame in its hand-drawn style, so an agent never writes Excalidraw elements.

```json
{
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
| `layout` | `title`, `section`, `bullets`, `cards` or `diagram`. Left out, it follows the content. |
| `title` | The slide's title. It also names the slide in the slide rail. |
| `subtitle` | A line under the title, on title and section slides. |
| `icon` | An icon beside the title, or above it on title and section slides. |
| `bullets` | One line each, under the title. A bullet is text, or `{ "icon": "lucide:zap", "text": "Faster sync" }` to show an icon in place of its dot. |
| `cards` | Short points side by side, each with a `title`, and an `icon` and `text` if you like. Up to four go in one row, more in two. |
| `diagram` | Mermaid source. Flowcharts, sequence and class diagrams become shapes the person can edit; other kinds become a picture. |
| `notes` | Speaker notes, shown to the presenter and on the phone remote. |
| `transition` | `cut`, `fade` (default), `fly`, `zoom` or `morph`. Morph moves shapes that appear on both slides. `update_slide` sets its duration and easing. |
| `build` | `eachBullet` shows the bullets or cards one click at a time. Default `allAtOnce`. |
| `hidden` | `true` keeps the slide but skips it when presenting. |

`iconColor`, beside `slides`, colors the Lucide icons of the whole deck: `blue` (default), `black`, `gray`, `red`, `pink`, `violet`, `cyan`, `teal`, `green` or `orange`. Logos and library items keep their own colors.

## Icons

An icon is a name with its source: `lucide:gauge`, `thesvg:github` or `library:Stick man`. Search first, with `find_icons` or `mxb icon find`, since a name that doesn't exist fails the whole outline.

- **Lucide** has line icons for ideas and things. They're redrawn as shapes the person can edit.
- **theSVG** has brand logos, in their own colors. Add a version after a slash, such as `thesvg:github/wordmark`.
- **The person's Excalidraw library** has whatever they added to the drawing tool. Add a public one with `add_library` or `mxb library add`.

## How applying works

- New slides go at the end of the deck, in outline order. Slides already in the drawing keep their place. Move one with `update_slide` and `position`.
- A slide whose entry hasn't changed is left exactly as it is, including any edits the person made to it.
- When an entry changes, Mexboard replaces the title, bullets, cards, icons and diagram it made for that slide. Anything else in the frame, such as a person's own drawing, stays.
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
