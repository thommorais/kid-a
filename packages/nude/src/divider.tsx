import * as Separator from '@radix-ui/react-separator'
import { part } from './lib/part'

const Divider = part(Separator.Root, 'divider', { orientation: 'horizontal', decorative: true })

export { Divider }
