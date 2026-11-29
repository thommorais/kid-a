import { PlanCards as Nude } from '@journ/nude-solid/plan-cards'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { interactive } from './lib/interactive.js'
import { styledPart } from './lib/styled-part.jsx'
import { controlSize, displayTitle, mutedText, selectedWhenOn } from './lib/text-styles.js'
import { line } from './lib/theme.js'
import { surfaceTones, type SurfaceTone } from './lib/tones.js'
import { TouchTarget } from './touch-target.jsx'
const Root = styledPart<'div'>(Nude.Root, props => cn('grid w-full grid-cols-1 gap-4 md:grid-cols-2', props.class))
const Plan = styledPart<'article', { tone?: SurfaceTone }>(
	Nude.Plan,
	props =>
		cn(surfaceTones[props.tone ?? 'surface'], 'rounded-bloom flex h-full flex-col gap-6 p-6 md:p-8', props.class),
	['tone'],
)
const Header = styledPart<'header'>(Nude.Header, props => cn('flex flex-col items-start gap-2', props.class))
const Title = styledPart<'h3'>(Nude.Title, props => cn(displayTitle, props.class))
const Description = styledPart<'p'>(Nude.Description, props => cn(mutedText, props.class))
const Price = styledPart<'div'>(Nude.Price, props =>
	cn('flex flex-wrap items-baseline gap-2 font-mono text-4xl/10 tracking-tight tabular-nums', props.class),
)
const Features = styledPart<'ul'>(Nude.Features, props =>
	cn(line, 'flex flex-1 flex-col gap-3 border-t pt-6', props.class),
)
const Feature = styledPart<'li'>(Nude.Feature, props =>
	cn('flex items-start gap-3 text-sm/5 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0', props.class),
)
const Footer = styledPart<'footer'>(Nude.Footer, props =>
	cn('mt-auto flex flex-col gap-3 [&>button]:w-full [&>a]:w-full', props.class),
)
const BillingFrame = (props: ComponentProps<typeof Nude.BillingFrame>): JSX.Element => (
	<Nude.BillingFrame {...props} class={cn('inline-flex items-center bg-current/8 p-1', props.class)} />
)
const BillingOption = (props: ComponentProps<typeof Nude.BillingOption>): JSX.Element => (
	<Nude.BillingOption
		{...omit(props, 'children')}
		class={cn(
			interactive,
			controlSize,
			selectedWhenOn,
			'inline-flex items-center justify-center gap-1.5 px-3 font-medium transition-colors data-[state=off]:text-current/60',
			props.class,
		)}
	>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.BillingOption>
)
const PlanCards = {
	Root,
	Plan,
	Header,
	Title,
	Description,
	Price,
	Features,
	Feature,
	Footer,
	Billing: Nude.Billing,
	BillingFrame,
	BillingOption,
}
export { PlanCards }
