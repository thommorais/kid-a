import { Select as Nude } from '@journ/nude-solid/select'
import type { ComponentProps, JSX } from '@solidjs/web'
import { cn } from './lib/cn.js'
import { ChevronDown } from './lib/icons.jsx'
import { pressReset } from './lib/interactive.js'
import { control } from './lib/theme.js'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<span class='relative inline-grid'>
		<Nude.Root
			{...props}
			class={cn(
				pressReset,
				control,
				'peer col-start-1 row-start-1 cursor-default appearance-none rounded-bloom py-2.5 pr-10 pl-3 text-base/6 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-bloom-focus disabled:opacity-50 sm:py-1.5 sm:text-sm/6',
				props.class,
			)}
		/>
		<ChevronDown class='pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 peer-disabled:opacity-50' />
	</span>
)
const Item = Nude.Item
const Group = Nude.Group
const Select = { Root, Item, Group }

export { Select }
export type { SelectProps } from '@journ/nude-solid/select'
