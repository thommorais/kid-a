import type { ReactNode } from 'react'
import { PhoneMock as Nude } from '@journ/nude/phone-mock'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { surfaceFill } from './lib/theme'
import { mutedText } from './lib/text-styles'
const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>): ReactNode => (
	<Nude.Root
		{...props}
		className={cn(
			'relative mx-auto flex w-full max-w-xs flex-col gap-4 before:pointer-events-none before:absolute before:top-3 before:left-1/2 before:z-10 before:h-5 before:w-20 before:-translate-x-1/2 before:rounded-full before:bg-journ-ink before:outline before:outline-current/15',
			className,
		)}
	/>
)
const Screen = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Screen>): ReactNode => (
	<Nude.Screen
		{...props}
		className={cn(
			surfaceFill,
			'scrollbar-journ relative aspect-[9/19.5] overflow-auto overscroll-contain rounded-4xl border-8 border-journ-ink pt-10 pb-6 outline outline-current/25',
			className,
		)}
	/>
)
const Controls = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Controls>): ReactNode => (
	<Nude.Controls {...props} className={cn('flex items-center justify-center gap-2', className)} />
)
const Caption = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Caption>): ReactNode => (
	<Nude.Caption {...props} className={cn(mutedText, 'text-center', className)} />
)
const PhoneMock: { Root: typeof Root; Screen: typeof Screen; Controls: typeof Controls; Caption: typeof Caption } = {
	Root,
	Screen,
	Controls,
	Caption,
}
export { PhoneMock }
