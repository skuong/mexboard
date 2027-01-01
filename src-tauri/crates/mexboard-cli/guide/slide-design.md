# Slide design guide

These are Mexboard's rules for slides that people can follow in a room. Read them before you write a deck outline. `apply_deck_outline` checks the slides against the rules marked with a name such as `longTitle`, and lists what to fix in `designProblems`.

The person's own slide rules come first. `get_slide_guide` returns them with this guide, and `mxb settings get agents.slideRules` prints them. Where they differ from this guide or from the check, follow the person.

## 1. Plan the story before the slides

- Write down who the audience is and the one thing they should remember. Ask the person if you can't tell and it changes the deck.
- Write the titles first. Each title says the slide's point as a short claim: "Sync now takes one second", not "Sync" (`topicTitle`). Someone who reads only the titles should get the whole story.
- Give each slide one idea. Two ideas are two slides.
- Open with a title slide (`missingTitleSlide`), and end with the thing to remember or to do, not with "Thank you".
- Each title is different (`repeatedTitle`) and fits on two lines, or three beside a picture (`longTitle`). Every slide has one (`missingTitle`).

## 2. Say less on the slide, more in the notes

- At most five bullets (`tooManyBullets`), 12 words each (`longBullet`), and 40 words under the title (`crowdedSlide`).
- When a slide is too full, split it or move the detail to the notes. Don't shorten words into code.
- Write speaker notes for every slide (`missingNotes`): what to say in full sentences, then the sources.
- Use plain words, and the words the audience uses.

## 3. Show it when you can

Ask what the title claims, and show the proof of that:

| The title is about | Show |
| --- | --- |
| How much, or which is the largest | `chart` with `bars` |
| How something changed over time | `chart` with `lines` |
| How a whole is divided | `chart` with `parts` |
| One number that says it all | `number` |
| A choice between two or three things | `compare` |
| What happens first, next and last | `steps` |
| What a thing is made of | `picture` with labels |
| How things connect | `diagram` |
| Two to four points of equal weight | `cards` |
| A real list | `bullets` |
| Something none of these can show | `shapes`, placed by you |

- A slide shows one kind of content, so anything else in its entry stays hidden (`hiddenContent`).
- Two or three short bullets leave the slide mostly empty (`mostlyEmpty`). Show them as cards with icons, and don't add words to fill the space.
- Change the layout when the content changes. Three slides in a row with the same bullets or cards feel like one long slide (`repeatedLayout`).
- A chart proves the title, so name the bar, line or part that proves it in `highlight` (`chartWithoutHighlight`). Keep to seven bars, five parts or three lines (`crowdedChart`).
- Charts are honest: bars start at zero, the numbers are real, and the unit is on the slide.
- Compare the same things on every side, with as many points on each (`unevenSides`). At most six steps (`tooManySteps`), with a few words in each.
- Draw a picture with a few large, simple shapes that people recognize from the back of the room. If you can't draw the thing well, use a diagram or cards. Name only the parts that the title needs, six at most (`crowdedPicture`).
- Place `shapes` yourself only when the idea has a form of its own, such as a map, a cycle, a scale model or marked code. The other kinds are laid out for you and come out cleaner.
- When you do, line things up: the same left edge, equal gaps and equal sizes for equal things. Make the one thing that proves the title the largest or the only one in `accent`, and leave a third of the slide empty.
- Keep a diagram to 12 shapes (`largeDiagram`), and use `flowchart LR` so that it fills a wide slide. Split a bigger one into an overview and its parts.
- At most four cards (`tooManyCards`), with a few words in each.
- Use an icon when it names something people recognize. Give every bullet or card on a slide an icon, or none (`mixedIcons`).

## 4. Keep it easy to read and calm

- Pick one theme for the deck, for the room and the subject: `sketch` for ideas and lessons, `clean` for reports and work, `night` for a dark room or a screen, `poster` for a talk that should feel lively. Follow the person if their rules name one. Don't change the theme of a deck they already have unless they ask.
- The theme brings its own colors and fonts. Leave `iconColor` out, so that the icons match.
- Text that Mexboard had to shrink can't be read from the back of a room (`smallText`), and text past the edge is cut off (`textPastEdge`). The cure for both is fewer words.
- In your own shapes, no text lies over other text (`overlappingText`), every label fits its shape (`textPastShape`) and its color stands out from what's behind it (`lowContrast`).
- Nothing competes with the content. Use no decoration that says nothing, and nothing behind text.
- Never let color alone carry the meaning.

## 5. Move things only for a reason

- Say the reason for each animation in one sentence. If you can't, leave it still. Nothing floats, loops or flies in for show.
- Use `cut` or `fade` between most slides. Use `morph` when the same thing changes, `zoom` to go into a part and `fly` to go to the next place (`tooMuchMotion`).
- Use `eachBullet` when you talk about the points one by one, whether they're bullets, bars or the labels of a picture, with at most four clicks on a slide (`tooManyClicks`). Most slides need no clicks.
- Text, shapes and arrows never move at the same time. The picture comes first, then the arrow, then its words.
- A line that names a part starts at the part and ends at the name.
- Keep a movement between 0.3 and 1.2 seconds.

## 6. Get the facts right

- Check every figure, date, name and quote at its source, and check the important ones in a second source that doesn't copy the first.
- Put the source in the notes, with its name and year. A figure on a slide with no source in the notes is reported (`unsourcedFigure`). If the figure is a goal, an estimate or a made-up example, say so in the notes.
- Leave out a claim that you can't confirm, or tell the person which one it is.
- Use your own words. Quote only what you credit, and don't copy another deck's design, a logo as decoration or a known character.
- Health, law and money slides need an expert's reading. Tell the person.

## 7. Look, fix and look again

1. Apply the outline and read `designProblems`. Each one names the slide and what to change.
2. Fix the entries and apply the outline again, until the list is empty or you can say why a rule doesn't fit that slide.
3. Look at every slide with `render_drawing`. The check counts words and sizes. It can't see whether a picture explains the point, so that part is yours.
4. Tell the person which problems you left and why.
