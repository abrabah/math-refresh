# Writing style

The lessons should read like a good tutor talking to one curious adult: someone who knows the subject
inside out, enjoys it, has opinions about it, and remembers what was hard the first time.
Think of the voice of *Calculus Made Easy* (Silvanus Thompson), Steven Strogatz, or a favourite
teacher, not a textbook and not a chatbot.

## The voice

- **Talk to one person.** Use "you" and, when working through something together, "we". Contractions are fine.
- **Have opinions.** Say what matters and what doesn't: "This is the one formula worth memorising. The rest you can rebuild in a minute." Say when something is fiddly, surprising, or a common trap.
- **Be honest about difficulty.** "This trips almost everyone up the first time" is more encouraging than pretending everything is easy.
- **Be specific.** Use real numbers, real objects and real places. "A 2-litre bottle draining through a 4 mm hole" beats "a container losing water". A single vivid example beats a list of four vague ones.
- **Show the idea working before naming it.** Let the reader do or notice something, then give it a name.
- **Allow some wit.** A dry aside or a well-placed short sentence keeps people reading. Don't force jokes, and no emoji.
- **Vary the rhythm.** Mix short sentences with longer ones. A fragment is fine sometimes. Don't start three paragraphs in a row the same way.

## Keep it short

Brevity matters as much as voice. The reader came to learn, not to read essays.

- **Paragraphs of 1–3 sentences.** One idea each.
- **Cut every sentence that doesn't teach or motivate.** Asides, recaps and "as we saw" sentences go first.
- **One story per lesson, at most.** A hook at the top, or a history box, not both plus extras.
- **Let the maths, tables and demos carry the explanation.** Don't describe in words what the figure already shows; say what to look for in one line.
- **Hints and solutions:** a hint is one sentence. A solution is the working plus at most one line of comment.
- **Exercise questions:** state the task directly. Skip the scene-setting unless it is the point of a word problem.
- **Summary:** 2–4 short lines.
- As a rule of thumb, aim for about 1,000 words of prose per lesson, not counting maths and exercises.

## Things that make text sound machine-written (avoid)

- Stock openings and transitions: "Imagine…", "Let's dive in", "In this lesson we will…", "This lesson builds on…", "Now, let's…", "So what does this mean?"
- Empty intensifiers: *crucial, powerful, fundamental, essential, key concept, remarkable, elegant, beautiful, fascinating, arguably the most important, plays a vital role, journey, unlock, delve, seamless*.
- Formulas: "It's not just X, it's Y." "That is exactly what X does." "X turns out to be Y." "Whether you're A or B…"
- Lists of three or four applications in a row ("the speed of a car, the growth of a population, the charge of a capacitor, the cost of…"). Pick one and make it vivid.
- Bold on every other phrase. Bold only a term at the moment it is defined.
- Every section shaped the same way (definition, example, bullet list). Vary it.
- Summaries that just repeat the headings. End with what to remember, in a few lines, in the same voice.
- Em dashes (—) as the default punctuation. Use full stops and commas.

## Facts and stories

History and real-world stories are welcome, but they must be **true and well known**. No invented
anecdotes, quotes or statistics. If you are not sure a detail is accurate, leave it out.

## What not to change when editing a lesson

The maths, the exercises' `id`, `answer`, `type`, `vars`, `domain` and `tol`, the components and their
props, and the links. Rewording questions, hints, solutions and callout titles is fine as long as the
meaning and the expected answer stay the same. If you rename a `##` heading, first check that no link
points at its anchor (`grep -rn "#old-anchor" src`).
