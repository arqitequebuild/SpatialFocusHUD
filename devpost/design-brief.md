---
status: approved
---

# Design brief: Spatial Focus HUD

<!-- Filled in by plan-lens from the learner's interview. Use the learner's words. Mark any value they didn't choose as (default). -->

## The one spatial moment
You are sitting at a desk, eyes on the work. A single ring sits at the bottom center of the glasses, a calm anchor only you can see. It waits as a faint outline, fills and pulses through a short focus session, then flashes and leaves for a few seconds.

## Why it belongs on glasses
- Uses: leaves your body free
- Why it's better than the phone or laptop version: Your eyes stay on the desk task. You do not pick up a phone or look at a laptop clock. One pinch on the ring starts or cancels the session, and the rest of the time your hands stay on the work.

## Product or overlay
- Type: product: the virtual ring is the experience
- What the real version would sense: nothing
- Stand-in for the preview: none needed. A mouse click on the ring stands in for a hand pinch.

## Where things live
- Where the user is looking during the main task: at the desk work (a monitor or their hands). The ring stays out of that central focus. About the top 80% of the view stays clear.
- Ring: head-locked, so it follows the head and stays parked at the bottom edge of the visible window no matter where you look. Horizontally centered, about 10 to 15 degrees below the center line. Distance from the head: 100 cm (default). Outer diameter: 12 cm (default), a ring rather than a filled disc, so the center stays open.

## Hands and input
- Start: pinch the ring. In the preview, click the ring. It fills with a soft cyan and pulses.
- Cancel: pinch the ring again before 15 seconds are up. In the preview, click the pulsing ring. It returns to the faint outline and the 15-second timer resets to zero.
- The ring is the only interactive object. The rest of the space does not respond, so a click off the ring does nothing.
- Targets are big and highlight when aimed at.
- Voice (if any) and the button that does the same job: none

## When things show
- Idle / Ready: from the moment the Lens starts, and again after a cancel or after the completed ring returns. A faint, thin outline with a very slow, subtle breathing pulse. No text.
- Active / Focusing: after a pinch on the idle ring, for 15 seconds. The ring fills with a soft, solid cyan and pulses at a steady, slightly faster rhythm.
- Complete: when those 15 seconds finish, the ring stops pulsing, gives a quick, gentle flash of white, and fades out completely for 5 seconds. It is invisible during those 5 seconds, then returns to Idle.
- A pinch during Active never waits for Complete. The ring goes straight back to Idle and the timer starts over.
- If something needs attention out of view: none. The ring is head-locked, so it stays in the same spot in the window.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. When the Lens starts, a faint, thin ring outline sits at the bottom center of the preview.
2. Clicking directly on that ring fills it with a soft cyan and it begins pulsing steadily.
3. After 15 seconds of pulsing, the ring flashes white and completely fades out of view.
4. Five seconds after it fades out, the ring returns to the faint outline.
5. Clicking the pulsing ring before 15 seconds are up drops it immediately back to the faint outline and resets the timer, so the next click starts a fresh 15 seconds.

## Out of scope
- No text, numbers, task names, or extra panels.
- No second gesture, voice command, or click on empty space.
- No head-movement trigger.
- No timer longer than 15 seconds in this version.
- No memory of a session after the Lens restarts.
- No heavy models, particles, or complex shaders. One simple ring and a simple material, so the preview stays smooth on a laptop with integrated graphics.

## Risks and open questions
- The ring is head-locked and parked on the window. It follows the face instead of sitting in the room above the desk. That was a deliberate choice so you never hunt for it. Comfort over a long wear, and whether the bottom edge still feels in the way, can only be known on glasses.
- Pinching it means reaching to a target that moves with the head. Whether that stays comfortable is unproven.
- Idle and canceled look the same: the faint breathing outline. Nothing separate shows that a session was stopped.
- The 15-second length is for the demo, so Idle, Active, and Complete all fit in a short video. A real focus length was not chosen.
- Fading out uses the additive display: black is invisible. The cyan and the white flash have to stay light enough to see.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
