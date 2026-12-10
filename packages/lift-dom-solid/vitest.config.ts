import { defineConfig } from 'vitest/config'

export default defineConfig({
	resolve: { conditions: ['@journ/source', 'browser'], dedupe: ['solid-js'] },
	test: { environment: 'happy-dom', restoreMocks: true, unstubGlobals: true },
})
