import { defineConfig, mergeConfig } from 'vitest/config'
import shared from '../../vitest.shared.ts'

const config = mergeConfig(
	shared,
	defineConfig({
		test: {
			projects: [
				{
					extends: true,
					test: { name: 'node', environment: 'node', exclude: ['**/node_modules/**', 'src/**/*.test.tsx'] },
				},
				{
					extends: true,
					test: {
						name: 'dom',
						environment: 'happy-dom',
						exclude: ['**/node_modules/**', 'src/**/*.test.ts'],
						setupFiles: ['../../vitest.setup.ts'],
					},
				},
			],
		},
	}),
)

export { config as default }
