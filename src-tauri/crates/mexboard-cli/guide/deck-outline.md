# Deck outline

A deck outline is JSON that describes slides. Mexboard turns each slide into a 16:9 frame in its hand-drawn style, so an agent never writes Excalidraw elements.

```json
{
  "slides": [
    { "key": "intro", "title": "Q1 roadmap", "subtitle": "Team sync, January 6", "notes": "Welcome everyone." },
    { "key": "goals", "title": "Goals", "bullets": ["Ship sync to everyone", "Halve paste lag"], "build": "eachBullet" },
    { "key": "flow", "title": "How sync works", "diagram": "flowchart LR\n  A[Phone] --> B[Server] --> C[Desktop]" },
    { "key": "part-2", "layout": "section", "title": "What's next" }
  ]
}
```

## Slide fields

| Field | What it does |
| --- | --- |
| `key` | Required. Your own short name for the slide. Applying again updates the slide with the same key. |
| `layout` | `title`, `section`, `bullets` or `diagram`. Left out, it follows the content. |
| `title` | The slide's title. It also names the slide in the slides panel. |
| `subtitle` | A line under the title, on title and section slides. |
| `bullets` | One line each, under the title. |
| `diagram` | Mermaid source. Flowcharts, sequence and class diagrams become shapes the person can edit; other kinds become a picture. |
| `notes` | Speaker notes, shown to the presenter and on the phone remote. |
| `transition` | `cut`, `fade` (default), `fly`, `zoom` or `morph`. Morph moves shapes that appear on both slides. |
| `build` | `eachBullet` shows the bullets one click at a time. Default `allAtOnce`. |
| `hidden` | `true` keeps the slide but skips it when presenting. |

## How applying works

- New slides go at the end of the deck, in outline order. Slides already in the drawing keep their place. Move one with `update_slide` and `position`.
- A slide whose entry hasn't changed is left exactly as it is, including any edits the person made to it.
- When an entry changes, Mexboard replaces the title, bullets and diagram it made for that slide. Anything else in the frame, such as a person's own drawing, stays.
- Slides that aren't in the outline are never changed or removed.

## Tips for good slides

- One idea per slide, and at most five bullets of about 12 words. Long bullets wrap, and Mexboard makes the text smaller to fit, down to a limit.
- Use a diagram when the point is how things connect. Keep it to about 10 boxes, and use `flowchart LR` for wide slides.
- Write notes in full sentences. The bullets are for the audience, the notes are for the speaker.
- After applying, look at each slide with `render_drawing`, or `mxb drawing render`, and fix what's crowded.
