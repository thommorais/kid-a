'use client'

import * as RadixCheckbox from '@radix-ui/react-checkbox'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<typeof RadixCheckbox.Root> = part(RadixCheckbox.Root, 'checkbox')

/** Shown while the root is checked or indeterminate. */
const Indicator: Styled<typeof RadixCheckbox.Indicator> = part(RadixCheckbox.Indicator, 'checkbox-indicator')

export { Root, Indicator }
