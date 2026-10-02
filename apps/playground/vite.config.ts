import tailwindcss from '@tailwindcss/vite'
import { defaultClientConditions, defineConfig } from 'vite'

export default defineConfig({
	plugins: [tailwindcss()],
	resolve: {
		conditions: ['@journ/source', ...defaultClientConditions],
	},
})
