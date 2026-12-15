# Apple HIG: motion and accessibility

- **Sources:**
  - <https://developer.apple.com/design/human-interface-guidelines/motion>
  - <https://developer.apple.com/design/human-interface-guidelines/accessibility>
- **Retrieved:** 2026-12-15

## Motion (quoted)
- "**Add motion purposefully, supporting the experience without overshadowing it.**"
- "**Make motion optional.** Not everyone can or wants to experience the motion in your app or game, so it's essential to avoid using it as the only way to communicate important information. … supplement visual feedback by also using alternatives like haptics and audio."
- "**Aim for brevity and precision in feedback animations.**"
- "**In apps, generally avoid adding motion to UI interactions that occur frequently.**" → Done/Skip on quest cards get a tiny check, not a celebration.
- "**Let people cancel motion.** As much as possible, don't make people wait for an animation to complete before they can do anything, especially if they have to experience the animation more than once." → Tapping again during the swirl skips straight to the answer.

## Accessibility (quoted)
- Touch targets: iOS "Default control size 44x44 pt, Minimum control size 28x28 pt"; "add about 12 points of padding around elements that include a bezel."
- Larger text: "Ideally, give people the option to enlarge text by at least 200 percent."
- Contrast (WCAG AA values used by Accessibility Inspector): 4.5:1 up to 17 pt; 3:1 at 18 pt or bold.
- Reduce Motion: "ensure your app or game responds by reducing automatic and repetitive animations, including zooming, scaling, and peripheral motion", for example "Replacing transitions in x-, y-, and z-axes with fades to avoid motion."
- "**Be cautious with fast-moving and blinking animations.** … can be distracting, cause dizziness, and in some cases even result in epileptic episodes."

## Applied
- Every reveal works with motion off (fade, 200 ms) and is announced in text (live region), so motion never carries the only signal.
- The swirl can be skipped; there's no forced waiting.
- 44 px targets, 200% text, AA contrast are **acceptance criteria** in every spec.
