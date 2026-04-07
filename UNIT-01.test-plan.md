# UNIT-01 Test Plan

Manual verification plan for the standalone `UNIT-01.jsx` artifact.

## Multi-Agent Stage

- Load the current app and confirm multiple robot agents appear inside one shared room.
- Confirm each agent has its own name, role label, speech bubble, and input.
- Confirm you can submit a prompt to one agent without affecting the others' conversation state.
- Confirm the layout feels like a single animatronic control room rather than separate disconnected cards.
- Confirm visible relay/bus UI appears between the agents.
- Confirm the room shows a circuit breaker panel with open/closed state.
- Confirm relay log entries update when an agent is prompted and replies.

## Visual Checks

- Confirm the robot now reads as a softer, more EVE-like oval overall rather than a harsh stacked shape.
- Confirm the body sits visually behind the head and extends upward enough to support that overall oval silhouette.
- Confirm the old floating oval detail is gone.
- Confirm the large body oval is gone and the body is defined primarily by the plated chest forms.
- Confirm the ant-like top ear shapes are gone and replaced by softer cheek-fin shapes.
- Confirm the head is larger, rounder, and cuter relative to the body.
- Confirm the body now has a simple rounded futuristic chest shell.
- Confirm the eyes are large inward-tilted black ovals with teal glow and white glints.
- Confirm the enlarged glints and softer eye angle make the face feel more kawaii than insect-like.
- Move the mouse around and confirm the glowing eye focus subtly follows the pointer when available.
- Confirm there is no antenna and no white seam line across the center.
- Confirm the lighter palette feels friendlier and less ghostly while the robot still has subtle lower-body depth.

## Idle State

- Load the component and verify the robot gently bobs.
- Wait through at least one blink cycle and confirm both eyes collapse naturally together.
- Confirm the silhouette remains clean without extra facial seam details.

## Thinking State

- Type a prompt and submit it.
- While the network request is in flight, verify the robot enters `thinking`.
- Confirm the body tilts side-to-side and the eyes squint instead of blinking.
- Confirm the input and button are disabled during the request.

## Talking State

- When a reply arrives, confirm the speech bubble text changes and animates in again.
- Confirm the robot enters `talking`.
- Confirm the eyes look slightly wider than idle and the head gets a subtle active glow.
- Confirm the robot returns to `idle` automatically after the talking timeout.

## Input Behavior

- Confirm pressing `Enter` submits the current input.
- Confirm clicking `SEND` submits the current input.
- Confirm empty or whitespace-only input does nothing.

## API / Persona

- Confirm requests are sent to `https://api.anthropic.com/v1/messages`.
- Confirm no API key is hardcoded in the component.
- Confirm responses stay in the UNIT-01 voice and remain 2-3 short sentences.
- Confirm the full in-memory message history is sent on each request.

## Failure Handling

- Simulate a failed API request.
- Confirm the speech bubble shows `Signal interference. Try again.`
- Confirm the robot returns to `idle`.
