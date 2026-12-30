# Deck outline

A deck outline is JSON that describes slides. Mexboard turns each slide into a 16:9 frame in its hand-drawn style, so an agent never writes Excalidraw elements.

```json
{
  "slides": [
    { "key": "intro", "title": "Q1 roadmap", "subtitle": "Team sync, January 6", "notes": "Welcome everyone." },
    { "key": "goals", "title": "Goals", "bullets": ["Ship sync to everyone", "Halve paste lag"], "build": "eachBullet" },
    { "key": "plan", "title": "The plan", "cards": [
      { "icon": "lucide:gauge", "title": "Speed", "text": "Builds under ten minutes" },
      { "icon": "thesvg:github", "title": "GitHub", "text": "Code and reviews" }
    ] },
    { "key": "flow", "title": "How sync works", "diagram": "flowchart LR\n  A[Phone] --> B[Server] --> C[Desktop]" },
    { "key": "part-2", "layout": "section", "title": "What's next" }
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

## Tips for good slides

- One idea per slide, and at most five bullets of about 12 words. Long bullets wrap, and Mexboard makes the text smaller to fit, down to a limit.
- Use an icon when it names something people recognize, and keep the words beside it. Give every bullet on a slide an icon or none, and use at most four icons on a slide.
- Leave the icon out when nothing in the first search fits. A wrong picture is worse than none.
- Use a logo only for the product itself, not as decoration.
- Use cards for two to four points that belong together, and bullets for a list.
- Use a diagram when the point is how things connect. Keep it to about 10 boxes, and use `flowchart LR` for wide slides.
- Write notes in full sentences. The bullets are for the audience, the notes are for the speaker.
- After applying, look at each slide with `render_drawing`, or `mxb drawing render`, and fix what's crowded.
