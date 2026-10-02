import '@fontsource/barlow-condensed/500.css'
import '@fontsource/barlow-condensed/600.css'
import { Toast } from '@journ/lotus/toast'
import type { ReactNode } from 'react'
import { ThemeToggle } from '../src/lotus/demos/theme-toggle'
import '../src/lotus/styles.css'

export const Provider = ({ children }: { children: ReactNode }) => (
	<>
		<ThemeToggle />
		{children}
		<Toast.Provider />
	</>
)
