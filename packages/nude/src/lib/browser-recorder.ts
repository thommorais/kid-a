import { fail, ok, type Result } from './result'

type RecorderError = 'unsupported' | 'denied' | 'failed'
type RecorderSession = {
	stop: () => Promise<Result<Blob, RecorderError>>
	cancel: () => void
	/** Settles even when the device ends the recording. */
	finished?: Promise<Result<Blob, RecorderError>>
}
type RecorderPort = (
	onLevel: (level: number) => void,
	signal?: AbortSignal,
) => Promise<Result<RecorderSession, RecorderError>>

const METER_INTERVAL = 100

const levelOf = (samples: Uint8Array): number =>
	Math.sqrt(samples.reduce((total, sample) => total + ((sample - 128) / 128) ** 2, 0) / samples.length)

const release = (stream: MediaStream): void => {
	for (const track of stream.getTracks()) track.stop()
}

const meter = (stream: MediaStream, onLevel: (level: number) => void): (() => void) => {
	if (typeof AudioContext === 'undefined') return () => undefined

	const context = new AudioContext()
	const analyser = context.createAnalyser()
	const samples = new Uint8Array(analyser.fftSize)
	context.createMediaStreamSource(stream).connect(analyser)
	const interval = setInterval(() => {
		analyser.getByteTimeDomainData(samples)
		onLevel(levelOf(samples))
	}, METER_INTERVAL)

	return () => {
		clearInterval(interval)
		void context.close()
	}
}

const record = (stream: MediaStream, onLevel: (level: number) => void): Result<RecorderSession, RecorderError> => {
	let stopMeter: (() => void) | undefined
	let released = false
	const dispose = () => {
		if (released) return
		released = true
		stopMeter?.()
		release(stream)
	}

	try {
		const media = new MediaRecorder(stream)
		const chunks: Blob[] = []
		stopMeter = meter(stream, onLevel)
		media.addEventListener('dataavailable', event => {
			if (event.data.size > 0) chunks.push(event.data)
		})
		const finished = new Promise<Result<Blob, RecorderError>>(resolve => {
			media.addEventListener(
				'stop',
				() => {
					dispose()
					resolve(ok(new Blob(chunks, { type: media.mimeType })))
				},
				{ once: true },
			)
			media.addEventListener(
				'error',
				() => {
					dispose()
					resolve(fail('failed'))
				},
				{ once: true },
			)
		})
		media.start()

		const stop = () => {
			if (media.state !== 'inactive') media.stop()
			return finished
		}
		return ok({
			finished,
			stop,
			cancel: () => {
				void stop()
				dispose()
			},
		})
	} catch {
		dispose()
		return fail('failed')
	}
}

const browserRecorder: RecorderPort = async (onLevel, signal) => {
	if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined')
		return fail('unsupported')

	const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null)

	if (!stream) return fail('denied')
	if (signal?.aborted) {
		release(stream)
		return fail('failed')
	}
	return record(stream, onLevel)
}

export { browserRecorder }
export type { RecorderError, RecorderPort, RecorderSession }
