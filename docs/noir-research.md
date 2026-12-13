# Noir redesign: research notes (2026-12-13)

The full findings behind `docs/noir-plan.md`. Two read-only passes: the look, motion, fonts and legal
line of the Sin City style, and a scan of seven free UI component sites for pieces to port.
Pages that returned 403 to fetches (AWN, Post Magazine, Playback, Live Design, CodePen, uiverse.io)
are flagged where they matter.

## 1. The look

- **The comic is full black and full white, no shading** ("he does just full black and full white",
  Fangmeier). https://www.fxguide.com/?p=52557
- **Black shapes go in first, then lines are cut away** (Miller: "I didn't need so many lines").
  Texture is toothbrush ink spatter for walls, sky and blood.
  https://tim.blog/2025/10/20/frank-miller-transcript/
- **Negative space draws the object:** buildings and brick are implied by gaps, detail is painted out
  with Pro White, and print pushes light areas to full white. https://www.pipelinecomics.com/sin-city-art/
- **Silhouettes are solid black or solid white.** https://www.deepfocusreview.com/reviews/sin-city/
- **Spot color is rare:** red, yellow, blue or pink, each tied to one character.
  https://en.wikipedia.org/wiki/Sin_City
- **The films color only** eyes, lips, a dress, a bed, police lights and one mustard-yellow villain;
  blood is white, black or red per shot. Unlike the comic, the films keep grey ("tons of shading").
  https://www.cgw.com/Publications/CGW/2005/Volume-28-Issue-4-April-2005-/The-Devils-in-the-Details.aspx
- **Sound effects are built into the art,** gutters or panel outlines (Wikipedia, above).
- **Unverified:** how rain, glasses and bandages are drawn (only search snippets: white rain,
  "fluorescent white blood and bandages").

## 2. Motion

- **2005 title sequence** (design Eric Pham, logo Steve Miller): https://www.artofthetitle.com/title/sin-city
- **What moves there:** a drawn city fades to a white title on black, which turns red; each actor name
  sits over a still comic frame in red caps. (Student analysis, secondary source.)
  https://www.slideshare.net/rayJMA/analysis-of-3-neo-noir-opening-titles
- **2014 film:** graphic shots stay flat, "like a comic book you could cut out and put into depth",
  which suggests parallax cut-out layers (fxguide, above).
- **CSS threshold:** `filter: brightness() grayscale(100%) contrast(1000%)`.
  https://dev.to/codingdudecom/simple-css-threshold-filter-3c5d
  Contrast is a steep ramp, not a step, so edges keep a thin grey band (inference, untested).
- **SVG threshold:** desaturate with `feColorMatrix`, then `feComponentTransfer` with
  `type="discrete"` and `tableValues="0 1"` for a true step (markup inferred from this article,
  untested). https://tympanus.net/codrops/2019/01/29/svg-filter-effects-poster-image-effect-with-fecomponenttransfer/
