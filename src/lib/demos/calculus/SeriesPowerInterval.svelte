<!--
	@component
	Partial sums of a power series next to the function it represents. Inside the interval of
	convergence (green on the x-axis) more terms hug the curve more tightly; outside, the
	partial sums fly off no matter how many terms you take.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const options = [
		{
			id: 'geom',
			label: '1/(1−x) = Σ xⁿ',
			tex: '\\frac{1}{1-x} = \\sum_{n=0}^{\\infty} x^n',
			f: (/** @type {number} */ x) => 1 / (1 - x),
			term: (/** @type {number} */ n, /** @type {number} */ x) => x ** n,
			start: 0,
			interval: [-1, 1],
			closed: [false, false],
			itex: '(-1,\\ 1)'
		},
		{
			id: 'half',
			label: '2/(2−x) = Σ (x/2)ⁿ',
			tex: '\\frac{2}{2-x} = \\sum_{n=0}^{\\infty} \\frac{x^n}{2^n}',
			f: (/** @type {number} */ x) => 2 / (2 - x),
			term: (/** @type {number} */ n, /** @type {number} */ x) => (x / 2) ** n,
			start: 0,
			interval: [-2, 2],
			closed: [false, false],
			itex: '(-2,\\ 2)'
		},
		{
			id: 'log',
			label: 'ln(1+x) = Σ (−1)ⁿ⁺¹ xⁿ/n',
			tex: '\\ln(1+x) = \\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1} x^n}{n}',
			f: (/** @type {number} */ x) => (x > -1 ? Math.log(1 + x) : NaN),
			term: (/** @type {number} */ n, /** @type {number} */ x) => ((-1) ** (n + 1) * x ** n) / n,
			start: 1,
			interval: [-1, 1],
			closed: [false, true],
			itex: '(-1,\\ 1]'
		},
		{
			id: 'atan',
			label: 'arctan x = Σ (−1)ⁿ x²ⁿ⁺¹/(2n+1)',
			tex: '\\arctan x = \\sum_{n=0}^{\\infty} \\frac{(-1)^n x^{2n+1}}{2n+1}',
			f: Math.atan,
			term: (/** @type {number} */ n, /** @type {number} */ x) => ((-1) ** n * x ** (2 * n + 1)) / (2 * n + 1),
			start: 0,
			interval: [-1, 1],
			closed: [true, true],
			itex: '[-1,\\ 1]'
		},
		{
			id: 'exp',
			label: 'eˣ = Σ xⁿ/n!',
			tex: 'e^x = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!}',
			f: Math.exp,
			term: (/** @type {number} */ n, /** @type {number} */ x) => {
				let t = 1;
				for (let k = 1; k <= n; k++) t *= x / k;
				return t;
			},
			start: 0,
			interval: [-Infinity, Infinity],
			closed: [false, false],
			itex: '(-\\infty,\\ \\infty)'
		}
	];

	let choice = $state('geom');
	let N = $state(5);
	let x0 = $state(0.5);

	const s = $derived(options.find((o) => o.id === choice) ?? options[0]);
	/** partial sum with N terms @param {number} x */
	const S = (x) => {
		let total = 0;
		for (let n = s.start; n < s.start + N; n++) total += s.term(n, x);
		return total;
	};
	const sx = $derived(S(x0));
	const fx = $derived(s.f(x0));

	/** @param {any} board */
	function setup(board) {
		const lo = () => Math.max(s.interval[0], -5);
		const hi = () => Math.min(s.interval[1], 5);
		// interval of convergence on the x-axis
		const a = board.create('point', [lo, 0], { visible: false });
		const b = board.create('point', [hi, 0], { visible: false });
		board.create('segment', [a, b], { strokeColor: colors.green, strokeWidth: 7, strokeOpacity: 0.45, highlight: false });
		const endStyle = (/** @type {number} */ i) => ({
			size: 5,
			strokeColor: colors.green,
			fillColor: () => (s.closed[i] ? colors.green : '#ffffff'),
			name: '',
			fixed: true,
			visible: () => Number.isFinite(s.interval[i]),
			highlight: false
		});
		board.create('point', [lo, 0], endStyle(0));
		board.create('point', [hi, 0], endStyle(1));

		board.create('functiongraph', [(/** @type {number} */ x) => s.f(x)], { strokeColor: colors.blue, strokeWidth: 3, highlight: false });
		board.create('functiongraph', [(/** @type {number} */ x) => S(x)], { strokeColor: colors.red, strokeWidth: 2, dash: 2, highlight: false });
		board.create('point', [() => x0, () => S(x0)], { name: '', size: 4, color: colors.red, fixed: true });
		board.create('segment', [[() => x0, 0], [() => x0, () => S(x0)]], { strokeColor: colors.gray, dash: 1, highlight: false });
	}
</script>

<JSXBoard bbox={[-4, 5, 4, -3]} height={360} {setup} deps={[choice, N, x0]} caption="Blue: the function. Dashed red: the partial sum with N terms. Green bar on the x-axis: the interval of convergence (filled dot = endpoint included).">
	<div class="row">
		<label>
			Series:
			<select bind:value={choice}>
				{#each options as o (o.id)}
					<option value={o.id}>{o.label}</option>
				{/each}
			</select>
		</label>
		<Tex math={s.tex} />
	</div>
	<Slider label="N (terms)" bind:value={N} min={1} max={40} step={1} />
	<Slider label="x" tex bind:value={x0} min={-3} max={3} step={0.05} />
	<div class="row">
		<Tex math={`S_{${N}}(${x0.toFixed(2)}) = ${Math.abs(sx) > 1e6 ? sx.toExponential(2) : sx.toFixed(5)}`} />
		<Tex math={`f(${x0.toFixed(2)}) = ${Number.isFinite(fx) ? fx.toFixed(5) : '\\text{undefined}'}`} />
		<span class="ivl"><Tex math={`\\text{interval: } ${s.itex}`} /></span>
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
	.ivl {
		color: #2a9d8f;
	}
	select {
		font: inherit;
		padding: 0.15rem 0.3rem;
	}
</style>
