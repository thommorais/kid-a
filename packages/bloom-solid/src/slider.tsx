import { Slider as Nude, useSlider } from '@journ/nude-solid/slider'
import type { ComponentProps, JSX } from '@solidjs/web'
import { cn } from './lib/cn.js'
import { canvasFill } from './lib/theme.js'
import { TouchTarget } from './touch-target.jsx'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root
		{...props}
		class={cn('relative flex h-6 w-full touch-none items-center select-none data-disabled:opacity-50', props.class)}
	/>
)

const Track = (props: ComponentProps<typeof Nude.Track>): JSX.Element => (
	<Nude.Track {...props} class={cn('relative h-2 grow overflow-hidden rounded-full bg-current/10', props.class)} />
)

const Range = (props: ComponentProps<typeof Nude.Range>): JSX.Element => (
	<Nude.Range {...props} class={cn('absolute h-full bg-current', props.class)} />
)

const Thumb = (props: ComponentProps<typeof Nude.Thumb>): JSX.Element => (
	<Nude.Thumb
		{...props}
		class={cn(
			canvasFill,
			'block size-5 rounded-full border-2 border-current outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-bloom-focus',
			props.class,
		)}
	>
		<TouchTarget />
	</Nude.Thumb>
)

const Slider = { Root, Track, Range, Thumb }

export { Slider, useSlider }
export type { SliderProps, SliderThumbProps } from '@journ/nude-solid/slider'
