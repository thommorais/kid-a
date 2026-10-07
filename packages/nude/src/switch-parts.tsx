'use client'

import * as RadixSwitch from '@radix-ui/react-switch'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<typeof RadixSwitch.Root> = part(RadixSwitch.Root, 'switch')
const Thumb: Styled<typeof RadixSwitch.Thumb> = part(RadixSwitch.Thumb, 'switch-thumb')

export { Root, Thumb }
