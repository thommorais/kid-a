import { Page as Nude } from '@journ/nude-solid/page'
import { cn } from './lib/cn.js'
import { styledPart, type StyledPartProps } from './lib/styled-part.jsx'
import { canvasTone, inkTone, solidTones } from './lib/tones.js'
import { tv } from './lib/tv.js'

type PageTone = 'canvas' | 'ink' | 'indigo' | 'mint' | 'sky' | 'yellow' | 'coral'
const pageRoot = tv({
	base: 'min-h-dvh w-full',
	variants: {
		tone: {
			canvas: canvasTone,
			ink: inkTone,
			indigo: solidTones.indigo,
			mint: solidTones.mint,
			sky: solidTones.sky,
			yellow: solidTones.yellow,
			coral: solidTones.coral,
		},
	},
	defaultVariants: { tone: 'canvas' },
})
const Root = styledPart<'div', { tone?: PageTone }>(
	Nude.Root,
	props => pageRoot({ tone: props.tone, class: cn(props.class) }),
	['tone'],
)
const Content = styledPart<'main'>(Nude.Content, props =>
	cn(
		'mx-auto flex min-h-dvh w-full max-w-sm flex-col gap-4 px-4 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]',
		props.class,
	),
)
const Footer = styledPart<'div'>(Nude.Footer, props => cn('sticky bottom-4 mt-auto', props.class))
const Page = { Root, Content, Footer }

type PageProps = StyledPartProps<'div', { tone?: PageTone }>

export { Page }
export type { PageTone, PageProps }
