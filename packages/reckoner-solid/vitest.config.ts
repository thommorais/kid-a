import solid from '@solidjs/vite-plugin'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	plugins: [solid()],
	resolve: {
		conditions: ['@journ/source', 'solid', 'browser'],
		dedupe: ['solid-js', '@solidjs/web'],
	},
	test: {
		include: ['src/**/*.test.{ts,tsx}'],
		environment: 'happy-dom',
		restoreMocks: true,
		unstubGlobals: true,
	},
})
