import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: ['src/index.ts', 'src/rules.ts'],
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
