import { tryCatch } from '@journ/fitter-happier/try-catch'
import { createSignal, onSettled } from 'solid-js'

type BatteryManager = EventTarget & {
	level: number
	charging: boolean
	chargingTime: number
	dischargingTime: number
}

type NavigatorWithBattery = Navigator & {
	getBattery?: () => Promise<BatteryManager>
}

type BatteryState = Readonly<{
	supported: boolean
	loading: boolean
	level: number | null
	charging: boolean | null
	chargingTime: number | null
	dischargingTime: number | null
}>

const BATTERY_EVENTS = ['levelchange', 'chargingchange', 'chargingtimechange', 'dischargingtimechange'] as const

const INITIAL_STATE: BatteryState = Object.freeze({
	supported: true,
	loading: true,
	level: null,
	charging: null,
	chargingTime: null,
	dischargingTime: null,
})

const UNSUPPORTED_STATE: BatteryState = Object.freeze({ ...INITIAL_STATE, supported: false, loading: false })

const readBattery = (battery: BatteryManager): BatteryState =>
	Object.freeze({
		supported: true,
		loading: false,
		level: battery.level,
		charging: battery.charging,
		chargingTime: battery.chargingTime,
		dischargingTime: battery.dischargingTime,
	})

const createBattery = () => {
	const [state, setState] = createSignal(INITIAL_STATE)
	onSettled(() => {
		const nav = navigator as NavigatorWithBattery

		if (!nav.getBattery) {
			setState(UNSUPPORTED_STATE)
			return
		}

		const getBattery = nav.getBattery.bind(nav)
		let cancelled = false
		let detach = () => {}

		void tryCatch(new Promise<BatteryManager>(resolve => resolve(getBattery()))).then(result => {
			if (cancelled) {
				return
			}

			if (!result.success) {
				setState(UNSUPPORTED_STATE)
				return
			}

			const battery = result.data
			const update = () => setState(readBattery(battery))

			update()
			for (const event of BATTERY_EVENTS) {
				battery.addEventListener(event, update)
			}
			detach = () => {
				for (const event of BATTERY_EVENTS) {
					battery.removeEventListener(event, update)
				}
			}
		})

		return () => {
			cancelled = true
			detach()
		}
	})

	return state
}

export { createBattery }

export type { BatteryState }
