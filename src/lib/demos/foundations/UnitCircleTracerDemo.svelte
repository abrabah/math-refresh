<!--
	@component
	Drag the point P around the unit circle (or use the slider / angle buttons).
	Its coordinates are (cos θ, sin θ). To the right, the sine (red) and cosine (green)
	curves are traced out as θ runs from 0 to 2π.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { start = Math.PI / 6 } = $props();

	const TAU = 2 * Math.PI;
	const X0 = 1.7; // x-position on the board where the graph's θ = 0 sits

	let theta = $state(Math.PI / 6);

	const deg = $derived((theta * 180) / Math.PI);
	const c = $derived(Math.cos(theta));
	const s = $derived(Math.sin(theta));
	const t = $derived(Math.abs(c) < 1e-3 ? null : s / c);
	const fmt = (/** @type {number} */ v) => (Math.abs(v) < 5e-4 ? '0.000' : v.toFixed(3));

	const quadrant = $derived.by(() => {
		const d = Math.round(deg * 1000) / 1000;
		if (d % 90 === 0) return 'on an axis';
		if (d < 90) return 'quadrant I';
		if (d < 180) return 'quadrant II';
		if (d < 270) return 'quadrant III';
		return 'quadrant IV';
	});

	const presets = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 270, 315];

	/** @param {any} board */
	function setup(board) {
		theta = start;
		const O = board.create('point', [0, 0], { visible: false, fixed: true });
		const A = board.create('point', [0.28, 0], { visible: false, fixed: true });

		// axes (drawn by hand so the graph part can be labelled in radians)
		const axis = { strokeColor: '#9aa3b2', strokeWidth: 1, fixed: true, highlight: false };
		board.create('segment', [[-1.35, 0], [X0 + TAU + 0.35, 0]], axis);
		board.create('segment', [[0, -1.35], [0, 1.35]], axis);
		board.create('segment', [[X0, -1.35], [X0, 1.35]], axis);
		const label = { fixed: true, highlight: false, fontSize: 12, strokeColor: '#6b7280' };
		/** @type {[number, string][]} */
		const ticks = [
			[Math.PI / 2, 'π/2'],
			[Math.PI, 'π'],
			[(3 * Math.PI) / 2, '3π/2'],
			[TAU, '2π']
		];
		for (const [x, txt] of ticks) {
			board.create('segment', [[X0 + x, -0.06], [X0 + x, 0.06]], axis);
			board.create('text', [X0 + x - 0.15, -0.22, txt], label);
		}
		board.create('text', [X0 - 0.3, 1, '1'], label);
		board.create('text', [X0 - 0.4, -1, '−1'], label);
		board.create('text', [X0 + TAU + 0.12, 0.15, 'θ'], label);

		// unit circle and the moving point
		const circle = board.create('circle', [O, 1], { strokeColor: colors.gray, strokeWidth: 1.5, fixed: true, highlight: false });
		const P = board.create('glider', [Math.cos(start), Math.sin(start), circle], { name: 'P', size: 5, color: colors.purple });
		P.on('drag', () => {
			let a = Math.atan2(P.Y(), P.X());
			if (a < 0) a += TAU;
			theta = a;
		});
		const foot = board.create('point', [() => P.X(), 0], { visible: false });
		board.create('segment', [O, P], { strokeColor: colors.ink, strokeWidth: 1.5, highlight: false });
		board.create('segment', [O, foot], { strokeColor: colors.green, strokeWidth: 4, highlight: false });
		board.create('segment', [foot, P], { strokeColor: colors.red, strokeWidth: 4, highlight: false });
		board.create('arc', [O, A, P], { strokeColor: colors.purple, strokeWidth: 2, highlight: false });

		// faint full curves, then the traced part from 0 to θ
		const sinG = (/** @type {number} */ x) => Math.sin(x - X0);
		const cosG = (/** @type {number} */ x) => Math.cos(x - X0);
		board.create('functiongraph', [sinG, X0, X0 + TAU], { strokeColor: colors.red, strokeOpacity: 0.2, strokeWidth: 1.5, highlight: false });
		board.create('functiongraph', [cosG, X0, X0 + TAU], { strokeColor: colors.green, strokeOpacity: 0.2, strokeWidth: 1.5, highlight: false });
		board.create('functiongraph', [sinG, X0, () => X0 + theta], { strokeColor: colors.red, strokeWidth: 3, highlight: false });
		board.create('functiongraph', [cosG, X0, () => X0 + theta], { strokeColor: colors.green, strokeWidth: 3, highlight: false, dash: 2 });

		const S = board.create('point', [() => X0 + theta, () => Math.sin(theta)], { name: '', size: 4, color: colors.red, fixed: true });
		board.create('point', [() => X0 + theta, () => Math.cos(theta)], { name: '', size: 3, color: colors.green, fixed: true });
		board.create('segment', [P, S], { strokeColor: colors.red, dash: 1, strokeWidth: 1, strokeOpacity: 0.6, highlight: false });

		return () => {
			if (Math.hypot(P.X() - Math.cos(theta), P.Y() - Math.sin(theta)) > 1e-6) {
				P.moveTo([Math.cos(theta), Math.sin(theta)]);
			}
		};
	}
</script>

<JSXBoard
	bbox={[-1.45, 1.5, X0 + TAU + 0.45, -1.5]}
	height={260}
	axis={false}
	keepAspectRatio
	{setup}
	deps={theta}
	caption="Drag P around the circle. Its x-coordinate (green) is cos θ and its y-coordinate (red) is sin θ; the graphs on the right record them as θ grows."
>
	<Slider label="\theta" tex bind:value={theta} min={0} max={TAU} step={0.01} digits={2} unit=" rad" />
	<div class="presets">
		{#each presets as d (d)}
			<button type="button" class:active={Math.abs(deg - d) < 0.01} onclick={() => (theta = (d * Math.PI) / 180)}>{d}°</button>
		{/each}
	</div>
	<div class="readout">
		<Tex math={`\\theta = ${deg.toFixed(1)}^\\circ = ${theta.toFixed(3)}\\text{ rad} = ${(theta / Math.PI).toFixed(3)}\\pi`} />
		<span class="muted">({quadrant})</span>
	</div>
	<div class="readout">
		<span class="green"><Tex math={`\\cos\\theta = ${fmt(c)}`} /></span>
		<span class="red"><Tex math={`\\sin\\theta = ${fmt(s)}`} /></span>
		<Tex math={t === null ? `\\tan\\theta \\text{ undefined}` : `\\tan\\theta = ${fmt(t)}`} />
		<Tex math={`P = (${fmt(c)},\\ ${fmt(s)})`} />
	</div>
</JSXBoard>

<style>
	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
		margin: 0.4rem 0;
	}
	.presets button {
		font: 0.8rem var(--font-ui);
		padding: 0.15rem 0.45rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	.presets button.active {
		background: var(--accent);
		color: #fff;
		border-color: var(--accent);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 1.2rem;
		margin-top: 0.3rem;
		font-size: 0.95rem;
	}
	.muted {
		color: var(--text-muted);
		font: 0.85rem var(--font-ui);
	}
	.green {
		color: #2a9d8f;
	}
	.red {
		color: #e05d5d;
	}
</style>
