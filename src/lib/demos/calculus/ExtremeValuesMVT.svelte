<!--
	@component
	Extreme values and the Mean Value Theorem on a closed interval [a, b] for the cubic
	f(x) = 0.2x³ − 0.3x² − 1.2x + 1 (critical points at x = −1 and x = 2).
	Shows the absolute max/min on [a, b] and every point c where the tangent is parallel
	to the secant through the endpoints.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const f = (/** @type {number} */ x) => 0.2 * x ** 3 - 0.3 * x ** 2 - 1.2 * x + 1;
	const df = (/** @type {number} */ x) => 0.6 * x ** 2 - 0.6 * x - 1.2;

	let a = $state(-2);
	let b = $state(3);

	const lo = $derived(Math.min(a, b));
	const hi = $derived(Math.max(a, b) === lo ? lo + 0.01 : Math.max(a, b));
	const m = $derived((f(hi) - f(lo)) / (hi - lo));

	// f'(c) = m  ->  0.6c² − 0.6c − (1.2 + m) = 0
	const cs = $derived.by(() => {
		const disc = 0.36 + 2.4 * (1.2 + m);
		if (disc < 0) return [];
		const r = Math.sqrt(disc);
		return [(0.6 - r) / 1.2, (0.6 + r) / 1.2].filter((c) => c > lo + 1e-9 && c < hi - 1e-9);
	});

	// candidates for absolute extrema: endpoints and critical points inside
	const candidates = $derived([lo, hi, ...[-1, 2].filter((c) => c > lo && c < hi)]);
	const xmax = $derived(candidates.reduce((p, q) => (f(q) > f(p) ? q : p)));
	const xmin = $derived(candidates.reduce((p, q) => (f(q) < f(p) ? q : p)));

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [f], { strokeColor: colors.gray, strokeWidth: 1.5, strokeOpacity: 0.5 });
		board.create('functiongraph', [f, () => lo, () => hi], { strokeColor: colors.blue, strokeWidth: 3 });
		const A = board.create('point', [() => lo, () => f(lo)], { name: 'a', fixed: true, color: colors.ink, size: 3 });
		const B = board.create('point', [() => hi, () => f(hi)], { name: 'b', fixed: true, color: colors.ink, size: 3 });
		board.create('segment', [A, B], { strokeColor: colors.purple, strokeWidth: 2 });
		const tangents = [0, 1].map((i) => {
			const P = board.create('point', [() => cs[i] ?? 0, () => f(cs[i] ?? 0)], { name: `c${i + 1}`, fixed: true, color: colors.purple, size: 3 });
			const line = board.create('line', [P, () => [(cs[i] ?? 0) + 1, f(cs[i] ?? 0) + m]], { strokeColor: colors.purple, dash: 2, strokeWidth: 1.5 });
			return [P, line];
		});
		board.create('point', [() => xmax, () => f(xmax)], { name: 'max', fixed: true, color: colors.green, size: 5 });
		board.create('point', [() => xmin, () => f(xmin)], { name: 'min', fixed: true, color: colors.red, size: 5 });
		return () => {
			tangents.forEach(([P, line], i) => {
				const visible = i < cs.length;
				P.setAttribute({ visible });
				line.setAttribute({ visible });
			});
		};
	}

	const fmt = (/** @type {number} */ v) => v.toFixed(2);
</script>

<JSXBoard bbox={[-3.5, 4.5, 4.5, -4]} height={380} {setup} deps={[a, b]} caption="Green: absolute maximum on [a, b]. Red: absolute minimum. Purple: the secant, and the tangent(s) parallel to it promised by the Mean Value Theorem.">
	<Slider label="a" tex bind:value={a} min={-3} max={4} step={0.05} />
	<Slider label="b" tex bind:value={b} min={-3} max={4} step={0.05} />
	<div class="readout">
		<Tex math={`\\text{secant slope} = ${fmt(m)}`} />
		<span class="mvt"><Tex math={cs.length ? `f'(c) = ${fmt(m)} \\text{ at } c = ${cs.map(fmt).join(',\\ ')}` : '\\text{no } c'} /></span>
		<span class="max"><Tex math={`\\max = f(${fmt(xmax)}) = ${fmt(f(xmax))}`} /></span>
		<span class="min"><Tex math={`\\min = f(${fmt(xmin)}) = ${fmt(f(xmin))}`} /></span>
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.6rem 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.mvt {
		color: #7b61c9;
	}
	.max {
		color: #2a9d8f;
	}
	.min {
		color: #e05d5d;
	}
</style>
