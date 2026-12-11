<!--
	@component
	The vertical line test: sweep a vertical line across a curve and count how many
	times it hits. One hit everywhere means the curve is the graph of a function.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const shapes = [
		{ id: 'parabola', name: 'Parabola', tex: 'y = \\tfrac12 x^2 - 2' },
		{ id: 'cubic', name: 'Cubic', tex: 'y = \\tfrac14 x^3 - x' },
		{ id: 'circle', name: 'Circle', tex: 'x^2 + y^2 = 4' },
		{ id: 'sideways', name: 'Sideways parabola', tex: 'x = \\tfrac12 y^2 - 2' }
	];

	let shape = $state('parabola');
	let xv = $state(1);

	/** y-values where the vertical line x = xv meets the current shape */
	const hits = $derived.by(() => {
		if (shape === 'parabola') return [xv * xv / 2 - 2];
		if (shape === 'cubic') return [xv ** 3 / 4 - xv];
		if (shape === 'circle') {
			const r = 4 - xv * xv;
			if (r < 0) return [];
			return r < 1e-9 ? [0] : [Math.sqrt(r), -Math.sqrt(r)];
		}
		const r = 2 * (xv + 2);
		if (r < 0) return [];
		return r < 1e-9 ? [0] : [Math.sqrt(r), -Math.sqrt(r)];
	});

	const isFunction = $derived(shape === 'parabola' || shape === 'cubic');

	/** @param {any} board */
	function setup(board) {
		const graphs = {
			parabola: board.create('functiongraph', [(/** @type {number} */ x) => x * x / 2 - 2], { strokeColor: colors.blue, highlight: false }),
			cubic: board.create('functiongraph', [(/** @type {number} */ x) => x ** 3 / 4 - x], { strokeColor: colors.blue, highlight: false }),
			circle: board.create('circle', [[0, 0], 2], { strokeColor: colors.blue, strokeWidth: 2.5, fixed: true, highlight: false }),
			sideways: board.create('curve', [(/** @type {number} */ t) => t * t / 2 - 2, (/** @type {number} */ t) => t, -5, 5], {
				strokeColor: colors.blue,
				strokeWidth: 2.5,
				highlight: false
			})
		};
		const top = board.create('point', [() => xv, 10], { visible: false });
		const bottom = board.create('point', [() => xv, -10], { visible: false });
		board.create('line', [top, bottom], { strokeColor: colors.red, strokeWidth: 2, dash: 2, fixed: true, highlight: false });
		const dots = [0, 1].map((i) =>
			board.create('point', [() => xv, () => hits[i] ?? 0], {
				name: '',
				fixed: true,
				size: 5,
				color: colors.red
			})
		);
		return () => {
			for (const [id, g] of Object.entries(graphs)) g.setAttribute({ visible: id === shape });
			dots.forEach((d, i) => d.setAttribute({ visible: i < hits.length }));
		};
	}
</script>

<JSXBoard bbox={[-4.5, 4, 4.5, -4]} height={360} keepAspectRatio {setup} deps={{ shape, xv }} caption="Pick a curve and sweep the red vertical line. A function never lets the line hit the curve twice.">
	<div class="choices">
		{#each shapes as s (s.id)}
			<button class:active={shape === s.id} onclick={() => (shape = s.id)}>{s.name}</button>
		{/each}
	</div>
	<Slider label="x" tex bind:value={xv} min={-4} max={4} step={0.05} />
	<div class="readout">
		<Tex math={shapes.find((s) => s.id === shape)?.tex ?? ''} />
		<span>
			The line <Tex math={`x = ${xv.toFixed(2)}`} /> meets the curve <strong>{hits.length}</strong>
			{hits.length === 1 ? 'time' : 'times'}.
		</span>
		<span class:ok={isFunction} class:bad={!isFunction}>
			{isFunction ? 'Every vertical line hits once: a function.' : 'Some vertical lines hit twice: not a function of x.'}
		</span>
	</div>
</JSXBoard>

<style>
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.25rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		cursor: pointer;
	}
	button.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.2rem;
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
