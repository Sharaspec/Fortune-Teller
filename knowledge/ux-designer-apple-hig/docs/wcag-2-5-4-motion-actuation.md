# WCAG 2.2, Success Criterion 2.5.4 Motion Actuation (Level A)

- **Source:** <https://www.w3.org/WAI/WCAG22/Understanding/motion-actuation.html>
- **Retrieved:** 2026-12-15

## The criterion (quoted)
"Functionality that can be operated by device motion or user motion can also be operated by user interface components and responding to the motion can be disabled to prevent accidental actuation, except when: **Supported Interface** The motion is used to operate functionality through an accessibility supported interface; **Essential** The motion is essential for the function and doing so would invalidate the activity."

## Intent (quoted)
- "functions triggered by moving a device (for example, shaking or tilting) … can also be operated by more conventional user interface components."
- "Some users with disabilities are not able to operate these device sensors … because the device is on a fixed mount (perhaps a wheelchair) or due to motor impairments."
- "some users may accidentally activate sensors due to tremors or other motor impairments. The user must have the ability to turn off motion actuation."

## Examples from the page (quoted)
- "A user can choose an application setting which turns off Shake to Undo and other motion-activated features."
- "After text is input in a field, shaking a device shows a dialog offering users to undo the input. A cancel button next to the text field offers the same functionality."

## Sufficient technique and failure
- **G213:** "Provide conventional controls and an application setting for motion activated input."
- **F106:** "Failure due to inability to deactivate motion actuation."

## What this means for the Stardust Globe
1. The **"Shake or tap"** button (and tapping the globe, and Enter/Space) does exactly what a shake does.
2. **Settings → "Shake to reveal" on/off.** Off means no `devicemotion` listener at all.
3. Shake is never "essential" here, so the exception does not apply to us.
