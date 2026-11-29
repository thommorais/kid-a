import { defineConfig, mergeConfig } from 'vitest/config'
import shared from '../../vitest.shared.ts'

export default mergeConfig(
	shared,
	defineConfig({
		test: {
			environment: 'happy-dom',
			// SubmitButton imports animation modules that other suites mock.
			isolate: true,
			setupFiles: ['../../vitest.setup.ts', 'src/test-setup.ts'],
		},
	}),
)
