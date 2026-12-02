# Spec: Practice by hand

status: draft

> **Continuity role:** proposed transition
> **Owner:** repository owner
> **Created:** 2026-12-01
> **Supersedes:** none

## Context

The calculator translates every keystroke into an answer. Practicing the notation needs a moment in which the learner can decide what to do with a familiar form. The first exercise starts from three, written as `(:)`. Putting a tic beside it doubles its value. Wrapping it takes the third prime. The same starting shape leads to six or five.

## Owner view

- Change: Add an optional practice page where a learner makes one mathematical move and checks the resulting form.
- Before: Entering a decimal number immediately reveals its xenotation.
- After: Practice gives a decimal target and a familiar starting form. The learner can type, check, revise, ask for a hint, or reveal the answer.
- Authority: This draft proposes the exercise and its checking rules. The repository owner decides whether to build it.

## Owner decisions

### How much should the prompt give away?

- Recommendation: Show the known shape and the target number. Save the operation for an optional hint. Choosing between multiplying and taking a prime is the interesting part.
- Alternative: Name the operation in every prompt so the learner can rehearse writing the marks themselves.
- Consequence: With the proposed prompt, a reader who already recognizes the move can try it immediately, and a reader who wants the operation named can ask for it.

## Scope

In:

- A Practice link from the calculator and a direct way back. Practice opens independently of the last calculator input.
- Four hand-paired prompts in a fixed sequence. From `3 = (:)`, make 6, then 5. From `5 = ((:))`, make 10, then 11. The second pair reuses the form discovered in the first.
- One plain-text answer box, Check, Hint, and Reveal. An attempt stays editable. Next appears after a correct answer or reveal. The last exercise offers Practice again.
- Keyboard and narrow-screen operation. The app's existing typography and notation stay legible in both prompt and feedback.

Out:

- Random drills, reverse translation, deplex exercises, accounts, scoring, streaks, and saved progress. Hosting and domain migration are separate from this feature.

## Governing contracts and decisions

- Use the existing calculator's interpretation of a tic, a product, and a prime index. The calculator displays factors in ascending order. Practice accepts all factor orders, including inside parentheses.
- Use colons and balanced, nonempty parentheses. Ignore whitespace. Other characters and empty groups get a syntax hint. An empty answer gets an invitation to enter a form.
- A correct check shows the learner's form and the calculator's standard spelling when they differ. A well-formed wrong answer keeps the answer hidden, describes the value entered when within calculator range, and invites another try.
- A hint names the operation in words without showing the final string. Reveal shows the canonical answer and a one-line derivation. Reviewing a revealed answer can lead straight to the next prompt.

## Change shape

| Dimension | Changed? | Source of truth | Proof |
|---|---:|---|---|
| User-visible behavior | yes | Exercise sequence and prompt rules above | Walk all four prompts using a keyboard |
| Persisted state or schema | no | Page-local attempt | Reload opens the first prompt with a fresh field |
| External or provider-visible behavior | no | Offline calculator model | Practice works from a local file |
| Identifiers, secrets or privacy | no | Learner input lives in the page | No submission or storage of attempts |
| Lifecycle or terminal states | yes | Check, retry, reveal, advance, restart | Try each path and inspect the next prompt |
| Setup, operation or recovery | no | Static browser entry points | Open pages without a server or build |
| Normative contract or decision | yes | Factor-order acceptance and bounded evaluation above | Equivalent inputs pass at every depth |
| Cross-repository dependency | no | This repository | Verify relative links beneath the project path |

## Review visuals

- None.

## Implementation by invariant

1. Share the small number-theory core currently in calculator.js. Keep the calculator's input range, existing encodings, and copy behavior. A bounded reader for practice may reuse the same prime table for implexion. Stop evaluating out-of-range values before multiplication or prime lookup exceeds the supported domain. Set a documented size limit on attempted text and handle oversized or deeply nested input without throwing or hanging.
2. Author each prompt with its anchor, target, hint, and explanation. Derive the canonical answer with the calculator's encoder. Use practice.html and the existing stylesheet. Ship the new page and its scripts in the Pages workflow when the feature is released.
3. Tie checking to an explicit submission. Feedback belongs to the current attempt. Editing clears stale feedback. Moving on clears the field, hint, and solution and places focus at the new prompt. Keep solutions and derivations out of the visual and accessible reading order until check succeeds or the learner reveals them.

## Done when

- For target 6, both `:(:)` and `(:):` succeed. For target 5, the same two forms report six and leave the attempt editable. For target 10, `((:)) :` succeeds. For 11, `(((:)))` succeeds.
- A focused reader test confirms `((:):)` and `(:(:))` both denote 13. An unmatched parenthesis, `()`, invalid characters, empty input, and inputs exceeding the evaluation limits each give actionable feedback without revealing the target.
- Hint on the 10 prompt says “Double the starting value.” Reveal explains that a tic beside the form for five makes ten. From either success or reveal, Next starts 11 with no leftover feedback.
- Finish, restart, copy from the ordinary calculator, and follow the about and rules links. Verify keyboard focus, feedback announcements, and a phone-width screen. Open both the local and project-subpath versions.
- Run the planned pure-function checks with `node --test` and the browser walkthrough above. Update the README with the practice entry point when implemented.

## Risks and unknowns

- Literal string equality would mark sound mathematics wrong. Accept by evaluated value.
- A large form can describe a prime outside the calculator's table. Treat that as a range limitation and distinguish it from incorrect syntax.

## Open questions

- Owner review of the proposed prompt style. Should the first attempt leave the operation to discover, with the hint one action away?
