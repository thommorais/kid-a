import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		'idle-queue': 'src/idle-queue/index.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
