# Writing lessons

Lessons are Markdown files with embedded Svelte components (`.svx`, processed by [mdsvex](https://mdsvex.com)).
The model lesson is `src/lib/content/calculus/06-the-derivative.svx`. Read it first and copy its structure. For tone and length, see [STYLE.md](STYLE.md).

## Files and order

```
src/lib/content/<module-id>/NN-slug.svx     a lesson (NN = order inside the module)
src/lib/demos/<module-id>/SomeDemo.svelte   interactive demos used by that module's lessons
src/lib/course/modules.js                   list of modules (title, colour, icon)
```

The URL of a lesson is `/learn/<module-id>/<slug>`, and progress is saved under that path, so
**don't rename a slug or an exercise id after publishing** or learners lose that progress.
Gaps in the numbering are fine (10, 20, 30 makes inserting easy).

Link to another lesson with its URL, without the number: `01-complex-numbers.svx` → `[complex numbers](/learn/complex-transforms/complex-numbers)`.
The base path is added automatically, and broken links fail the build.

## Frontmatter

```yaml
---
title: The Chain Rule
description: One sentence, shown in lists and search results.
keywords: [composition, nested functions, dy/dx]   # extra search words
minutes: 25                                         # estimated time
section: Derivatives                                # group heading in the lesson list
prerequisites: [foundations/functions, calculus/limits-intuitively]   # optional, see below
warmup: ['foundations/functions#evaluate-quadratic', 'calculus/the-derivative#power-rule-1']   # optional
---
```

If a value contains `: ` (colon + space), wrap it in quotes: `description: "Rates: how fast things change"`.

### Prerequisites and warm-ups

Both are optional and show up as a "Before you start" box at the top of the lesson.

- `prerequisites`: lesson paths (`<module>/<slug>`) the lesson relies on, most important first. Shown as links,
  ticked when the learner has completed them. List the two or three that matter, not every earlier lesson.
- `warmup`: 2–3 exercise keys `<module>/<slug>#<exercise id>` from earlier lessons, shown as "Check you're
  ready", one at a time as on the Review page. **Quote them** (`#` starts a YAML comment). Pick quick exercises
  that test exactly what this lesson builds on. If the learner misses one, they get a link to its lesson.
  A warm-up counts as a review only if that exercise is in the learner's deck and due; otherwise nothing is
  saved (no new review cards, no solved exercises).

`npm run check:lessons` checks that every prerequisite is a real lesson, every warm-up key is a real exercise id
in that lesson, and warns if either comes later in the course.

### Placement check

Each module can have `src/lib/content/<module>/placement.js`, a "Not sure where to start?" quiz linked from the
module page (the link appears once the list is not empty):

```js
export default [
	{ key: 'foundations/fractions-decimals-percentages#add-fractions', lesson: 'foundations/fractions-decimals-percentages' },
	{ key: 'foundations/functions#evaluate-quadratic', lesson: 'foundations/functions' },
	// …
];
```

- 8–10 existing exercises, **in course order**, roughly one per key lesson; quick ones with a typed or
  multiple-choice answer (not self-checked).
- `lesson` is the lesson the question tests (usually the lesson the exercise is in).
- The result: "Start at" the lesson of the first missed question; the lessons before it are listed to skim.
  Nothing is saved, and no lesson is marked done.
- `npm run check:lessons -- <module>` checks keys, lessons and order.

## Math

| Write | For |
| --- | --- |
| ``$`x^2 + \frac{1}{2}`$`` | inline math |
| ` ```math ` fenced block | display math (use `\begin{aligned}` for multi-line) |

Plain `$x$` is **not** math. It shows literal dollar signs. Rendering uses KaTeX ([supported functions](https://katex.org/docs/supported)).

**Curly braces in normal text are Svelte expressions.** Inside math and code they are safe. In prose,
put sets in math (``$`\{1, 2, 3\}`$``) or write `&#123;` / `&#125;`.

**LaTeX in component props** must be a JavaScript string, because a quoted attribute containing braces
is read as Svelte code: write `label={'\\text{speed}'}` or ``label={String.raw`\theta_{0}`}``, not `label="\text{speed}"`.

Leave a blank line after an opening component tag and before its closing tag when the content is Markdown:

```svelte
<Callout type="definition" title="Limit">

Markdown and $`\lim_{x\to a} f(x)`$ here.

</Callout>
```

## Components

Import what you use at the top of the lesson:

```svelte
<script>
	import { Exercise, Hint, Solution, Choice, Callout, FadedExample, Line, FunctionPlot, Surface3D, Plotly, JSXBoard, Slider, Tex } from '#components';
	import MyDemo from '#lib/demos/calculus/MyDemo.svelte';
</script>
```

### Callout

`<Callout type="..." title="optional">`. Types: `definition`, `theorem`, `example`, `key` (key idea), `tip`, `warning`, `history`, `engineering` (real-world use), `note`.

### Exercise

```svelte
<Exercise id="chain-1" answer="6x(x^2+1)^2" difficulty="medium">

Differentiate $`(x^2 + 1)^3`$.

<Hint>Outer function: $`u^3`$. Inner function: $`x^2+1`$.</Hint>

<Hint>Multiply the outer derivative by the inner derivative.</Hint>

<Solution>

$`3(x^2+1)^2 \cdot 2x = 6x(x^2+1)^2`$

</Solution>

</Exercise>
```

| Prop | Meaning |
| --- | --- |
| `id` | required, unique in the lesson, literal string |
| `answer` | expected answer: number (`answer={4}`), expression string (`answer="2x"`), or array (`answer={[1, 2]}`) |
| `type` | `number`, `expr`, `antiderivative` (+C accepted), `vector`, `matrix`, `set` (any order), `text`, `bool`, `choice`, `self`. Usually inferred. |
| `vars` | variables, e.g. `vars={['x', 'y']}`. Needed for `bool`, and for `expr` when the answer has no variable, e.g. a constant derivative |
| `domain` | `[a, b]` where expressions are sampled (default `[0.3, 2.7]`). Change it for things like `ln(x - 5)` |
| `tol` | relative tolerance for numbers (default `0.002`), purely relative, so it means the same for `1e-8` as for `1e8` (an absolute margin is used only when the answer is exactly 0). With the default or a looser `tol`, a decimal correctly rounded to 3 or more significant digits is also accepted (`1.29` for 9/7). Use e.g. `tol={0.01}` for values read off a graph; a smaller `tol` turns the rounding rule off |
| `difficulty` | `easy`, `medium` or `hard` |
| `unit` | text shown after the input, e.g. `"m/s"` |
| `params`, `where` | numbers that change between versions, see [Exercises whose numbers change](#exercises-whose-numbers-change) |
| `mistakes` | typical wrong answers with an explanation, see [Feedback on wrong answers](#feedback-on-wrong-answers) |
| `builds` | lesson paths the exercise combines, e.g. `builds={['calculus/chain-rule', 'foundations/logarithms']}`. Shown as "Builds on" links once the exercise is solved (not before: picking the tool is part of the problem) |

- **Multiple choice:** add `<Choice>` children and mark one with `<Choice correct>`. Don't set `answer`.
- **Self-checked** (proofs, explanations, sketches): no `answer` and no choices. The learner reveals the solution and grades themselves.
- **text** answers: `answer={['mean', 'average']}` (any of these, case-insensitive). Use them sparingly.
- **bool** answers: `answer="A'B + AB'" vars={['A','B']}`. See `src/lib/utils/boolean.js` for accepted notation.
- `unit` is part of checking: learners may type the unit (`5 m/s`), and a convertible one (`18 km/h`) is converted. Angles are radians unless `unit="°"`. Temperatures work with `unit="°C"`, `"°F"` or `"K"`: learners may type `20`, `20 °C`, `20 C`, `68 °F` or `293.15 K`, and a number in the wrong scale gets a hint. Other scales are converted as readings (68 °F = 20 °C), so for a temperature *change* the learner must answer in the exercise's own scale; say so in the question.
- Answer syntax is math.js: `sqrt(x)`, `e^x`, `ln(x)`, `pi`, `asin(x)`, `abs(x)`, `nthRoot(x, 3)`, `log(x, 2)`.
- Always include a `<Solution>` with the worked steps. Add 1–3 `<Hint>`s that nudge without giving the answer away.
- In dev, each exercise checks that its own `answer` passes the checker, and that every `builds` path is a real lesson. `npm run check:lessons` reports failures.
- **Every exercise is a review card.** Once solved (or its solution revealed) it joins the learner's spaced-repetition deck and comes back on the Review page, shown on its own. So the question must make sense without the lesson text around it: say "the function $`f(x) = x^2`$", not "the function above". Renaming an `id` drops the card from learners' decks.

### Feedback on wrong answers

A generic "Not quite" teaches little. Where a wrong answer is predictable, say what it means.

**Multiple choice:** give an option a `why`, shown when the learner picks it. On the correct option it is shown after a right pick.

```svelte
<Choice why="That is the derivative of $x^2$, not $x^3$.">$`2x`$</Choice>
<Choice correct why="Power rule: bring the 3 down and lower the power by one.">$`3x^2`$</Choice>
```

**Typed answers:** list typical mistakes. The learner's answer is compared with each one using the same checker as the
answer (so `3*(x^2+1)^2` matches `3(x^2+1)^2`), before the generic messages. A match counts as a wrong try.

```svelte
<Exercise id="chain-1" answer="6x(x^2+1)^2"
	mistakes={[{ answer: '3(x^2+1)^2', why: "You forgot the chain rule's inner derivative, $2x$." }]}>
```

- `why` is plain text with math between single dollars, `$x^2$` (no Markdown). With braces, write it as a JavaScript
  string: `why={'... $\\frac{1}{2}$ ...'}`. In a parameterised exercise, `{expr}` in its math shows param values, and a
  mistake's `answer` may use the params.
- One sentence: name the slip, don't give the answer. Only list mistakes learners really make.
- In dev, a listed mistake that the checker would accept as correct is reported.

### Exercises whose numbers change

Every exercise comes back for review, and a learner who remembers "588" hasn't redone the maths. When the method doesn't
depend on the particular numbers, give the exercise `params`: the lesson shows the default version, "Try another version"
(after solving) draws new numbers for practice, and **every review draws a new version**. Import `P` and `M` from `#components`.

```svelte
<Exercise id="box-volume" params={{ s: [16, 30, 2], x: [2, 5] }} where="x < s/2" answer="x*(s - 2*x)^2" unit="cm³">

A <P e="s" /> cm square of cardboard has a <P e="x" /> cm square cut from each corner, and the sides are
folded up into an open box. Its volume is <M t={String.raw`V(x) = x({s} - 2x)^2`} />. Find it.

<Hint>The base is a square of side <P e="s - 2*x" /> cm.</Hint>

<Solution>

<M t={String.raw`V({x}) = {x}\cdot({s} - {2*x})^2 = {x*(s - 2*x)^2}`} display />

</Solution>

</Exercise>
```

| Syntax | Meaning |
| --- | --- |
| `params={{ a: [1, 9] }}` | integers 1 to 9 |
| `params={{ h: [0.5, 3, 0.5] }}` | `[min, max, step]`: 0.5, 1, 1.5, … 3 |
| `params={{ k: { list: [2, 3, 5] } }}` | one of a list |
| `{ min: 1, max: 9, value: 4 }`, `{ list: [...], value: 3 }` | with an explicit default value |
| `where="x < s/2"` | condition on the params (math.js); values are redrawn until it holds |
| `answer="x*(s - 2*x)^2"` | math.js expression in the params: evaluated to a number, or for an `expr` answer the params are put in and the other variables kept (`answer="a*x^2"`). Arrays work entry by entry. `tol`, `unit`, `type` work as usual |
| `<P e="s - 2*x" />` | a value in text; `digits={2}` for at most 2 decimals, `fixed={2}` for exactly 2, `money` for amounts (20, but 0.20 and 8.40) |
| `<M t={'...'} />` | maths with values, rendered with KaTeX in the browser; `display` for a block |

- **`$`…`$` math is rendered at build time and can't show params.** Wherever a number changes, use `<P>` in text and `<M>` in
  maths: in the question, hints, solution, `<Choice>` options and `<Step>`s.
- In `<M t>`, a value of 1 right before a variable, bracket or command is left out (`{a}x` → `x`, `-x` for −1), and `x^{n}` with n = 1 becomes `x`; a 1 followed by a space (`{a} m`) is kept.
- In `<M t>`, every `{...}` group whose content is an expression in the params is replaced by its value: `{s}`, `{2*x}`,
  `\frac{a}{2}`. Other braces (`x^{2}`, `\text{...}`) are left alone. So don't give a param the name of a variable that
  appears in braces as a variable (prefer `s`, `side`, `k` to `x` if the maths also has `\sqrt{x}`). Signs are tidied:
  `+ {b}` with b = −3 shows `- 3`.
- `t` must be a JavaScript string (`t={'...'}`, or ``t={String.raw`...`}`` when it has backslashes): in a quoted attribute
  Svelte would read `{s}` itself.
- **Use params only when the method doesn't depend on the numbers.** If some values make it a different problem (a
  zero discriminant, a negative length, a division by zero), exclude them with `where` or narrow the range.
- **When converting an existing exercise, keep the default version identical to the old fixed numbers** (each param's
  minimum, or its `value`), so the lesson text and figures still match. Don't change the `id`.
- Figures can't follow the params: keep labels letter-only (`s`, `x`) in a figure for a parameterised exercise.
- The search index skips `<P>` and `<M>`, so don't rely on them for search words.
- In dev, the answer is checked for the default and 12 random versions; a version where it fails, or a `where` that can't be met,
  is reported by `npm run check:lessons`.

### Step-by-step parts

For a hard problem, an optional breakdown into smaller questions (import `Steps` and `Step`). It is collapsed behind
"Break it into steps"; each step has its own answer box and appears once the previous one is right or revealed ("Show this
step"). Opening the steps and revealing a step count like a hint. The exercise's main answer box still decides the result.

```svelte
<Exercise id="mix-3" answer={2} difficulty="hard">

Find the $`x > 0`$ where $`V(x) = x^3 - 12x`$ has a turning point.

<Steps>
<Step answer="3x^2 - 12" vars={['x']}>First, what is $`V'(x)`$?</Step>
<Step answer={2}>Where is it zero, for $`x > 0`$?</Step>
</Steps>

</Exercise>
```

`<Step>` takes the answer props of `<Exercise>` (`answer`, `type`, `vars`, `domain`, `tol`, `unit`, `mistakes`) and uses the
exercise's params (`<P>`, `<M>`, params in `answer`). Keep it to two to four steps, each a real intermediate result.

### Mixed problems

Every module ends with `99-mixed-problems.svx` (section "Mixed problems"): harder exercises that each combine
two to four ideas from different lessons, often from earlier modules too, with a `builds` prop on each. Hints
point to a strategy, not a formula. When you add a lesson, consider adding a problem there that combines it with something earlier.

### Faded worked examples

A worked example with some steps left for the learner. Use it in procedural lessons right after the first full
worked example: blank the step the lesson has just taught (and at most one or two others), so the learner does
that step while the rest of the method is still in front of them.

```svelte
<FadedExample title="Integrate x·eˣ by parts">
<Line>Take $`u = x`$ and $`dv = e^x\,dx`$.</Line>
<Line answer="1" prompt="du/dx =">So $`du = dx`$.</Line>
<Line answer="e^x" prompt="v =">and $`v = e^x`$.</Line>
<Line>Then $`\int x e^x\,dx = x e^x - \int e^x\,dx = x e^x - e^x + C`$.</Line>
</FadedExample>
```

- Each `<Line>` is one step. A line with `answer` shows `prompt` and an input box until the learner answers it
  correctly or presses "Show"; then its content appears. `prompt` is plain text (no LaTeX).
- Answers are checked like exercises: `type`, `vars`, `tol`, `domain`, `unit` work the same way.
- It is not an exercise: nothing is saved and it doesn't join the review deck. Like other lesson text, it is
  hidden on the Review page.
- Write the lines one per line, as above.

### Plots

```svelte
<FunctionPlot fns={['sin(x)', { fn: 'a*x^2', label: 'f', dash: true, color: '#e05d5d' }]}
	params={{ a: { min: -2, max: 2, value: 1, step: 0.1 } }}
	points={[{ x: 1, y: 'a', label: 'P' }]}
	bbox={[-5, 5, 5, -5]} caption="…" />

<Surface3D fn="x^2 - y^2" x={[-2, 2]} y={[-2, 2]} params={{ ... }} />

<Plotly data={[{ type: 'histogram', x: [...] }]} layout={{ ... }} />
```

`bbox` is `[xmin, ymax, xmax, ymin]` (JSXGraph order).

### Illustrations (static diagrams)

Many set-ups are easier to see than to read: a box folded from a sheet, a ladder against a wall, a tank
draining, a circuit, a tree diagram, a matrix acting on a square. Draw them as inline SVG in a small component in
`src/lib/demos/<module>/` and wrap the SVG in `<Figure>`, which gives the frame, caption, scaling and colour classes.
The model is `src/lib/demos/foundations/BoxFromSheet.svelte`, used in the polynomials and functions lessons.

```svelte
<Figure alt="What the picture shows, for screen readers" caption="One line: what to look at.">
	<svg viewBox="0 0 400 220">
		<rect x="20" y="20" width="120" height="80" class="fill-blue blue" />
		<text x="80" y="65" text-anchor="middle">base 20 − 2<tspan class="var">x</tspan></text>
	</svg>
</Figure>
```

- Classes: `var` (italic variable), `small`, stroke colours `ink muted blue red green orange purple gold`, soft fills `fill-blue`…`fill-gold`, `dash`. See the comment at the top of `Figure.svelte`.
- Shapes are filled with ink by default, as in plain SVG: give outlines `fill="none"` or a fill class.
- Labels use Unicode (− × ² √ π θ), not LaTeX. Keep numbers and letters identical to the text.
- Look at it before you ship it: `npm run figures -- foundations/functions` screenshots every `<Figure>` of a lesson to `/tmp/figures/` (it runs its own dev server, no build needed).
- A figure inside an `<Exercise>` also shows on the Review page; figures outside it don't.

### Custom demos

For anything more specific, write a component in `src/lib/demos/<module>/`, using
`JSXBoard` ([JSXGraph docs](https://jsxgraph.org/docs/)) for geometry and graphs, or `Plotly` for charts and 3D.
See `src/lib/demos/calculus/SecantToTangent.svelte`:

- `<JSXBoard bbox={…} setup={(board, JXG) => { … }} deps={x}>controls…</JSXBoard>`. `setup` draws once. Use
  functions such as `() => value` for coordinates that depend on Svelte state, and pass that state in `deps` to redraw.
- Use `Slider` for controls, `Tex` for live formulas, and `colors` from `#components` for consistent colours.
- JSXGraph and Plotly only run in the browser. Never touch `window` or `document` at the top level of a component.

## Lesson recipe

1. **Hook.** Start with a concrete question or situation that makes the idea worth learning.
2. **Intuition first.** Show a picture or demo before the formal definition.
3. **Definition or theorem** in a callout, then **worked examples** with every step shown.
4. **Exercises after each idea**, not only at the end. Start easy and build up. Aim for 6–12 per lesson, mixing answer types.
5. **Real-world use** (`engineering` callout) where it fits.
6. **Summary** as a short bullet list, with a pointer to what comes next.

**Voice and length: follow [STYLE.md](STYLE.md).** Short, specific, a narrator with opinions, about 1,000 words of prose. Define every term the first time it appears.

## Checking your work

```bash
npm run check:lessons -- calculus     # lint + compile + render one module (fast)
npm run build && npm run smoke        # full build, then open every page in a headless browser
npm run dev                           # live preview at http://localhost:5173
```
