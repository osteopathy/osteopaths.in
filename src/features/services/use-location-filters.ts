import { useEffect, useState } from "react"
import type { SelectItem } from "#/components/form/config"
import { fetchCities, fetchCountries, fetchStates } from "#/lib/geo"

/**
 * The cascading country → state → city filter state shared by the hub (`/`)
 * and every Service's own `/$service` directory. Picking a country loads its
 * states; picking a state loads its cities; changing a parent clears the
 * children so a stale state/city can never be sent with a new country.
 */
export function useLocationFilters() {
	const [country, setCountry] = useState("")
	const [state, setState] = useState("")
	const [city, setCity] = useState("")
	const [countryOptions, setCountryOptions] = useState<SelectItem[]>([])
	const [stateOptions, setStateOptions] = useState<SelectItem[]>([])
	const [cityOptions, setCityOptions] = useState<SelectItem[]>([])
	const [isGeoLoading, setIsGeoLoading] = useState(false)

	useEffect(() => {
		let cancelled = false
		setIsGeoLoading(true)

		void fetchCountries()
			.then((items) => {
				if (!cancelled) {
					setCountryOptions(items)
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsGeoLoading(false)
				}
			})

		return () => {
			cancelled = true
		}
	}, [])

	useEffect(() => {
		if (!country) {
			setStateOptions([])
			setState("")
			setCityOptions([])
			setCity("")
			return
		}

		let cancelled = false
		setIsGeoLoading(true)
		setState("")
		setCityOptions([])
		setCity("")

		void fetchStates(country)
			.then((items) => {
				if (!cancelled) {
					setStateOptions(items)
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsGeoLoading(false)
				}
			})

		return () => {
			cancelled = true
		}
	}, [country])

	useEffect(() => {
		if (!country || !state) {
			setCityOptions([])
			setCity("")
			return
		}

		let cancelled = false
		setIsGeoLoading(true)
		setCity("")

		void fetchCities(country, state)
			.then((items) => {
				if (!cancelled) {
					setCityOptions(items)
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsGeoLoading(false)
				}
			})

		return () => {
			cancelled = true
		}
	}, [country, state])

	return {
		country,
		setCountry,
		state,
		setState,
		city,
		setCity,
		countryOptions,
		stateOptions,
		cityOptions,
		isGeoLoading,
	}
}
