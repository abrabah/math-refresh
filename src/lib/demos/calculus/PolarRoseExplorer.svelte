<!--
	@component
	Polar curves r = f(θ) traced as θ sweeps round. The ray from the origin shows the current
	angle θ and the distance r; when r is negative the point is plotted on the opposite side (red).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { initial = 'rose' } = $props();

	const TAU = 2 * Math.PI;
	const options = [
		{ id: 'rose', label: 'Rose r = 3cos(kθ)', r: (/** @type {number} */ th, /** @type {number} */ k) => 3 * Math.cos(k * th), tex: (/** @type {number} */ k) => `r = 3\\cos(${k}\\theta)` },
		{ id: 'cardioid', label: 'Cardioid r = 1 + cos θ', r: (/** @type {number} */ th) => 1 + Math.cos(th), tex: () => 'r = 1 + \\cos\\theta' },
		{ id: 'limacon', label: 'Limaçon r = 1 + 2cos θ', r: (/** @type {number} */ th) => 1 + 2 * Math.cos(th), tex: () => 'r = 1 + 2\\cos\\theta' },
		{ id: 'circle', label: 'Circle r = 2 sin θ', r: (/** @type {number} */ th) => 2 * Math.sin(th), tex: () => 'r = 2\\sin\\theta' },
		{ id: 'spiral', label: 'Spiral r = θ / 2π', r: (/** @type {number} */ th) => th / TAU, tex: () => 'r = \\theta / 2\\pi' }
	];

	let choice = $state(initial);
	let k = $state(3);
	let frac = $state(1);

	const c = $derived(options.find((o) => o.id === choice) ?? options[0]);
	const turns = $derived(c.id === 'spiral' ? 3 : 1);
	const theta = $derived(frac * TAU * turns);
	const R = (/** @type {number} */ th) => c.r(th, k);
	const rNow = $derived(c.r(theta, k));

	/** @param {any} board */
	function setup(board) {
		// polar grid: circles and rays
		for (const rad of [1, 2, 3]) board.create('circle', [[0, 0], rad], { strokeColor: '#e3e7ee', strokeWidth: 1, fixed: true, highlight: false, fillOpacity: 0 });
		for (let i = 0; i < 12; i++) {
			const ang = (i * Math.PI) / 6;
			board.create('segment', [[0, 0], [3.2 * Math.cos(ang), 3.2 * Math.sin(ang)]], { strokeColor: '#eef1f5', strokeWidth: 1, fixed: true, highlight: false });
		}
		board.create('curve', [(/** @type {number} */ s) => R(s) * Math.cos(s), (/** @type {number} */ s) => R(s) * Math.sin(s), 0, () => TAU * turns], {
			strokeColor: colors.gray,
			strokeOpacity: 0.3,
			strokeWidth: 1.5,
			highlight: false
		});
		board.create('curve', [(/** @type {number} */ s) => R(s) * Math.cos(s), (/** @type {number} */ s) => R(s) * Math.sin(s), 0, () => theta], {
			strokeColor: colors.blue,
			strokeWidth: 3,
			highlight: false
		});
		// direction of angle theta (always drawn forwards) and the actual point
		board.create('segment', [[0, 0], [() => 3.3 * Math.cos(theta), () => 3.3 * Math.sin(theta)]], { strokeColor: colors.gold, dash: 2, strokeWidth: 1.5, highlight: false });
		board.create('segment', [[0, 0], [() => R(theta) * Math.cos(theta), () => R(theta) * Math.sin(theta)]], {
			strokeColor: () => (rNow < 0 ? colors.red : colors.green),
			strokeWidth: 3,
			highlight: false
		});
		board.create('point', [() => R(theta) * Math.cos(theta), () => R(theta) * Math.sin(theta)], {
			name: '',
			size: 5,
			fixed: true,
			fillColor: () => (rNow < 0 ? colors.red : colors.green),
			strokeColor: () => (rNow < 0 ? colors.red : colors.green)
		});
	}
</script>

<JSXBoard bbox={[-3.5, 3.5, 3.5, -3.5]} height={380} keepAspectRatio {setup} deps={[choice, k, frac]} caption="Dashed gold: the direction θ. Green: the radius r, drawn from the origin. When r is negative (red) the point lands on the opposite side of the origin.">
	<div class="row">
		<label>
			Curve:
			<select bind:value={choice}>
				{#each options as o (o.id)}
					<option value={o.id}>{o.label}</option>
				{/each}
			</select>
		</label>
		<Tex math={c.tex(k)} />
	</div>
	{#if c.id === 'rose'}
		<Slider label="k" tex bind:value={k} min={1} max={8} step={1} />
	{/if}
	<Slider label="\theta" tex bind:value={frac} min={0} max={1} step={0.002} digits={2} unit={c.id === 'spiral' ? ' × 6π' : ' × 2π'} />
	<div class="row">
		<Tex math={`\\theta = ${theta.toFixed(2)}\\ (${((theta * 180) / Math.PI).toFixed(0)}^\\circ)`} />
		<Tex math={`r = ${rNow.toFixed(3)}`} />
		{#if c.id === 'rose'}
			<span><Tex math={`\\text{petals: } ${k % 2 === 1 ? k : 2 * k}`} /></span>
		{/if}
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin: 0.3rem 0;
		font-size: 0.95rem;
	}
	select {
		font: inherit;
		padding: 0.15rem 0.3rem;
	}
</style>
