# UNIT-01

`UNIT-01.jsx` is a single-file React robot artifact for Hartley LeRoy's portfolio.
The current app uses it to render an open-floor multi-agent scene: several talkable
animatronic agents drifting in one above-the-fold space, with visible relay traffic,
a simple circuit breaker, local conversation history per agent, and live LLM transport.

## What It Includes

- Self-contained JSX component with no required props
- Animated SVG robot built from plain SVG shapes
- Friendlier pearlescent palette with a torso shell that wraps up around the head for a more ovular silhouette
- Kawaii-leaning proportions with a larger head and soft shell forms
- Simplified graphic eyes with a single highlight per eye
- Eye glow tracks the user's pointer when available
- Optional `requestReply` prop so you can swap in your own backend or orchestrator
- Optional `avatar` prop so each agent can restyle its shell, eyes, accents, and UI palette
- Avatar variants can also control the visible body shell that wraps behind the head
- Body shell props such as `bodyFill`, `bodyStroke`, `bodyCy`, `bodyRx`, and `bodyRy` are overridable too
- Character-first UI with a single shared user console for the multi-agent floor
- Open-floor layout is tuned to stay within a single viewport without page scroll
- In-memory conversation state only
- No API key in code; auth is expected to be injected by the host environment
- `src/App.jsx` now demonstrates an above-the-fold open-floor network with visible relay activity and one shared user composer

## Usage

Import `UNIT-01.jsx` into any React view and render the default export:

```jsx
import Unit01Hero from "./UNIT-01.jsx";

export default function App() {
  return <Unit01Hero />;
}
```

For the current app, see `src/App.jsx` for the above-the-fold open-floor network.

## Avatar Design Props

`UNIT-01.jsx` now accepts an `avatar` prop for visual overrides. This lets the same
component render distinct agent avatars in the shared room, including both palette and
basic geometry changes.

Example:

```jsx
<Unit01Hero
  avatar={{
    accent: "#8ab8ff",
    headFill: "#f4f8ff",
    headRx: 66,
    headRy: 78,
    irisOuter: "#8ab8ff",
    irisInner: "#628cff",
    eyeTilt: 2,
  }}
/>
```

## Wiring A Real Backend

You can keep the default direct Anthropic call, or inject your own reply transport:

```jsx
import Unit01Hero from "./UNIT-01.jsx";

async function requestReply({ input, messages }) {
  const response = await fetch("/api/unit-01", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input, messages }),
  });

  if (!response.ok) {
    throw new Error("Backend request failed");
  }

  const data = await response.json();
  return data.reply;
}

export default function App() {
  return <Unit01Hero requestReply={requestReply} />;
}
```

The custom `requestReply` function receives:

- `input`: current user message string
- `messages`: full in-memory conversation history
- `systemPrompt`: current persona prompt
- `model`: selected model name
- `maxTokens`: selected token budget

It can return either:

- a reply string
- an object like `{ reply, messages }` if your backend wants to control the full message list

## Local Preview

This workspace now includes a minimal Vite app for previewing the artifact directly:

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Environment

A local `.env` file is included with:

```bash
ANTHROPIC_API_KEY=
```

Fill that in for server-side wiring only. Do not expose the Anthropic key directly to the browser-side Vite client.

## Local LLM Connectivity

The current local app is now wired like this:

- Browser UI calls `/api/unit-01`
- Vite dev server handles `/api/unit-01` on the server side
- That server-side route reads `ANTHROPIC_API_KEY` from `.env`
- The route calls Anthropic and returns `{ reply }` to the React app

To use it locally:

```bash
npm run dev
```

Then open the local Vite URL and talk to the robot.

Important: this API route exists in Vite dev only. If you later want production hosting, the same `requestReply` pattern can point at a real server route, serverless function, or agent backend.

## Automated Test

Run the smoke test with:

```bash
npm test
```

## Notes

- Multiple instances are safe because the component has no singleton state or global IDs.
- The speech bubble remounts on each reply so the entry animation replays.
- If the API request fails, the robot falls back to `"Signal interference. Try again."`

## Testing

See `UNIT-01.test-plan.md` for a manual verification checklist that maps directly to the
phase definition of done.
# eve
