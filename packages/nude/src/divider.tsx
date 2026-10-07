import * as Separator from '@radix-ui/react-separator'
import { part } from './lib/part'
import type { Styled } from './styled'

const Divider: Styled<typeof Separator.Root> = part(Separator.Root, 'divider', {
	orientation: 'horizontal',
	decorative: true,
})

export { Divider }
