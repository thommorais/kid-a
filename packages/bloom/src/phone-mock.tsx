import type { ReactNode } from 'react'
import { PhoneMock as Nude } from '@journ/nude/phone-mock'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { surface } from './lib/theme'
import { mutedText } from './lib/text-styles'
const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>): ReactNode => (
	<Nude.Root {...props} className={cn('relative mx-auto flex w-full max-w-sm flex-col gap-3', className)} />
)
const Screen = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Screen>): ReactNode => (
	<Nude.Screen
		{...props}
		className={cn(surface, 'scrollbar-bloom aspect-[9/19.5] overflow-auto rounded-3xl border-8', className)}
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
