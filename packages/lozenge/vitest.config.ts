import { defineConfig, mergeConfig } from 'vitest/config'
import shared from '../../vitest.shared.ts'

const config = mergeConfig(
	shared,
	defineConfig({
		test: {
			environment: 'happy-dom',
			setupFiles: ['../../vitest.setup.ts'],
		},
	}),
)

export { config as default }
