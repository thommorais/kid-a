import { MonthStepper as Nude, useMonthStepper } from '@journ/nude-solid/month-stepper'
import type { ComponentProps, JSX } from '@solidjs/web'
import { cn } from './lib/cn.js'
import { ChevronLeft, ChevronRight } from './lib/icons.jsx'
import { stepButton } from './lib/step-button.jsx'
import { displayHeading } from './lib/text-styles.js'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...props} class={cn('inline-flex items-center gap-2', props.class)} />
)
const Previous = stepButton(Nude.Previous, ChevronLeft)
const Next = stepButton(Nude.Next, ChevronRight)
const Label = (props: ComponentProps<typeof Nude.Label>): JSX.Element => (
	<Nude.Label {...props} class={cn(displayHeading, 'min-w-36 text-center tabular-nums', props.class)} />
)
const MonthStepper = { Root, Previous, Label, Next }

export { MonthStepper, useMonthStepper }
export type { MonthStepperContextValue, MonthStepperProps } from '@journ/nude-solid/month-stepper'
