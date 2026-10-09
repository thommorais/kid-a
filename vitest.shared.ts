import { defineConfig } from 'vitest/config'

export const sourceCondition = '@journ/source'

export default defineConfig({
	resolve: {
		conditions: [sourceCondition],
	},
	ssr: {
		resolve: {
			conditions: [sourceCondition],
		},
	},
	test: {
		include: ['src/**/*.test.{ts,tsx}'],
		passWithNoTests: true,
		isolate: false,
		restoreMocks: true,
		unstubGlobals: true,
	},
})
