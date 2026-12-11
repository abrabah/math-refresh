<!--
	@component
	Solving sin x = k or cos x = k graphically: the horizontal line y = k cuts the curve
	at every solution. Shows the solutions in [0, 2π) and the principal value
	(arcsin k or arccos k) that a calculator returns.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const TAU = 2 * Math.PI;

	let k = $state(0.5);
	let fname = $state('sin');

	const f = (/** @type {number} */ x) => (fname === 'sin' ? Math.sin(x) : Math.cos(x));
	const principal = $derived(fname === 'sin' ? Math.asin(k) : Math.acos(k));

	/** Solutions in [0, 2π), sorted and without duplicates. */
	const sols = $derived.by(() => {
		const p = principal;
		const raw = fname === 'sin' ? [p, Math.PI - p] : [p, TAU - p];
		const norm = raw.map((x) => {
			let y = ((x % TAU) + TAU) % TAU;
			if (Math.abs(y - TAU) < 1e-9) y = 0;
			return y;
		});
		norm.sort((a, b) => a - b);
		return norm.filter((x, i) => i === 0 || Math.abs(x - norm[i - 1]) > 1e-9);
	});

	const deg = (/** @type {number} */ x) => ((x * 180) / Math.PI).toFixed(1);
	const fn = $derived(fname === 'sin' ? '\\sin' : '\\cos');
	const inv = $derived(fname === 'sin' ? '\\arcsin' : '\\arccos');
	const general = $derived(
		fname === 'sin'
			? `x = ${inv}(k) + 2\\pi n \\ \\text{ or } \\ x = \\pi - ${inv}(k) + 2\\pi n`
			: `x = \\pm ${inv}(k) + 2\\pi n`
	);

	/** @param {any} board */
	function setup(board) {
		const axis = { strokeColor: '#9aa3b2', strokeWidth: 1, fixed: true, highlight: false };
		board.create('segment', [[-2, 0], [7, 0]], axis);
		board.create('segment', [[0, -1.6], [0, 1.6]], axis);
		const label = { fixed: true, highlight: false, fontSize: 12, strokeColor: '#6b7280' };
		/** @type {[number, string][]} */
		const ticks = [
			[-Math.PI / 2, '−π/2'],
			[Math.PI / 2, 'π/2'],
			[Math.PI, 'π'],
			[(3 * Math.PI) / 2, '3π/2'],
			[TAU, '2π']
		];
		for (const [x, txt] of ticks) {
			board.create('segment', [[x, -0.06], [x, 0.06]], axis);
			board.create('text', [x - 0.15, -0.22, txt], label);
		}
		board.create('text', [-0.3, 1, '1'], label);
		board.create('text', [-0.42, -1, '−1'], label);

		// the interval [0, 2π) is highlighted
		board.create('functiongraph', [f, -2, 7], { strokeColor: colors.blue, strokeOpacity: 0.25, strokeWidth: 2, highlight: false });
		board.create('functiongraph', [f, 0, TAU], { strokeColor: colors.blue, strokeWidth: 3, highlight: false });
		board.create('line', [[0, () => k], [1, () => k]], { strokeColor: colors.purple, strokeWidth: 2, dash: 2, fixed: true, highlight: false });
		board.create('text', [6.55, () => k + 0.13, 'y = k'], { ...label, strokeColor: colors.purple });

		// principal value
		board.create('segment', [[() => principal, 0], [() => principal, () => k]], { strokeColor: colors.gold, dash: 1, highlight: false });
		board.create('point', [() => principal, () => k], { name: '', size: 7, fillOpacity: 0, strokeColor: colors.gold, strokeWidth: 2, fixed: true });

		// solutions in [0, 2π)
		const pts = [0, 1].map((i) =>
			board.create('point', [() => sols[Math.min(i, sols.length - 1)], () => k], { name: '', size: 4, color: colors.red, fixed: true })
		);
		const drops = [0, 1].map((i) =>
			board.create('segment', [[() => sols[Math.min(i, sols.length - 1)], 0], [() => sols[Math.min(i, sols.length - 1)], () => k]], {
				strokeColor: colors.red,
				dash: 1,
				highlight: false
			})
		);
		return () => {
			const two = sols.length > 1;
			pts[1].setAttribute({ visible: two });
			drops[1].setAttribute({ visible: two });
		};
	}
</script>

<JSXBoard
	bbox={[-2, 1.6, 7, -1.6]}
	height={300}
	axis={false}
	{setup}
	deps={[k, fname]}
	caption="The line y = k (purple) meets the curve at every solution. Red: solutions in [0, 2π). Gold ring: the principal value from the inverse function."
>
	<div class="switch">
		<button type="button" class:active={fname === 'sin'} onclick={() => (fname = 'sin')}>sin x = k</button>
		<button type="button" class:active={fname === 'cos'} onclick={() => (fname = 'cos')}>cos x = k</button>
	</div>
	<Slider label="k" tex bind:value={k} min={-1} max={1} step={0.01} digits={2} />
	<div class="readout">
		<span class="red">
			<Tex math={`${fn} x = ${k.toFixed(2)} \\text{ on } [0, 2\\pi): \\ x \\approx ${sols.map((x) => `${x.toFixed(3)}\\ (${deg(x)}^\\circ)`).join(',\\ ')}`} />
		</span>
		<span class="gold">
			<Tex math={`${inv}(${k.toFixed(2)}) \\approx ${principal.toFixed(3)}\\ (${deg(principal)}^\\circ)`} />
		</span>
		<Tex math={`\\text{all solutions: } ${general}`} />
	</div>
</JSXBoard>

<style>
	.switch {
		display: flex;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	.switch button {
		font: 0.85rem var(--font-ui);
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	.switch button.active {
		background: var(--accent);
		color: #fff;
		border-color: var(--accent);
	}
	.readout {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.red {
		color: #e05d5d;
	}
	.gold {
		color: #b8860b;
	}
</style>
