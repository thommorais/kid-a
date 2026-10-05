import '@fontsource/barlow-condensed/500.css'
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/hedvig-letters-sans/400.css'
import { Toast as BloomToast } from '@journ/bloom/toast'
import { Toast as LotusToast } from '@journ/lotus/toast'
import type { ReactNode } from 'react'
import { ThemeToggle as BloomThemeToggle } from '../src/bloom/demos/theme-toggle'
import { ThemeToggle as LotusThemeToggle } from '../src/lotus/demos/theme-toggle'
import '../src/styles.css'

type ProviderProps = { children: ReactNode; globalState: { story: string } }

export const Provider = ({ children, globalState }: ProviderProps) => {
	const bloom = globalState.story.startsWith('bloom')
	const ThemeToggle = bloom ? BloomThemeToggle : LotusThemeToggle
	const Toast = bloom ? BloomToast : LotusToast

	return (
		<>
			<ThemeToggle />
			{children}
			<Toast.Provider />
		</>
	)
}
