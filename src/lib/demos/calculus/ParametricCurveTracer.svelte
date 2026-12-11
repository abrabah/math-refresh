<!--
	@component
	A parametric curve (x(t), y(t)) traced out as the time t increases, with the velocity
	vector (x'(t), y'(t)) drawn at the moving point and the slope dy/dx = y'(t)/x'(t).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const TAU = 2 * Math.PI;
	const options = [
		{ id: 'circle', label: 'Circle', tex: 'x = 2\\cos t,\\quad y = 2\\sin t', x: (/** @type {number} */ t) => 2 * Math.cos(t), y: (/** @type {number} */ t) => 2 * Math.sin(t), tmax: TAU },
		{ id: 'ellipse', label: 'Ellipse', tex: 'x = 3\\cos t,\\quad y = 1.5\\sin t', x: (/** @type {number} */ t) => 3 * Math.cos(t), y: (/** @type {number} */ t) => 1.5 * Math.sin(t), tmax: TAU },
		{ id: 'cycloid', label: 'Cycloid (rolling wheel)', tex: 'x = t - \\sin t,\\quad y = 1 - \\cos t', x: (/** @type {number} */ t) => t - Math.sin(t) - 6, y: (/** @type {number} */ t) => 1 - Math.cos(t), tmax: 2 * TAU, shift: 6 },
		{ id: 'lissajous', label: 'Lissajous figure', tex: 'x = 3\\sin 3t,\\quad y = 2.5\\sin 2t', x: (/** @type {number} */ t) => 3 * Math.sin(3 * t), y: (/** @type {number} */ t) => 2.5 * Math.sin(2 * t), tmax: TAU },
		{ id: 'projectile', label: 'Thrown ball', tex: 'x = 2t - 5,\\quad y = 3t - 1.2t^2 - 2', x: (/** @type {number} */ t) => 2 * t - 5, y: (/** @type {number} */ t) => 3 * t - 1.2 * t * t - 2, tmax: 4.4 }
	];

	let choice = $state('cycloid');
	let frac = $state(0.3);
	let showVelocity = $state(true);

	const c = $derived(options.find((o) => o.id === choice) ?? options[0]);
	const t = $derived(frac * c.tmax);
	const h = 1e-5;
	const dx = $derived((c.x(t + h) - c.x(t - h)) / (2 * h));
	const dy = $derived((c.y(t + h) - c.y(t - h)) / (2 * h));
	const shift = $derived(c.shift ?? 0);

	/** @param {any} board */
	function setup(board) {
		// faint full curve, then the part traced so far
		board.create('curve', [(/** @type {number} */ s) => c.x(s), (/** @type {number} */ s) => c.y(s), 0, () => c.tmax], { strokeColor: colors.gray, strokeOpacity: 0.35, strokeWidth: 1.5, highlight: false });
		board.create('curve', [(/** @type {number} */ s) => c.x(s), (/** @type {number} */ s) => c.y(s), 0, () => t], { strokeColor: colors.blue, strokeWidth: 3, highlight: false });
		const P = board.create('point', [() => c.x(t), () => c.y(t)], { name: 'P', size: 5, color: colors.red, fixed: true });
		board.create('arrow', [P, [() => c.x(t) + 0.5 * dx, () => c.y(t) + 0.5 * dy]], {
			strokeColor: colors.green,
			strokeWidth: 3,
			visible: () => showVelocity,
			highlight: false
		});
	}
</script>

<JSXBoard bbox={[-6.5, 3.6, 6.5, -3.6]} height={360} keepAspectRatio {setup} deps={[choice, frac, showVelocity]} caption="Move the time slider to trace the curve. The green arrow is the velocity vector (x′(t), y′(t)), drawn at half length; it is always tangent to the curve.">
	<div class="row">
		<label>
			Curve:
			<select bind:value={choice}>
				{#each options as o (o.id)}
					<option value={o.id}>{o.label}</option>
				{/each}
			</select>
		</label>
		<Tex math={c.tex} />
		<label><input type="checkbox" bind:checked={showVelocity} /> velocity vector</label>
	</div>
	<Slider label="t" tex bind:value={frac} min={0} max={1} step={0.002} digits={2} unit=" × t_max" />
	<div class="row">
		<Tex math={`t = ${t.toFixed(2)}`} />
		<Tex math={`(x, y) = (${(c.x(t) + shift).toFixed(2)},\\ ${c.y(t).toFixed(2)})`} />
		<Tex math={`(x', y') = (${dx.toFixed(2)},\\ ${dy.toFixed(2)})`} />
		<Tex math={Math.abs(dx) < 1e-3 ? '\\frac{dy}{dx}\\ \\text{undefined}' : `\\frac{dy}{dx} = ${(dy / dx).toFixed(2)}`} />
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
