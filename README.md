# Inside the Agent

A cozy, interactive picture-tour of four layers: the language model, the agent, the harness, and the software factory.

You start inside a brain in a jar. **Zoom out** and that jar is the head of a robot at a desk. Zoom out again and the desk is one desk in an office. Zoom out once more and the office is the Build station on a factory line you design.

Nothing here calls a model. There is no backend, no account, and no API key. Every probability, tool result, and factory run is scripted in the browser so the lesson is free to host.

## The four rooms

1. **The LLM** reads one tape and stamps the next word. A temperature slider reshapes a fixed distribution (`p^(1/T)`, then normalized). Calm almost always picks the favorite. Wild lets Kyoto, Osaka, or even `22` through. The jar does not remember and it has no hands.
2. **The agent** is that same model in a loop. Each turn it reads the desk, answers, or writes a tool call. Something outside the jar runs the tool and drops the raw result back on the desk. A side panel shows the message list the model actually sees. If it is not on the desk, the agent does not know it, and it will not invent a tool it was not given.
3. **The harness** is the room around the desk: the rulebook, skill manuals, a memory clerk, a pegboard of tools, an approval stamp, a budget, and a context tray. Flip those parts and replay one request. Shrink the tray and yesterday’s warning gets folded out of the summary. Remove the clerk and unlock `deploy_prod`, and the same brain ships without asking. A locked tool is a fixture. A sentence in the prompt is only a sign on the wall.
4. **The software factory** is the current idea of the term: an automation loop that orchestrates agents through an engineer-designed blueprint, so the software can get better over time. You are the process engineer. Stations run Triage, Spec, Approve plan, Build, Verify, Ship, and Release. Contracts demand acceptance criteria and test evidence. Verify boots a production-like sandbox and stops the line when a thread breaks (Toyoda’s loom). People stand only at the expensive gates: approve the plan, and approve the release. Run a batch, see what escapes, press Learn, and run it again.

The picture of a factory follows [Warp’s software factory](https://www.warp.dev/blog/program-software-factory-as-code), [The New Stack on process engineers](https://thenewstack.io/engineers-become-process-engineers/), and [Devfab’s definition](https://devfab.ai/blog/what-is-an-ai-software-factory). This app is a toy model of that idea, not those products.

## Run it locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (it uses port 4731).

```bash
npm run check   # scripted sampling, harness, and factory rules
npm run build   # static site in dist/
npm run preview # serve that build
```

Scroll or pinch to pull the camera in and out. Arrows step through the captions, Z zooms out, + zooms in, and 1–4 jump to a level. On a phone, the scene scales down, the controls stay tappable, and level 4 station names are listed in readable type under the picture.

## Deploy it for free

The build is a static `dist/` folder. `vite.config.ts` sets `base: './'`, so assets work on a project subdomain, a user site, or a nested path.

### GitHub Pages

- In the repo settings, set Pages to deploy from a GitHub Action, or push `dist/` with any static Pages action.
- Build command: `npm run build`
- Publish the `dist` directory.
- No environment variables.

### Vercel

- Import the repository.
- Framework preset: Vite.
- Build command: `npm run build`
- Output directory: `dist`
- No environment variables.

### Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- No environment variables.

## What is scripted on purpose

- Next-word candidates are written by hand. Temperature is real math on those odds, and each stamp is a random draw, so two runs at the same temperature can differ.
- Agent tool results are fixed printouts, including the Tokyo weather slip.
- Harness outcomes are a small decision table: what the brain can still read, whether the dangerous tool is unlocked, and whether a person is holding the stamp.
- The factory batch is five tickets with known defects. Contracts, the sandbox, and the two human gates catch them at different stations. Learn turns on the checks the last batch showed you were missing.
