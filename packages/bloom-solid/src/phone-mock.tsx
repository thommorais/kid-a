import { PhoneMock as Nude } from '@journ/nude-solid/phone-mock'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'
import { mutedText } from './lib/text-styles.js'
import { surfaceFill } from './lib/theme.js'
const Root = styledPart<'figure'>(Nude.Root, props =>
	cn(
		'relative mx-auto flex w-full max-w-xs flex-col gap-4 before:pointer-events-none before:absolute before:top-3 before:left-1/2 before:z-10 before:h-5 before:w-20 before:-translate-x-1/2 before:rounded-full before:bg-bloom-ink before:outline before:outline-current/15',
		props.class,
	),
)
const Screen = styledPart<'div'>(Nude.Screen, props =>
	cn(
		surfaceFill,
		'scrollbar-bloom relative aspect-[9/19.5] overflow-auto overscroll-contain rounded-4xl border-8 border-bloom-ink pt-10 pb-6 outline outline-current/25',
		props.class,
	),
)
const Controls = styledPart<'div'>(Nude.Controls, props => cn('flex items-center justify-center gap-2', props.class))
const Caption = styledPart<'figcaption'>(Nude.Caption, props => cn(mutedText, 'text-center', props.class))
const PhoneMock = { Root, Screen, Controls, Caption }
export { PhoneMock }
