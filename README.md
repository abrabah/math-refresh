# Math Refresh

>[!INFO]
> A 100% vibe-coded application designed to help me brush up on my math skills 🤓

An interactive, self-paced mathematics course for adults: Foundations, Calculus, Linear Algebra,
Multivariable Calculus, Differential Equations, Probability & Statistics, Logic & Boolean Algebra,
Complex Numbers & Transforms, and Numerical Methods.

Every lesson has interactive figures and textbook-style exercises with hints, automatic answer checking and worked solutions.
Every module ends with mixed problems that combine ideas from several lessons. Solved exercises come back on the
Review page on a spaced-repetition schedule ([FSRS](https://github.com/open-spaced-repetition/ts-fsrs)), interleaved across topics.
Lessons can list prerequisites and a short "Check you're ready" warm-up drawn from earlier lessons, each module can
have a placement check ("Not sure where to start?"), and procedural lessons use faded worked examples where the
learner fills in a step.

Progress, review schedule and bookmarks are saved in the browser (localStorage). On the Progress page they can be
exported, imported (merged with what is there, or replacing it), or kept in a **sync file**: in Chromium browsers
on a computer, the learner picks a file in a cloud-synced folder (iCloud Drive, Dropbox, OneDrive) and the app keeps
it merged with the browser's progress, so several devices can share it without a server. Merging is per item: for
each lesson, exercise, review card and bookmark the most recent change wins (`src/lib/state/merge.js`). Safari and
Firefox lack the File System Access API, so there it's export and "Import and merge".

## Running it

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # static site in build/
npm run preview      # serve the built site
```

The build is a plain static site and can be hosted anywhere (GitHub Pages, Netlify, any web server).
To host it in a sub-folder, set the base path: `BASE_PATH=/math-refresh npm run build`.

### AI explanations (optional, per learner)

After a wrong answer, learners who saved their own Anthropic API key on the **Settings** page get an
**Explain my mistake** button: the browser asks Claude (`claude-opus-5-5`, via
[`@anthropic-ai/sdk`](https://github.com/anthropics/anthropic-sdk-typescript), loaded only when used) to explain the slip
without giving the answer. The key stays in that browser's localStorage and is sent only to api.anthropic.com.
Nothing to configure for the site itself. See `src/lib/ai/explain.js`.

## How it is built

| Concern | Library |
| --- | --- |
| Framework and routing, static build | [SvelteKit](https://svelte.dev/docs/kit) with adapter-static |
| Lessons as Markdown + components | [mdsvex](https://mdsvex.com) |
| Math typesetting | [KaTeX](https://katex.org) (at build time, plus `Tex.svelte` at runtime) |
| Interactive geometry and graphs | [JSXGraph](https://jsxgraph.org) |
| Charts and 3D surfaces | [Plotly](https://plotly.com/javascript/) |
| Parsing and checking answers | [math.js](https://mathjs.org) |
| Search | [MiniSearch](https://lucaong.github.io/minisearch/) |
| Spaced-repetition scheduling | [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) |
| Optional AI explanations | [Anthropic TypeScript SDK](https://github.com/anthropics/anthropic-sdk-typescript) |
| Storing the sync-file handle | [idb-keyval](https://github.com/jakearchibald/idb-keyval) (IndexedDB) |
| Icons | [Lucide](https://lucide.dev) |

## Project layout

```
src/
  app.css                       global styles and design tokens (colours, fonts)
  lib/
    content/<module>/NN-slug.svx   the lessons  ← most edits happen here
    content/<module>/placement.js  the module's placement check (exercise keys)
    demos/<module>/*.svelte        interactive demos used by lessons
    course/modules.js              list of modules
    course/lessons.js              lesson registry (built from the files in content/)
    course/placement.js            placement checks (from content/<module>/placement.js)
    components/
      index.js                     everything lessons import from '#components'
      lesson/                      Exercise, Hint, Solution, Choice, Callout, FadedExample, Line, Tex
      plots/                       JSXBoard, FunctionPlot, Surface3D, Plotly, Slider
      layout/                      header, search, sidebar, cards, review card, warm-up and quiz runner
    state/progress.svelte.js       progress, review deck and bookmarks (localStorage)
    state/review.js                spaced repetition: rating attempts, scheduling (FSRS), interleaving
    state/merge.js                 merging two copies of progress (import and sync)
    state/sync.svelte.js           optional sync file (File System Access API)
    utils/answers.js               answer checking (math.js)
    utils/params.js                parameterised exercises: params, variants, <P>/<M> substitution
    ai/explain.js                  "Explain my mistake" (Claude, learner's own API key)
    utils/boolean.js               Boolean expression parser for logic exercises
  routes/
    +page.svelte                   home
    learn/[module]/                module overview
    learn/[module]/[lesson]/       lesson page
    learn/[module]/placement/      placement check
    review/                        spaced-repetition review session
    bookmarks/, progress/, help/   other pages
    settings/                      optional Anthropic API key for AI explanations
    search.json/                   search index generated at build time
scripts/
  check-lessons.js                 lint + compile + render lessons (npm run check:lessons)
  smoke-test.js                    open all built pages in a headless browser (npm run smoke)
  test-answers.js                  answer-checker test cases (npm run test:answers)
  screenshot-figures.js            screenshots of a lesson's diagrams (npm run figures -- module/slug)
```

## Adding or editing content

See **[AUTHORING.md](AUTHORING.md)** for the syntax and **[STYLE.md](STYLE.md)** for the voice.
To have a module checked by a maths teacher, or to run a test session with learners, see **[REVIEWING.md](REVIEWING.md)**. In short: add a file `src/lib/content/<module>/NN-slug.svx`
with a frontmatter title and description, write Markdown with $\`math\`$, and use `<Exercise>`, `<Hint>`,
`<Solution>` and `<Callout>`. It appears in the navigation and search automatically.
