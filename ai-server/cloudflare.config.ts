import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'ai-server',
    compatibilityDate: '2026-12-08',
    entrypoint,
    env: {
      GEMINI_API_KEY: bindings.secret(),
    }
  }
})
