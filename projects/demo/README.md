# demo — マルバツゲーム vs Claude

ai-ax の設計を最小の app で検証する demo。人間は盤面を click して ○ を置き (UI/UX)、Claude は MCP tool の place_mark で × を置く (AI/AX)。どちらも同じ action に合流し、盤面は yjs で realtime 同期される。

- app の全体は src/client.tsx の 1 file。`x(params, config)` の宣言、盤面の action、chat、UI が 1 枚に収まる
- worker は src/index.tsx の `hono(ai)` と `/api/v1/me` だけで構成され、`Server` を subclass して `ai` を渡す `PartyServer` を export する
- 認可は `own: ({ sub }) => sub`。room = 認証した本人の sub であり、他人の対局には websocket でも MCP でも到達できない
- lobby を設定していないため、websocket / MCP / LLM の全経路が認証必須
- get_tree は ai-ax の built-in。config.tree の文言が tool の説明になる

## setup

`.dev.vars` に以下を設定する。

```
AUTH_URL = "http://localhost:5173/api/auth"
AUTH_SECRET = "openssl rand -base64 32 の出力"
GOOGLE_CLIENT_ID = "xxxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET = "GOCSPX-xxxx"
ANTHROPIC_API_KEY = "sk-ant-xxxx"
```

```sh
pnpm install
npx wrangler d1 create my-d1-demo   # 出力の database_id を wrangler.jsonc へ
pnpm migrate
pnpm dev
```

## 遊びかた

1. Google でログインすると自分の room の盤面が開く
2. マスを click して ○ を置くと、そのまま Claude へ手番が渡る
3. Claude が get_tree で盤面を観測し place_mark で × を置く (chat 欄から自由に話しかけることもできる)
4. 別 tab で同じ URL を開くと、Claude の手も自分の手も realtime に同期されている
