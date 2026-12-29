import { defineConfig, mergeConfig } from 'vitest/config'
import shared from '../../vitest.shared.ts'

export default mergeConfig(
	shared,
	defineConfig({
		test: {
			environment: 'happy-dom',
			setupFiles: ['../../vitest.setup.ts', 'src/test-setup.ts'],
		},
	}),
)
