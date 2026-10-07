import { Page as Nude } from '@journ/nude/page'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { tv } from './lib/tv'
import { canvasTone, inkTone, pageTints, type PageTint } from './lib/tones'
import type { Styled } from '@journ/nude/styled'

const pageRoot = tv({
	base: 'min-h-dvh w-full',
	variants: {
		tone: {
			canvas: canvasTone,
			ink: inkTone,
			indigo: pageTints.indigo,
			mint: pageTints.mint,
			sky: pageTints.sky,
			yellow: pageTints.yellow,
			coral: pageTints.coral,
		},
	},
	defaultVariants: { tone: 'canvas' },
})

type PageTone = 'canvas' | 'ink' | PageTint

type RootProps = ComponentPropsWithRef<'div'> & { tone?: PageTone }

const Root = ({ tone, className, ...props }: RootProps): JSX.Element => (
	<Nude.Root {...props} className={pageRoot({ tone, class: className })} />
)

const Content: Styled<'main'> = ({ className, ...props }) => (
	<Nude.Content
		{...props}
		className={cn(
			'mx-auto flex min-h-dvh w-full max-w-sm flex-col gap-4 px-4 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]',
			className,
		)}
	/>
)

const Footer: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Footer {...props} className={cn('sticky bottom-4 mt-auto', className)} />
)

const Page: {
	Root: typeof Root
	Content: typeof Content
	Footer: typeof Footer
} = { Root, Content, Footer }

export { Page }
export type { RootProps as PageProps }
