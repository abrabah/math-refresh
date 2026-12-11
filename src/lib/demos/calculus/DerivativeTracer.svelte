<!--
	@component
	Trace the derivative of a function. Move x across the top graph: the slope of the
	tangent line is plotted as a point on the bottom graph, leaving a trail. Then reveal
	the formula you guessed (cos x for sin x, e^x for e^x, ...).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const fns = [
		{
			tex: '\\sin x',
			d: '\\cos x',
			f: Math.sin,
			df: Math.cos,
			x: [-6.5, 6.5],
			top: [-1.6, 1.6],
			bottom: [-1.6, 1.6]
		},
		{
			tex: '\\cos x',
			d: '-\\sin x',
			f: Math.cos,
			df: (/** @type {number} */ x) => -Math.sin(x),
			x: [-6.5, 6.5],
			top: [-1.6, 1.6],
			bottom: [-1.6, 1.6]
		},
		{
			tex: 'e^x',
			d: 'e^x',
			f: Math.exp,
			df: Math.exp,
			x: [-3, 2.2],
			top: [-0.6, 8],
			bottom: [-0.6, 8]
		},
		{
			tex: '2^x',
			d: '(\\ln 2)\\, 2^x',
			f: (/** @type {number} */ x) => 2 ** x,
			df: (/** @type {number} */ x) => Math.LN2 * 2 ** x,
			x: [-3, 3],
			top: [-0.6, 8],
			bottom: [-0.6, 8]
		},
		{
			tex: '\\ln x',
			d: '1/x',
			f: Math.log,
			df: (/** @type {number} */ x) => 1 / x,
			x: [0.15, 6],
			top: [-2.5, 2.2],
			bottom: [-0.5, 5]
		}
	];

	let which = $state(0);
	let t = $state(-6);
	let reveal = $state(false);

	const cur = $derived(fns[which]);
	const slope = (/** @type {number} */ x) =>
		(fns[which].f(x + 1e-6) - fns[which].f(x - 1e-6)) / 2e-6;
	const pad = (/** @type {number[]} */ r) => [r[0] - 0.3, r[1] + 0.3];

	function choose(/** @type {number} */ i) {
		which = i;
		t = fns[i].x[0];
		reveal = false;
	}

	/** @param {any} board */
	function setupTop(board) {
		const F = () => fns[which];
		board.create(
			'functiongraph',
			[(/** @type {number} */ x) => F().f(x), () => F().x[0], () => F().x[1]],
			{ strokeColor: colors.blue, highlight: false }
		);
		const P = board.create('point', [() => t, () => F().f(t)], {
			name: '',
			fixed: true,
			size: 4,
			color: colors.red
		});
		board.create('line', [P, () => [t + 1, F().f(t) + slope(t)]], {
			strokeColor: colors.red,
			dash: 2,
			strokeWidth: 2,
			highlight: false
		});
		const refresh = () => {
			const [x0, x1] = pad(F().x);
			board.setBoundingBox([x0, F().top[1], x1, F().top[0]], false);
		};
		refresh();
		return refresh;
	}

	/** @param {any} board */
	function setupBottom(board) {
		const F = () => fns[which];
		const guess = board.create(
			'functiongraph',
			[(/** @type {number} */ x) => F().df(x), () => F().x[0], () => F().x[1]],
			{
				strokeColor: colors.gray,
				dash: 2,
				strokeWidth: 2,
				highlight: false
			}
		);
		const trail = board.create('curve', [[0], [0]], {
			strokeColor: colors.green,
			strokeWidth: 3,
			highlight: false
		});
		trail.updateDataArray = function () {
			const [x0] = F().x;
			const n = 200;
			const xs = [];
			const ys = [];
			for (let i = 0; i <= n; i++) {
				const x = x0 + ((t - x0) * i) / n;
				xs.push(x);
				ys.push(slope(x));
			}
			this.dataX = xs;
			this.dataY = ys;
		};
		board.create('point', [() => t, () => slope(t)], {
			name: '',
			fixed: true,
			size: 4,
			color: colors.green
		});
		const refresh = () => {
			const [x0, x1] = pad(F().x);
			board.setBoundingBox([x0, F().bottom[1], x1, F().bottom[0]], false);
			guess.setAttribute({ visible: reveal });
		};
		refresh();
		return refresh;
	}
</script>

<div class="wrap">
	<div class="choices">
		{#each fns as fn, i (i)}
			<button class:active={which === i} onclick={() => choose(i)}>
				<Tex math={`f(x) = ${fn.tex}`} />
			</button>
		{/each}
	</div>
	<JSXBoard
		bbox={[-6.8, 1.6, 6.8, -1.6]}
		height={220}
		setup={setupTop}
		deps={[which, t]}
		caption="f and its tangent line at x"
	/>
	<JSXBoard
		bbox={[-6.8, 1.6, 6.8, -1.6]}
		height={220}
		setup={setupBottom}
		deps={[which, t, reveal]}
		caption="The slope of the tangent, traced as x moves: this is the graph of f′"
	/>
	<Slider label="x" tex bind:value={t} min={cur.x[0]} max={cur.x[1]} step={0.01} digits={2} />
	<div class="readout">
		<Tex math={`\\text{slope at } x = ${t.toFixed(2)}: \\ ${slope(t).toFixed(4)}`} />
		<label class="check"><input type="checkbox" bind:checked={reveal} /> reveal the formula</label>
		{#if reveal}
			<Tex math={`\\frac{d}{dx}\\, ${cur.tex} = ${cur.d}`} />
		{/if}
	</div>
</div>

<style>
	.wrap {
		margin: 1.5rem 0;
		padding: 0.6rem 0.8rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}
	.wrap :global(.plot) {
		margin: 0.4rem 0;
		box-shadow: none;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.choices button {
		padding: 0.25rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		cursor: pointer;
	}
	.choices button.active {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.check {
		display: inline-flex;
		gap: 0.4rem;
		align-items: center;
		font-size: 0.9rem;
	}
</style>
