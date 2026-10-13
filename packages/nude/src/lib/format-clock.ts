const pad = (value: number): string => String(value).padStart(2, '0')

const formatClock = (seconds: number): string => {
	const total = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0
	const hours = Math.floor(total / 3600)
	const minutes = Math.floor((total % 3600) / 60)
	const rest = pad(total % 60)

	return hours > 0 ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`
}

export { formatClock }
