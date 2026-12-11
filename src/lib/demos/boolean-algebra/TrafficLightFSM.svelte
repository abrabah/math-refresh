<!--
	@component
	A traffic-light controller as a Moore finite state machine. The main road (north-south)
	stays green until a car is detected on the side road (east-west). Press Tick to clock it.
-->
<script>
	import DemoFrame from './DemoFrame.svelte';

	const uid = $props.id();

	const states = [
		{ name: 'S0', code: '00', label: 'NS green', ns: 'G', ew: 'R', x: 90, y: 85 },
		{ name: 'S1', code: '01', label: 'NS yellow', ns: 'Y', ew: 'R', x: 290, y: 85 },
		{ name: 'S2', code: '10', label: 'EW green', ns: 'R', ew: 'G', x: 290, y: 215 },
		{ name: 'S3', code: '11', label: 'EW yellow', ns: 'R', ew: 'Y', x: 90, y: 215 }
	];
	let s = $state(0);
	let car = $state(false);
	let log = $state(/** @type {string[]} */ ([]));

	const next = (/** @type {number} */ st, /** @type {boolean} */ c) => (st === 0 ? (c ? 1 : 0) : (st + 1) % 4);

	function tick() {
		const n = next(s, car);
		log = [...log, `${states[s].name} --C=${car ? 1 : 0}--> ${states[n].name}`].slice(-6);
		s = n;
		// the waiting car drives off once the side road has had its green light
		if (n === 2) car = false;
	}

	const lampColor = { R: '#e05d5d', Y: '#f4c542', G: '#2a9d8f' };
	const rows = [
		{ q: '00', c: '0', n: '00' },
		{ q: '00', c: '1', n: '01' },
		{ q: '01', c: 'X', n: '10' },
		{ q: '10', c: 'X', n: '11' },
		{ q: '11', c: 'X', n: '00' }
	];
	const rowActive = (/** @type {{q: string, c: string}} */ r) => r.q === states[s].code && (r.c === 'X' || r.c === (car ? '1' : '0'));
</script>

{#snippet light(/** @type {string} */ name, /** @type {string} */ on)}
	<div class="light">
		<div class="housing">
			{#each ['R', 'Y', 'G'] as c}
				<span class="bulb" style="background: {on === c ? lampColor[/** @type {'R'|'Y'|'G'} */ (c)] : '#3a3f4b'}"></span>
			{/each}
		</div>
		<div class="lname">{name}</div>
	</div>
{/snippet}

<DemoFrame caption="Toggle the car sensor C and press Tick (one clock cycle). Arrows show the transitions; the highlighted state is the current one.">
	<div class="layout">
		<svg viewBox="0 0 380 265" width="380" role="img" aria-label="State diagram">
			<defs>
				<marker id="arr-{uid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
					<path d="M 0 0 L 10 5 L 0 10 z" fill="#2b3445" />
				</marker>
			</defs>
			<!-- transitions -->
			<path d="M 128 85 H 250" class="edge" class:hot={s === 0 && car} marker-end="url(#arr-{uid})" />
			<text x="189" y="77" class="elabel">C = 1</text>
			<path d="M 290 123 V 175" class="edge" class:hot={s === 1} marker-end="url(#arr-{uid})" />
			<path d="M 252 215 H 130" class="edge" class:hot={s === 2} marker-end="url(#arr-{uid})" />
			<path d="M 90 177 V 125" class="edge" class:hot={s === 3} marker-end="url(#arr-{uid})" />
			<path d="M 74 51 C 50 2, 130 2, 106 51" class="edge" class:hot={s === 0 && !car} marker-end="url(#arr-{uid})" fill="none" />
			<text x="90" y="14" class="elabel">C = 0</text>
			{#each states as st, i}
				<circle cx={st.x} cy={st.y} r="38" class="state" class:cur={s === i} />
				<text x={st.x} y={st.y - 8} class="sname">{st.name} ({st.code})</text>
				<text x={st.x} y={st.y + 10} class="slabel">{st.label}</text>
			{/each}
		</svg>
		<div class="side">
			<div class="lights">
				{@render light('North–South', states[s].ns)}
				{@render light('East–West', states[s].ew)}
			</div>
			<div class="row">
				<button class="chip" class:on={car} onclick={() => (car = !car)}>Car waiting on EW: C = {car ? 1 : 0}</button>
				<button class="btn primary small" onclick={tick}>Tick ⎍</button>
			</div>
		</div>
	</div>
	<table class="tt">
		<thead>
			<tr><th>Q₁Q₀</th><th>C</th><th class="sep">next Q₁Q₀</th></tr>
		</thead>
		<tbody>
			{#each rows as r}
				<tr class:current={rowActive(r)}><td>{r.q}</td><td>{r.c}</td><td class="sep">{r.n}</td></tr>
			{/each}
		</tbody>
	</table>
	{#if log.length}<p class="muted log mono">{log.join('   ')}</p>{/if}
</DemoFrame>

<style>
	.layout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem;
	}
	.edge {
		fill: none;
		stroke: #8a94a6;
		stroke-width: 2;
	}
	.edge.hot {
		stroke: #e05d5d;
		stroke-width: 3;
	}
	.elabel {
		font: 600 11px var(--font-mono);
		text-anchor: middle;
		fill: #2b3445;
	}
	.state {
		fill: #f6f6f8;
		stroke: #2b3445;
		stroke-width: 2;
	}
	.state.cur {
		fill: #fff3c4;
		stroke: #d4a017;
		stroke-width: 3;
	}
	.sname {
		font: 700 12px var(--font-mono);
		text-anchor: middle;
		fill: #2b3445;
	}
	.slabel {
		font: 11px var(--font-ui);
		text-anchor: middle;
		fill: #6b7280;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.lights {
		display: flex;
		gap: 1.5rem;
	}
	.light {
		text-align: center;
	}
	.housing {
		display: inline-flex;
		flex-direction: column;
		gap: 5px;
		padding: 7px;
		background: #1f232b;
		border-radius: 10px;
	}
	.bulb {
		width: 26px;
		height: 26px;
		border-radius: 50%;
	}
	.lname {
		font-size: 0.8rem;
		margin-top: 0.2rem;
	}
	.log {
		font-size: 0.78rem;
		text-align: center;
		margin: 0.2rem 0 0;
	}
</style>
