$ cd packages/core && npm run build

> ai-ax@0.8.0 build
> tsdown --config ../../tsdown.config.ts && rm -f dist/*-*.d.ts

ℹ tsdown v0.22.14 powered by rolldown v1.2.4
ℹ config file: /workspaces/_glre/projects/ai-ax/tsdown.config.ts 
ℹ entry: src/index.ts, src/client.ts, src/const.ts, src/hono.ts, src/react.ts, src/server.ts, src/types.ts, src/client/ui/index.ts, src/hono/r2/index.ts, src/hono/d1/index.ts
ℹ tsconfig: tsconfig.json

 WARN  `deps.skipNodeModulesBundle` is deprecated. Use `deps.neverBundle: true` instead.

ℹ Build start

 WARN  TypeScript 7.0 does not yet have a stable API and is experimental. Some options will be unavailable.

ℹ Emit types with typescript@7.0.2

 ERROR  Error: Build failed with 3 errors:

[plugin tsdown:css-guard] /workspaces/_glre/projects/ai-ax/packages/core/src/client/ui/gesture/over/over.css
Error: CSS file "/workspaces/_glre/projects/ai-ax/packages/core/src/client/ui/gesture/over/over.css" was encountered but `@tsdown/css` is not installed. Please install it: `npm install @tsdown/css`
    at TransformPluginContextImpl.handler (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/tsdown@0.22.14_tsx@4.23.12_typescript@7.0.2/node_modules/tsdown/dist/build-D_enfyvD.mjs:658:11)
    at plugin (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/bindingify-input-options-C-Zsy1EG.mjs:1537:30)
    at file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/bindingify-input-options-C-Zsy1EG.mjs:1928:21
    at plugin.<computed> (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/bindingify-input-options-C-Zsy1EG.mjs:2125:18)
[plugin tsdown:css-guard] /workspaces/_glre/projects/ai-ax/packages/core/src/client/ui/gesture/drag/ghost.css
Error: CSS file "/workspaces/_glre/projects/ai-ax/packages/core/src/client/ui/gesture/drag/ghost.css" was encountered but `@tsdown/css` is not installed. Please install it: `npm install @tsdown/css`
    at TransformPluginContextImpl.handler (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/tsdown@0.22.14_tsx@4.23.12_typescript@7.0.2/node_modules/tsdown/dist/build-D_enfyvD.mjs:658:11)
    at plugin (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/bindingify-input-options-C-Zsy1EG.mjs:1537:30)
    at file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/bindingify-input-options-C-Zsy1EG.mjs:1928:21
    at plugin.<computed> (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/bindingify-input-options-C-Zsy1EG.mjs:2125:18)
[plugin tsdown:css-guard] /workspaces/_glre/projects/ai-ax/packages/core/src/client/ui/gesture/drag/grab.css
Error: CSS file "/workspaces/_glre/projects/ai-ax/packages/core/src/client/ui/gesture/drag/grab.css" was encountered but `@tsdown/css` is not installed. Please install it: `npm install @tsdown/css`
    at TransformPluginContextImpl.handler (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/tsdown@0.22.14_tsx@4.23.12_typescript@7.0.2/node_modules/tsdown/dist/build-D_enfyvD.mjs:658:11)
    at plugin (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/bindingify-input-options-C-Zsy1EG.mjs:1537:30)
    at file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/bindingify-input-options-C-Zsy1EG.mjs:1928:21
    at plugin.<computed> (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/bindingify-input-options-C-Zsy1EG.mjs:2125:18)
    at aggregateBindingErrorsIntoJsError (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/error-CVc7IgvG.mjs:48:18)
    at unwrapBindingResult (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/error-CVc7IgvG.mjs:18:128)
    at #build (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/shared/rolldown-DiYVDns9.mjs:132:34)
    at async build (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/rolldown@1.2.4/node_modules/rolldown/dist/index.mjs:48:22)
    at async Promise.all (index 0)
    at async buildSingle (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/tsdown@0.22.14_tsx@4.23.12_typescript@7.0.2/node_modules/tsdown/dist/build-D_enfyvD.mjs:806:19)
    at async Promise.all (index 0)
    at async buildWithConfigs (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/tsdown@0.22.14_tsx@4.23.12_typescript@7.0.2/node_modules/tsdown/dist/build-D_enfyvD.mjs:762:18)
    at async CAC.<anonymous> (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/tsdown@0.22.14_tsx@4.23.12_typescript@7.0.2/node_modules/tsdown/dist/run.mjs:21:2)
    at async runCLI (file:///workspaces/_glre/projects/ai-ax/node_modules/.pnpm/tsdown@0.22.14_tsx@4.23.12_typescript@7.0.2/node_modules/tsdown/dist/run.mjs:45:3)

npm error Lifecycle script `build` failed with error:
npm error code 1
npm error path /workspaces/_glre/projects/ai-ax/packages/core
npm error workspace ai-ax@0.8.0
npm error location /workspaces/_glre/projects/ai-ax/packages/core
npm error command failed
npm error command sh -c tsdown --config ../../tsdown.config.ts && rm -f dist/*-*.d.ts
[ELIFECYCLE] Command failed with exit code 1.
