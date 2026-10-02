'use client'

import * as RadixCheckbox from '@radix-ui/react-checkbox'
import { part } from './lib/part'

const Root = part(RadixCheckbox.Root, 'checkbox')

/** Shown while the root is checked or indeterminate. */
const Indicator = part(RadixCheckbox.Indicator, 'checkbox-indicator')

export { Root, Indicator }
