# Reviewing Math Refresh

Two kinds of human review catch what the automated checks can't:

- **A. Expert review**: a maths teacher checks one module for correctness and teaching quality (2–4 hours per module).
- **B. Learner test**: 3–5 adults returning to maths each use the site for 60 minutes while you watch.

The automated checks (`npm run check:lessons`, `npm run test:answers`, `npm run smoke`) only catch broken syntax,
an answer that fails its own checker, and pages that crash. They can't tell whether an answer is *right*.

## Running the site

Reviewers can use the deployed site. To run it locally you need [Node.js](https://nodejs.org) 22 or newer:

```bash
git clone <repository URL> math-refresh
cd math-refresh
npm install
npm run dev        # open http://localhost:5173
```

Progress is kept in the browser. To start a session from a clean slate, use **Progress → Reset everything**, or a
private/incognito window. Each module's lessons are listed at `/learn/<module>`, e.g. `/learn/calculus`.

To see the solution of an exercise without solving it, press **Show solution**. That puts the exercise in your review
deck, which doesn't matter for a review (reset afterwards).

---

## A. Expert review of a module

Work through every lesson of the module in order, including `99 Mixed problems`. For each exercise, answer it
yourself *before* opening the solution, then open hints and solution.

### Checklist

**Correctness (most important)**

- [ ] Every stated fact, definition, theorem and formula is correct, including conditions (domains, "for x > 0", convergence).
- [ ] Every worked example is correct line by line, including signs, units and rounding.
- [ ] Every exercise's expected answer is correct. Type the right answer in a couple of natural forms (e.g. `1/2`,
      `0.5`, `x/2` vs `0.5x`) and check it is accepted; type a plausible wrong answer and check it is rejected.
- [ ] Every solution is correct and complete: no skipped step a learner couldn't fill in.
- [ ] Questions are unambiguous: there is exactly one intended answer, and the question says what form or rounding it wants.
- [ ] Each exercise makes sense on its own (it comes back alone on the Review page): no "the function above".
- [ ] Graphs, diagrams and interactive figures match the text (same numbers, same labels).
- [ ] Faded examples ("Fill in the missing steps"): each blank has one right answer, and it is accepted.
- [ ] "Before you start": the listed prerequisites and warm-up questions really are what the lesson needs.
- [ ] Placement check (module page → "Not sure where to start?"): each question really tests the lesson it points to.

**Teaching quality**

- [ ] Hints nudge without giving the answer away, and the first hint helps someone who is stuck at the start.
- [ ] Difficulty labels (easy / medium / hard) are about right for an adult returning to maths.
- [ ] The order works: nothing is used before it is explained.
- [ ] Common misconceptions for this topic are addressed somewhere (in the text, a "Watch out" box, a hint or a
      multiple-choice distractor). List the important ones that are missing.
- [ ] Nothing important for the topic is missing, and nothing is there that a learner at this level doesn't need.

**Facts in stories**

- [ ] Historical notes ("A bit of history"), real-world examples ("In the real world") and numbers in word problems are
      accurate and plausible: dates, names, attributions, physical constants, realistic quantities.

### Reporting findings

Use one row per finding, in a spreadsheet or a plain text file, and send it to the maintainer:

| Lesson (URL) | Where | Severity | Kind | What's wrong | Suggested fix |
| --- | --- | --- | --- | --- | --- |
| /learn/calculus/chain-rule | Exercise 4 ("Differentiate (x²+1)³") | Error | Wrong answer | Expected answer has the wrong sign | `6x(x^2+1)^2` |
| /learn/calculus/limits-intuitively | Paragraph after the first graph | Minor | Unclear | "approaches" used before it is explained | Move the definition up |

- **Where**: exercise number and its first words, or the heading/paragraph. A screenshot helps.
- **Severity**: *Error* (something is wrong: fix before learners see it), *Major* (misleading or confusing),
  *Minor* (could be better), *Idea*.
- **Kind**: Wrong answer, Wrong solution, Wrong fact, Answer not accepted, Unclear, Hint, Difficulty, Missing misconception, Other.

At the end, add a few sentences on the module as a whole: what works, what you would change first.

---

## B. 60-minute learner test

The aim is to see where real learners get stuck, not to test the learners. 3–5 sessions find most of the
problems; after that you mostly see the same ones again.

### Who and how

- Adults who did maths at school (or university) and want to get back into it; not mathematicians, not current students.
- One learner at a time, in person or on a video call with screen sharing. Use their own computer if possible.
- Start with a clean browser (private window or **Progress → Reset everything**).
- Ask them to **think aloud**: say what they are looking at, expecting and trying. Remind them when they go quiet.
- Don't help, unless they have been stuck for over 3 minutes on something that blocks the rest. Note every time you help.
- Ask permission before recording the screen and voice.

### Script

**Before (5 min).** "We're testing the website, not you. Anything that confuses you is the site's fault, and
that's exactly what we want to find. Please think aloud." Ask: when did you last do maths, and what do you want
to be able to do?

**Task 1: find your level (10 min).** "Open the site and find where you'd start for [Foundations / Calculus]."
If the module has a placement check, let them take it. Observe: do they find the module and the placement link?
Do they agree with the recommended lesson?

**Task 2: a lesson (25 min).** "Work through this lesson as you would at home." Pick the lesson the placement
check recommended, or one you chose in advance. Observe:
- Where they slow down, reread, or skip text.
- Whether they use the "Before you start" box and the warm-up.
- How they type answers: rejected answers that were actually right, the help link "Typing math", the preview.
- When they open hints and solutions, and whether the hints help.
- Interactive figures: do they use them, and do they understand what they show?
- Faded examples: do they fill in the blanks or press Show?

**Task 3: review (5 min).** "Imagine it's three days later. Go to Review." In a fresh browser nothing is due yet,
so ask what they expect the Review page to do, whether the message makes sense, and whether they would come back for it.

**Task 4: progress (5 min).** "You want to continue on another computer. How would you do that?" Observe whether
they find export/import or the sync file, and whether the explanation makes sense.

**After (10 min).** Ask:
1. What was the most confusing moment?
2. Was anything too easy or too hard? Where?
3. Did the explanations feel too long, too short, or about right?
4. Did you trust the answer checking? Was a right answer ever marked wrong?
5. Would you come back tomorrow? What would make you more likely to?
6. On a scale of 1–5, how likely would you be to recommend it to a friend in your situation, and why?

### Recording results

Write notes during the session with timestamps. Afterwards, within the same day, turn them into rows:

| Learner | Time | Page | What happened | Quote | Severity |
| --- | --- | --- | --- | --- | --- |
| L2 | 14:32 | /learn/foundations/logarithms, Exercise 3 | Typed `log2(8)`, marked as invalid; gave up and opened the solution | "I don't know how it wants me to write it" | Major |

Severity: *Blocker* (couldn't continue without help), *Major* (lost time or confidence), *Minor* (noticed, recovered).
After all sessions, group the rows by problem and count how many learners hit each one; fix the problems that
several learners hit first. Report them to the maintainer together with the expert-review findings, in the same format.
