'use client'

import * as RadixOtp from '@radix-ui/react-one-time-password-field'
import { part } from './lib/part'

const Root = part(RadixOtp.Root, 'otp-input')

/** One box per character. Render as many as the code is long. */
const Slot = part(RadixOtp.Input, 'otp-input-slot')

/** Submits the whole code with a surrounding form. Render it once, after the slots. */
const Hidden = RadixOtp.HiddenInput

export { Root, Slot, Hidden }
