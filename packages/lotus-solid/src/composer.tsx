import { Composer as Nude } from '@journ/nude-solid/composer'
import { cn } from './lib/cn.js'
import type { JSX } from '@solidjs/web'
import { styledPart } from './lib/styled-part.jsx'
import { fieldText } from './lib/text-styles.js'

const composerRoot = (classes?: JSX.ClassValue): string =>
	cn(
		'flex items-center gap-2 rounded-full bg-current/10 p-1.5 has-disabled:opacity-50 sm:focus-within:outline-2 sm:focus-within:outline-journ-focus',
		classes,
	)
const composerInput = (classes?: JSX.ClassValue): string =>
	cn(
		fieldText,
		'min-w-0 flex-1 bg-transparent px-3 py-1.5 text-base/6 outline-none aria-invalid:text-journ-coral sm:text-sm/6',
		classes,
	)
const Root = styledPart<'div'>(Nude.Root, props => composerRoot(props.class))
const Input = styledPart<'input'>(Nude.Input, props => composerInput(props.class))
const Composer = { Root, Input }

export { Composer, composerRoot, composerInput }