- **Safari does not apply SVG `url()` filters to video.** The bug is still open (last comment Aug 2025);
  a WebKit engineer recommends CSS filter functions instead. https://bugs.webkit.org/show_bug.cgi?id=184601
  So: CSS functions on video and SVG on stills, or bake the look into the file (the plan's choice).
- **Phone cost:** no measured figures found (unverified). iOS SVG filters are reported "very slow" and
  crash-prone (https://bugs.webkit.org/show_bug.cgi?id=191197); Chrome's older design doc says filters
  on video take a GPU path (https://www.chromium.org/developers/design-documents/image-filters/).
- **Neon flicker:** text-shadow keyframes. https://css-tricks.com/how-to-create-neon-text-with-css/
- **Unopened pens (403):** rain as 1px white streaks (https://codepen.io/Mystech/pen/yqNGqK); blinds via
  repeating-linear-gradient (https://codepen.io/robleto/pen/mdLzxQd).

## 3. Fonts

**What the source uses**
- Miller hand-lettered the comics: blocky caps, uneven spacing, jagged balloons (pipelinecomics, above).
- The comic logotype is Miller's; the 2005 posters used Comic Sans.
  https://www.fontsinuse.com/uses/18721/sin-city-2005-film-posters
- Film credits typeface: unverified.
- Avoid the fan "Sin City" font: non-commercial, and it imitates the logo.
  https://www.fontspace.com/sin-city-font-f3576

**Free candidates, all on Google Fonts** (licences read from METADATA.pb in
https://github.com/google/fonts; weight 400 only unless noted)
- **Brush display:** Permanent Marker, Rock Salt (Apache 2.0); Knewave, Caveat Brush, Sedgwick Ave
  Display, Rubik Wet Paint, Rubik Dirt (OFL). Titles only.
- **Comic lettering:** Bangers (OFL) for sound effects; Comic Neue (OFL, 300/400/700 plus italics).
- **Typewriter:** Special Elite (Apache 2.0, no italic); Courier Prime (OFL, 400/700 plus italics);
  IBM Plex Mono (OFL, 100–700 plus italics).
- **Condensed poster:** Anton, Bebas Neue, Staatliches (OFL); League Gothic (OFL, width axis); Oswald
  (OFL, 200–700); Big Shoulders Display (OFL, 100–900).
- **Less apt** (deco or editorial): Limelight, Alfa Slab One, Abril Fatface, Playfair Display (OFL).
- The research pass suggested Knewave or Permanent Marker for titles. The plan chose Big Shoulders
  Display instead (brush faces read as a Halloween flyer at UI sizes); see the plan, section 1.

## 4. Legal line (not legal advice)

- Titles and names are not copyrightable but can be trademarks
  (https://www.copyright.gov/circs/circ33.pdf). SIN CITY is registered to Frank Miller, Inc. for comics
  (aggregator, not USPTO direct): https://trademarks.justia.com/744/24/sin-74424277.html
- Distinctive characters and specific artwork are protected
  (https://en.wikipedia.org/wiki/DC_Comics_v._Mark_Towle). "Style alone is not usually considered the
  subject matter of copyright", though it is "one ingredient of expression":
  https://creativecommons.org/2023/03/23/the-complex-world-of-style-copyright-and-generative-ai/

## 5. AI stills and video

Vendor guide, not independently tested:
https://hailuoai.video/knowledge/mastering-chiaroscuro-film-noir-ai-shadows
- Prompt one hard key light, "no ambient fill", "hard shadows", "high-contrast black and white"; drop
  glow words such as "dreamy".
- Make a reference still first, feed it to image-to-video, and paste the same style block into every
  prompt.
- Failure modes: grey mush from model-added fill, lighting that brightens mid-clip, shadow edges smeared
  by fast camera moves.

## 6. UI component scan

uiverse.io returned 403 to fetches, so Uiverse source was read from its official `uiverse-io/galaxy`
GitHub repo and those URLs are inferred from file names. The two reactbits.dev URLs and the Magic UI
typing-animation URL were also read from their repos. No browser was used.

| Piece | Component | URL | Built with | Free? | Licence | Port effort | Notes |
|---|---|---|---|---|---|---|---|
| Typewriter | Magic UI Typing Animation | https://magicui.design/docs/components/typing-animation | React + motion (wrapper and in-view only) | Yes | MIT | Trivial | One `setTimeout` per character. No reduced-motion handling: add "show full text". |
| Typewriter (alt) | React Bits Text Type | https://reactbits.dev/text-animations/text-type | React + GSAP (cursor only) | Yes | MIT + Commons Clause | Moderate | Typo-then-backspace mode; reduced motion built in. |
| Stamp | none found | | | | | | 21st.dev "Postage Stamp Preloader" 404'd; Uiverse had only a static stamp. Hand-write it. |
| Redacted | 21st.dev Spoiler Text (xevrion) | https://21st.dev/@xevrion/components/xevrion-spoiler-text | React, canvas grain | Install needs a 21st API key | MIT (stated) | Not worth it | Source not visible; keyboard support unverified. |
| Loader | Uiverse typewriter loader (Nawsome) | https://uiverse.io/Nawsome/kind-mole-87 | Pure CSS, ~230 lines | Yes | MIT | Trivial | Six color variables; pausing it gives a still for reduced motion. |
| Loader (alt) | Uiverse typed "Loading..." (akshat-patel28) | https://uiverse.io/akshat-patel28/cold-impala-14 | Pure CSS, `steps()` width + blinking border | Yes | MIT | Trivial | ~20 lines; fixed 240px width. |
| Spotlight | Aceternity Spotlight | https://ui.aceternity.com/components/spotlight | Tailwind + one keyframe | Not labelled Pro | Aceternity's own licence, not MIT | Trivial | Rebuild as a blurred radial gradient rather than copy. |
| Rain | Uiverse haunted-house loader (vishnu1100) | https://uiverse.io/vishnu1100/brave-dog-13 | Pure CSS | Yes | MIT | Moderate | Drops hard-coded to a 450px circle; lightning to remove. |
| Tabs | daisyUI `tabs-lift` | https://daisyui.com/components/tab/ | Pure CSS, radios + `:checked` | Yes | MIT | Moderate | Curved feet from radial gradients; disabled state; Tailwind `@apply`, so copy the technique by hand. |
| Scramble | Magic UI Hyper Text | https://magicui.design/docs/components/hyper-text | React + motion, `requestAnimationFrame` | Yes | MIT | Trivial | Locks in left to right over 800ms; add `aria-label` and a reduced-motion skip. |
| Scramble (alt) | React Bits Decrypted Text | https://reactbits.dev/text-animations/decrypted-text | React + motion, `setInterval` | Yes | MIT + Commons Clause | Moderate | ~340 lines; screen-reader copy and reduced motion built in. |
| Panel | Uiverse brutalist card (0xnihilism) | https://uiverse.io/0xnihilism/thin-crab-36 | Pure CSS | Yes | MIT | Trivial | 4px border, hard offset shadow; no image slot. |

Dropped: Aceternity Encrypted Text (own licence, source not visible), React Bits Folder (an SVG folder
object, not tabs), Uiverse flicker card cold-tiger-22 (undefined keyframe, invalid CSS), shadcn/ui
(not opened; React base components add nothing here), 21st.dev beyond the spoiler component.
