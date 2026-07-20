<script lang="ts">
	import { tick } from "svelte";
	import { Input } from "$lib/components/ui/input";
	import { resolveFieldProxy } from "../path";

	let {
		field,
		id,
		form,
		name,
	}: {
		field: { placeholder?: string };
		id: string;
		form: any;
		name: string;
	} = $props();

	// Photon (photon.komoot.io) is OSM-based and, unlike public Nominatim,
	// explicitly permits search-as-you-type usage.
	const API_URL = "https://photon.komoot.io";
	const MIN_QUERY_LENGTH = 4;

	type PhotonProperties = {
		osm_id: number;
		osm_type: string;
		type?: string;
		name?: string;
		housenumber?: string;
		street?: string;
		district?: string;
		city?: string;
		county?: string;
		state?: string;
		postcode?: string;
		country?: string;
	};

	type Suggestion = { properties: PhotonProperties };

	function suggestionKey({ properties: p }: Suggestion): string {
		return `${p.osm_type}-${p.osm_id}`;
	}

	/** Region-level results (a city/state itself) shouldn't land in the street line. */
	const AREA_TYPES = [
		"district",
		"city",
		"town",
		"village",
		"locality",
		"county",
		"state",
		"country",
	];

	function suggestionLabel({ properties: p }: Suggestion): string {
		return [
			p.name,
			[p.housenumber, p.street].filter(Boolean).join(" "),
			p.district,
			p.city,
			p.state,
			p.country,
		]
			.filter(Boolean)
			.filter((part, index, parts) => parts.indexOf(part) === index)
			.join(", ");
	}

	let query = $state("");
	let suggestions = $state<Suggestion[]>([]);
	let searching = $state(false);
	let locating = $state(false);
	let error = $state<string | null>(null);
	let debounceTimer: ReturnType<typeof setTimeout> | undefined;

	const parentPath = $derived(name.split(".").slice(0, -1).join("."));

	function sibling(key: string) {
		const path = parentPath ? `${parentPath}.${key}` : key;
		return resolveFieldProxy(form.fields, path);
	}

	function setSibling(key: string, value: string) {
		sibling(key)?.set(value);
	}

	async function fillFromProperties(p: PhotonProperties) {
		const isArea = AREA_TYPES.includes(p.type ?? "");
		const street = [
			isArea ? undefined : p.name,
			[p.housenumber, p.street].filter(Boolean).join(" "),
			p.district,
		]
			.filter(Boolean)
			.filter((part, index, parts) => parts.indexOf(part) === index)
			.join(", ");
		// A city/town-level result carries its own name (e.g. "Pune") with no
		// `city` property — the name is the city. `county` is a subdistrict-ish
		// last resort ("Pune City Subdistrict") that rarely matches city lists.
		const isCityLike =
			isArea && !["county", "state", "country"].includes(p.type ?? "");
		const city = p.city ?? (isCityLike ? p.name : undefined) ?? p.county ?? "";

		// Dependency order (country → state → city): the dependent selects reload
		// their option lists off the earlier fields, so parents must land first.
		if (p.country) setSibling("country", p.country);
		setSibling("state", p.state ?? "");
		setSibling("postalCode", p.postcode ?? "");
		// Never clobber a hand-typed street — only prefill while it's empty.
		if (street && !sibling("street")?.value()) setSibling("street", street);
		await tick();
		setSibling("city", city);
	}

	async function fetchSuggestions(q: string) {
		if (q.trim().length < MIN_QUERY_LENGTH) {
			suggestions = [];
			return;
		}
		searching = true;
		error = null;
		try {
			const params = new URLSearchParams({ q, limit: "5", lang: "en" });
			const res = await fetch(`${API_URL}/api/?${params}`);
			const data = await res.json();
			// Photon may return the same OSM object more than once (e.g. split street segments).
			const seen = new Set<string>();
			suggestions = ((data.features ?? []) as Suggestion[]).filter(
				(feature) => {
					const key = suggestionKey(feature);
					if (seen.has(key)) return false;
					seen.add(key);
					return true;
				},
			);
		} catch {
			suggestions = [];
			error = "Could not search locations — please fill the address manually.";
		} finally {
			searching = false;
		}
	}

	function onInput() {
		clearTimeout(debounceTimer);
		debounceTimer = setTimeout(() => fetchSuggestions(query), 600);
	}

	function selectSuggestion(suggestion: Suggestion) {
		void fillFromProperties(suggestion.properties ?? {});
		query = "";
		suggestions = [];
	}

	function useCurrentLocation() {
		if (!navigator.geolocation) {
			error = "Geolocation is not supported by this browser";
			return;
		}
		locating = true;
		error = null;
		navigator.geolocation.getCurrentPosition(
			async ({ coords }) => {
				try {
					const res = await fetch(
						`${API_URL}/reverse?lat=${coords.latitude}&lon=${coords.longitude}&lang=en`,
					);
					const data = await res.json();
					await fillFromProperties(data.features?.[0]?.properties ?? {});
				} catch {
					error =
						"Could not look up your location — please fill the address manually.";
				} finally {
					locating = false;
				}
			},
			(err) => {
				locating = false;
				error =
					err.code === err.PERMISSION_DENIED
						? "Location access was denied"
						: "Unable to retrieve your location";
			},
			{ timeout: 10000, enableHighAccuracy: true },
		);
	}
</script>

<div class="relative flex w-full flex-col gap-1">
	<div class="flex items-center gap-2">
		<div class="relative flex-1">
			<svg
				class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
			</svg>
			<Input
				{id}
				class="pl-9"
				placeholder={field.placeholder ?? "Search your address…"}
				bind:value={query}
				oninput={onInput}
				autocomplete="off"
			/>
		</div>
		<button
			type="button"
			onclick={useCurrentLocation}
			disabled={locating}
			title="Use current location"
			class="flex size-9 shrink-0 items-center justify-center rounded-md border bg-input/50 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
		>
			{#if locating}
				<svg
					class="size-4 animate-spin"
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
				>
					<path d="M21 12a9 9 0 1 1-6.219-8.56" />
				</svg>
			{:else}
				<svg
					class="size-4"
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<line x1="2" x2="5" y1="12" y2="12" /><line
						x1="19"
						x2="22"
						y1="12"
						y2="12"
					/><line x1="12" x2="12" y1="2" y2="5" /><line
						x1="12"
						x2="12"
						y1="19"
						y2="22"
					/><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="3" />
				</svg>
			{/if}
		</button>
	</div>

	{#if suggestions.length > 0}
		<ul
			role="listbox"
			aria-label="Address suggestions"
			class="absolute top-full z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-md border bg-background shadow-lg"
		>
			{#each suggestions as suggestion (suggestionKey(suggestion))}
				<li>
					<button
						type="button"
						class="flex w-full items-start gap-2 border-b px-3 py-2 text-left transition-colors last:border-0 hover:bg-muted"
						onclick={() => selectSuggestion(suggestion)}
					>
						<svg
							class="mt-0.5 size-4 shrink-0 text-primary"
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path
								d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"
							/><circle cx="12" cy="10" r="3" />
						</svg>
						<span class="text-sm text-foreground/90"
							>{suggestionLabel(suggestion)}</span
						>
					</button>
				</li>
			{/each}
		</ul>
	{:else if searching && query.trim().length >= MIN_QUERY_LENGTH}
		<p class="text-sm text-muted-foreground">Searching locations…</p>
	{/if}

	{#if error}
		<p class="text-sm text-destructive">{error}</p>
	{/if}
</div>
