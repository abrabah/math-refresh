<!--
	@component
	The two big questions of calculus side by side, linked by one time slider:
	left, the slope of the position graph (rate of change); right, the area
	under the velocity graph (accumulation). The slope on the left always equals
	the height on the right, and the area on the right always equals the height on the left.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const s = (/** @type {number} */ t) => t ** 3 / 3 - 2 * t ** 2 + 5 * t;
	const v = (/** @type {number} */ t) => t * t - 4 * t + 5;

	let T = $state(1);

	/** @param {any} board */
	function setupPosition(board) {
		board.create('functiongraph', [s, 0, 5.2], { strokeColor: colors.blue, highlight: false });
		const P = board.create('point', [() => T, () => s(T)], {
			name: '',
			fixed: true,
			color: colors.red,
			size: 4
		});
		board.create('line', [P, () => [T + 1, s(T) + v(T)]], {
			strokeColor: colors.red,
			dash: 2,
			strokeWidth: 2,
			highlight: false
		});
	}

	/** @param {any} board */
	function setupVelocity(board) {
		const area = board.create('curve', [[0], [0]], {
			fillColor: colors.green,
			fillOpacity: 0.3,
			strokeWidth: 0,
			highlight: false
		});
		area.updateDataArray = function () {
			const xs = [0];
			const ys = [0];
			const n = 80;
			for (let i = 0; i <= n; i++) {
				const t = (T * i) / n;
				xs.push(t);
				ys.push(v(t));
			}
			xs.push(T);
			ys.push(0);
			this.dataX = xs;
			this.dataY = ys;
		};
		board.create('functiongraph', [v, 0, 5.2], { strokeColor: colors.purple, highlight: false });
		const top = board.create('point', [() => T, () => v(T)], {
			name: '',
			fixed: true,
			color: colors.red,
			size: 4
		});
		const foot = board.create('point', [() => T, 0], { visible: false });
		board.create('segment', [foot, top], { strokeColor: colors.red, dash: 1, highlight: false });
	}
</script>

<div class="pair">
	<JSXBoard
		bbox={[-0.6, 19, 5.5, -2.5]}
		height={280}
		setup={setupPosition}
		deps={T}
		caption="Position s(t) in metres. Question 1: how steep is it right now?"
	/>
	<JSXBoard
		bbox={[-0.6, 11, 5.5, -1.3]}
		height={280}
		setup={setupVelocity}
		deps={T}
		caption="Speed v(t) in m/s. Question 2: how much has piled up so far?"
	/>
</div>
<div class="panel">
	<Slider label="t" tex bind:value={T} min={0.05} max={5} step={0.01} digits={2} unit=" s" />
	<div class="readout">
		<span><Tex math={`\\text{slope of the tangent} = ${v(T).toFixed(2)}`} /></span>
		<span><Tex math={`v(${T.toFixed(2)}) = ${v(T).toFixed(2)}`} /></span>
	</div>
	<div class="readout">
		<span><Tex math={`\\text{green area} = ${s(T).toFixed(2)}`} /></span>
		<span><Tex math={`s(${T.toFixed(2)}) = ${s(T).toFixed(2)}`} /></span>
	</div>
</div>

<style>
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 0.75rem;
	}
	.pair :global(.plot) {
		margin: 0.5rem 0 0;
	}
	.panel {
		margin: 0.5rem 0 1.5rem;
		padding: 0.6rem 0.8rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.3rem;
		font-size: 0.95rem;
	}
</style>
