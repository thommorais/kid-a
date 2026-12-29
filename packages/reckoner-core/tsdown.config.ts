import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: ['src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'],
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	unbundle: true,
	dts: true,
	fixedExtension: false,
})
