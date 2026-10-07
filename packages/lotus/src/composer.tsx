import { Composer as Nude } from '@journ/nude/composer'
import { cn } from './lib/cn'
import { fieldText } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const composerRoot = (className?: string): string =>
	cn(
		'flex items-center gap-2 rounded-full bg-current/10 p-1.5 has-disabled:opacity-50 sm:focus-within:outline-2 sm:focus-within:outline-journ-sky',
		className,
	)

const composerInput = (className?: string): string =>
	cn(
		fieldText,
		'min-w-0 flex-1 bg-transparent px-3 py-1.5 text-base/6 outline-none aria-invalid:text-journ-coral sm:text-sm/6',
		className,
	)

const Root: Styled<'div'> = ({ className, ...props }) => <Nude.Root {...props} className={composerRoot(className)} />

const Input: Styled<'input'> = ({ className, ...props }) => (
	<Nude.Input {...props} className={composerInput(className)} />
)

const Composer: {
	Root: typeof Root
	Input: typeof Input
} = { Root, Input }

export { Composer, composerInput, composerRoot }
