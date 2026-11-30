# Inside the Agent

A cozy, interactive picture-tour of four layers: the language model, the agent, the harness, and the software factory.

Live: [https://awesomejerry.github.io/inside-the-agent/](https://awesomejerry.github.io/inside-the-agent/) · [繁體中文](https://awesomejerry.github.io/inside-the-agent/?lang=zh-TW)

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

The build is a static `dist/` folder. `vite.config.ts` sets `base: '/inside-the-agent/'` so fonts, scripts, and `?lang=zh-TW` resolve on the GitHub Pages project site.

### GitHub Pages

Pushes to `main` run `.github/workflows/pages.yml`: `npm ci`, `npm run check`, `npm run build`, then deploy `dist/` with the Pages actions.

- Live site: https://awesomejerry.github.io/inside-the-agent/
- 繁體中文: https://awesomejerry.github.io/inside-the-agent/?lang=zh-TW
- Pages source must be **GitHub Actions** (Settings → Pages → Build and deployment → Source).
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

The header has an **EN / 繁中** switch. A link with `?lang=zh-TW` opens in Traditional Chinese. The choice is remembered in the browser. Chinese text uses a subset of [Cubic 11](https://github.com/ACh-K/Cubic-11) (OFL), with Noto Sans TC or the system font if a character is missing.

## 繁體中文

這是一趟溫暖的圖解，四層：LLM（語言模型）、agent（AI 代理）、harness（把模型包起來的那層工作環境）、軟體工廠。

線上版：[https://awesomejerry.github.io/inside-the-agent/](https://awesomejerry.github.io/inside-the-agent/) · [繁體中文](https://awesomejerry.github.io/inside-the-agent/?lang=zh-TW)

你從罐子裡的腦子開始。**拉遠**，那個罐子是桌前機器人的頭。再拉遠，桌子是辦公室裡的一張桌子。再拉遠，辦公室是你排的產線上的建置站。

這裡不會真的去叫模型。沒有後端、沒有帳號、沒有 API 金鑰。機率、工具結果、工廠的一批工作，都寫在瀏覽器裡，所以這堂課可以免費放上網。

### 四個房間

1. **LLM** 讀一條紙帶，蓋下一個詞。溫度滑桿改的是一組寫死的機率（`p^(1/T)` 再正規化）。冷靜時，幾乎總是蓋最熱門的那個。很熱時，京都、大阪，甚至 `22`，都可能出現。罐子不記得事情，也沒有手。
2. **agent** 其實就是同一個模型加上一個迴圈。每一輪它讀桌子、回答，或寫一張 tool call（工具呼叫）。罐子外面的東西跑工具，再把原始結果放回桌上。側邊欄是模型真正看到的訊息。沒在桌上的事，agent 就不知道，它也不會發明沒給它的工具。
3. **harness** 是桌子外面的房間：規矩、技能手冊、記憶書記、工具釘板、核准印章、預算、context 托盤。翻這些零件，再播同一個請求。縮小托盤，昨天的警告會在摘要裡被摺掉。拿掉書記並解鎖 `deploy_prod`，同一個腦子就不問就部署。上鎖的工具是釘死的。prompt 裡的一句話，只是牆上的告示。
4. **軟體工廠** 是這個詞現在的意思：一條自動化迴圈，讓 agent 走工程師排好的藍圖，軟體才有機會一圈比一圈好。你是流程工程師。站點是分診、規格、核准計畫、建置、驗證、出貨、發布。合約要有驗收條件跟測試證據。驗證站啟動像正式環境的沙盒，線斷了就停（豐田的織布機）。人只站在出錯很貴的關卡：核准計畫，還有核准發布。跑一批，看什麼漏出去，按「學到了」，再跑一次。

工廠的圖像參考 [Warp 的軟體工廠](https://www.warp.dev/blog/program-software-factory-as-code)、[The New Stack 談流程工程師](https://thenewstack.io/engineers-become-process-engineers/)，還有 [Devfab 的定義](https://devfab.ai/blog/what-is-an-ai-software-factory)。這個程式是那個想法的玩具，不是那些產品。

### 在本機跑

```bash
npm install
npm run dev
```

打開 Vite 印出的網址（它用 4731 port）。網址加上 `?lang=zh-TW` 就直接開繁體中文。

```bash
npm run check   # 語系鍵要對得起來，還有抽樣、harness、工廠的規則
npm run build   # 靜態網站在 dist/
npm run preview # 把那個建置結果開起來
```

捲動或雙指縮放可以拉鏡頭。方向鍵換說明，Z 拉遠，+ 拉近，1 到 4 跳關。手機上畫面會縮小，按鈕還是點得到，第 4 關的站名會用看得清的字列在圖下面。

中文用 [俐方體 11 號](https://github.com/ACh-K/Cubic-11) 的子集（OFL 授權，見 `src/fonts/OFL.txt`）。缺字時改用 Noto Sans TC 或系統字。

### 免費部署

建置結果是一個靜態的 `dist/` 資料夾。`vite.config.ts` 的 `base` 是 `/inside-the-agent/`，字型、腳本和 `?lang=zh-TW` 才會在 GitHub Pages 的專案網址上找得到。

- GitHub Pages：推上 `main` 會跑 `.github/workflows/pages.yml`（`npm ci`、`npm run check`、`npm run build`，再把 `dist/` 部署出去）。線上版是 https://awesomejerry.github.io/inside-the-agent/ ，繁體中文是 https://awesomejerry.github.io/inside-the-agent/?lang=zh-TW 。Pages 的來源要選 **GitHub Actions**。不用環境變數。
- Vercel：框架選 Vite，建置指令 `npm run build`，輸出 `dist`。不用環境變數。
- Cloudflare Pages：建置指令 `npm run build`，輸出 `dist`。不用環境變數。

### 故意寫死的部分

- 下一個詞的候選是手寫的。溫度是那些機率上的真數學，每一次蓋章是隨機抽的，所以同樣的溫度跑兩次可能不一樣。繁體中文有自己的詞表，例如「日本的首都是」後面是東京、京都、大阪，字跟字之間不加空格。
- agent 的工具結果是固定的列印，包括東京天氣那張字條。
- harness 的結果是一張小表：腦子還讀得到什麼、危險工具有沒有解鎖、有沒有人拿著印章。
- 工廠的一批是五張單，缺陷是已知的。合約、沙盒、兩個人的關卡，會在不同的站攔下它們。「學到了」會打開上一批告訴你缺的檢查。

## What is scripted on purpose

- Next-word candidates are written by hand. Temperature is real math on those odds, and each stamp is a random draw, so two runs at the same temperature can differ.
- Agent tool results are fixed printouts, including the Tokyo weather slip.
- Harness outcomes are a small decision table: what the brain can still read, whether the dangerous tool is unlocked, and whether a person is holding the stamp.
- The factory batch is five tickets with known defects. Contracts, the sandbox, and the two human gates catch them at different stations. Learn turns on the checks the last batch showed you were missing.
