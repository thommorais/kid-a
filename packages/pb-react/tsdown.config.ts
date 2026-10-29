import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		status: 'src/status.ts',
		'use-connection-status': 'src/use-connection-status.ts',
		'use-live-list': 'src/use-live-list.ts',
		'use-live-record': 'src/use-live-record.ts',
		'use-presence': 'src/use-presence.ts',
		'page-visibility': 'src/page-visibility.ts',
	},
	format: 'esm',
	platform: 'neutral',
	tsconfig: 'tsconfig.lib.json',
	dts: true,
	fixedExtension: false,
})
