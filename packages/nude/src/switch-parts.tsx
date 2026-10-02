'use client'

import * as RadixSwitch from '@radix-ui/react-switch'
import { part } from './lib/part'

const Root = part(RadixSwitch.Root, 'switch')
const Thumb = part(RadixSwitch.Thumb, 'switch-thumb')

export { Root, Thumb }
