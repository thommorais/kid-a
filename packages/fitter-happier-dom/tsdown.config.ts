import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		keybindings: 'src/keybindings.ts',
		'idle-queue': 'src/idle-queue/index.ts',
		'page-visibility': 'src/page-visibility.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
