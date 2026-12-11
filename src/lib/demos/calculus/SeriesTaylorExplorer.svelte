<!--
	@component
	Taylor polynomial explorer: choose a function, the degree n and the centre a, and compare
	the polynomial T_n(x) with the function. Drag the centre point along the curve.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { initial = 'sin', degree = 3 } = $props();

	/** k-th derivative at a, for each function */
	const options = [
		{
			id: 'sin',
			label: 'sin x',
			f: Math.sin,
			d: (/** @type {number} */ k, /** @type {number} */ a) => [Math.sin(a), Math.cos(a), -Math.sin(a), -Math.cos(a)][k % 4],
			amin: -6,
			amax: 6
		},
		{
			id: 'cos',
			label: 'cos x',
			f: Math.cos,
			d: (/** @type {number} */ k, /** @type {number} */ a) => [Math.cos(a), -Math.sin(a), -Math.cos(a), Math.sin(a)][k % 4],
			amin: -6,
			amax: 6
		},
		{ id: 'exp', label: 'eˣ', f: Math.exp, d: (/** @type {number} */ _k, /** @type {number} */ a) => Math.exp(a), amin: -3, amax: 2 },
		{
			id: 'log',
			label: 'ln(1+x)',
			f: (/** @type {number} */ x) => (x > -1 ? Math.log(1 + x) : NaN),
			d: (/** @type {number} */ k, /** @type {number} */ a) => {
				if (k === 0) return Math.log(1 + a);
				let fact = 1;
				for (let j = 2; j < k; j++) fact *= j;
				return ((-1) ** (k - 1) * fact) / (1 + a) ** k;
			},
			amin: -0.8,
			amax: 4
		}
	];

	let choice = $state(initial);
	let n = $state(degree);
	let a = $state(0);

	const fnSpec = $derived(options.find((o) => o.id === choice) ?? options[0]);
	const centre = $derived(Math.min(fnSpec.amax, Math.max(fnSpec.amin, a)));

	// Taylor coefficients c_k = f^(k)(a) / k!
	const coeffs = $derived.by(() => {
		const c = [];
		let fact = 1;
		for (let k = 0; k <= n; k++) {
			if (k > 0) fact *= k;
			c.push(fnSpec.d(k, centre) / fact);
		}
		return c;
	});

	/** @param {number} x */
	const T = (x) => {
		let y = 0;
		for (let k = coeffs.length - 1; k >= 0; k--) y = y * (x - centre) + coeffs[k];
		return y;
	};

	/** a readable formula for T_n, showing at most 6 terms */
	const formula = $derived.by(() => {
		const fmt = (/** @type {number} */ v) => (Math.abs(v) < 5e-5 ? null : Number(v.toPrecision(4)).toString());
		const base = Math.abs(centre) < 1e-9 ? 'x' : centre > 0 ? `(x - ${centre.toFixed(2)})` : `(x + ${(-centre).toFixed(2)})`;
		const parts = [];
		for (let k = 0; k < coeffs.length; k++) {
			const v = fmt(coeffs[k]);
			if (v === null) continue;
			const pow = k === 0 ? '' : k === 1 ? base : `${base}^{${k}}`;
			parts.push({ v: Number(v), pow });
		}
		if (!parts.length) return '0';
		const shown = parts.slice(0, 6);
		let s = '';
		shown.forEach(({ v, pow }, i) => {
			const abs = Math.abs(v);
			const coef = pow && abs === 1 ? '' : String(abs);
			s += (i === 0 ? (v < 0 ? '-' : '') : v < 0 ? ' - ' : ' + ') + coef + pow;
		});
		return parts.length > 6 ? s + ' + \\cdots' : s;
	});

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => fnSpec.f(x)], { strokeColor: colors.blue, strokeWidth: 3, highlight: false });
		board.create('functiongraph', [T], { strokeColor: colors.red, strokeWidth: 2.2, highlight: false });
		board.create('point', [() => centre, () => fnSpec.f(centre)], { name: 'a', size: 4, color: colors.red, fixed: true });
	}
</script>

<JSXBoard bbox={[-7, 4, 7, -4]} height={380} {setup} deps={[choice, n, a]} caption="Blue: the function. Red: its Taylor polynomial of degree n centred at a. Higher degree means a good fit over a wider stretch around a.">
	<div class="row">
		<label>
			Function:
			<select bind:value={choice}>
				{#each options as o (o.id)}
					<option value={o.id}>{o.label}</option>
				{/each}
			</select>
		</label>
	</div>
	<Slider label="degree n" bind:value={n} min={0} max={20} step={1} />
	<Slider label="centre a" bind:value={a} min={-6} max={6} step={0.1} />
	{#if centre !== a}
		<p class="note">The centre is limited to [{fnSpec.amin}, {fnSpec.amax}] for this function, so a = {centre}.</p>
	{/if}
	<div class="formula"><Tex math={`T_{${n}}(x) = ${formula}`} /></div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem;
		margin: 0.3rem 0;
	}
	.formula {
		margin-top: 0.4rem;
		overflow-x: auto;
		font-size: 0.95rem;
	}
	.note {
		margin: 0.2rem 0;
		font-size: 0.85rem;
		color: #8a94a6;
	}
	select {
		font: inherit;
		padding: 0.15rem 0.3rem;
	}
</style>
