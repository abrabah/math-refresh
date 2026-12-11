<!--
	@component
	The ε–δ game for lim_{x→2} x² = 4. The challenger picks a tolerance ε (horizontal band);
	you pick δ (vertical strip). You win if the graph above the strip stays inside the band.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const a = 2;
	const L = 4;
	const f = (/** @type {number} */ x) => x * x;

	let eps = $state(1);
	let delta = $state(0.5);

	// the largest δ that works for x² near 2: need x² < 4 + ε on the right and x² > 4 - ε on the left
	const bestDelta = $derived(Math.min(Math.sqrt(L + eps) - a, a - Math.sqrt(Math.max(L - eps, 0))));
	const worst = $derived(Math.max(Math.abs(f(a + delta) - L), Math.abs(f(a - delta) - L)));
	const wins = $derived(delta <= bestDelta + 1e-12);

	/** @param {any} board */
	function setup(board) {
		const band = (/** @type {number} */ s) => [() => [-10, L + s * eps], () => [10, L + s * eps]];
		const bandPts = [
			board.create('point', [-10, () => L - eps], { visible: false }),
			board.create('point', [10, () => L - eps], { visible: false }),
			board.create('point', [10, () => L + eps], { visible: false }),
			board.create('point', [-10, () => L + eps], { visible: false })
		];
		board.create('polygon', bandPts, {
			fillColor: colors.orange,
			fillOpacity: 0.18,
			borders: { strokeWidth: 0 },
			vertices: { visible: false },
			highlight: false
		});
		board.create('line', band(1), {
			strokeColor: colors.orange,
			dash: 2,
			strokeWidth: 1,
			highlight: false
		});
		board.create('line', band(-1), {
			strokeColor: colors.orange,
			dash: 2,
			strokeWidth: 1,
			highlight: false
		});
		const stripPts = [
			board.create('point', [() => a - delta, -10], { visible: false }),
			board.create('point', [() => a + delta, -10], { visible: false }),
			board.create('point', [() => a + delta, 20], { visible: false }),
			board.create('point', [() => a - delta, 20], { visible: false })
		];
		board.create('polygon', stripPts, {
			fillColor: colors.blue,
			fillOpacity: 0.12,
			borders: { strokeWidth: 0 },
			vertices: { visible: false },
			highlight: false
		});
		board.create('functiongraph', [f, -1, 4], {
			strokeColor: colors.gray,
			strokeWidth: 1.5,
			highlight: false
		});
		const piece = board.create('functiongraph', [f, () => a - delta, () => a + delta], {
			strokeColor: colors.green,
			strokeWidth: 4,
			highlight: false
		});
		board.create('point', [a, L], {
			name: '(2, 4)',
			fixed: true,
			size: 3,
			color: colors.ink,
			label: { offset: [-50, 12] }
		});
		const refresh = () => piece.setAttribute({ strokeColor: wins ? colors.green : colors.red });
		refresh();
		return refresh;
	}
</script>

<JSXBoard
	bbox={[0.4, 7.5, 3.4, 0.5]}
	height={340}
	{setup}
	deps={[eps, delta]}
	caption="Orange band: outputs within ε of 4. Blue strip: inputs within δ of 2. Win when the thick piece of graph stays inside the band."
>
	<Slider label="\varepsilon" tex bind:value={eps} min={0.05} max={2.5} step={0.01} digits={2} />
	<Slider label="\delta" tex bind:value={delta} min={0.01} max={1} step={0.005} digits={3} />
	<div class="readout">
		<Tex math={`\\max_{|x-2|<\\delta} |x^2 - 4| \\approx ${worst.toFixed(3)}`} />
		<span class:ok={wins} class:bad={!wins}>
			{wins ? 'This δ works.' : 'Too wide: the graph leaves the band.'}
		</span>
		<Tex math={`\\text{largest working } \\delta \\approx ${bestDelta.toFixed(3)}`} />
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.ok {
		color: #2a9d8f;
		font-weight: 600;
	}
	.bad {
		color: #e05d5d;
		font-weight: 600;
	}
</style>
