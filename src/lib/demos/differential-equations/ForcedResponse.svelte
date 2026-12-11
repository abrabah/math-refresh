<!--
	@component
	y'' + b y' + 4 y = cos(ω t), starting from rest at y(0) = y0.
	Splits the solution into the transient (homogeneous part) and the steady state (particular part).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { solveSystem, fmt } from './ode.js';

	const c = 4;
	let b = $state(0.5);
	let w = $state(1.2);
	let y0 = $state(1);
	let showParts = $state(true);

	const Dn = $derived((c - w * w) ** 2 + (b * w) ** 2);
	const A = $derived((c - w * w) / Dn);
	const B = $derived((b * w) / Dn);
	const yp = (/** @type {number} */ t) => A * Math.cos(w * t) + B * Math.sin(w * t);
	const amp = $derived(1 / Math.sqrt(Dn));

	const sol = $derived(
		solveSystem((t, [y, v]) => [v, Math.cos(w * t) - b * v - c * y], 0, [y0, 0], 0.02, 1500, 1e4)
	);

	/** @param {any} board */
	function setup(board) {
		const total = board.create('curve', [[0], [0]], {
			strokeColor: colors.blue,
			strokeWidth: 2.6,
			fixed: true,
			highlight: false
		});
		total.updateDataArray = function () {
			this.dataX = sol.t;
			this.dataY = sol.x.map((x) => x[0]);
		};
		const trans = board.create('curve', [[0], [0]], {
			strokeColor: colors.orange,
			strokeWidth: 1.8,
			dash: 2,
			fixed: true,
			highlight: false
		});
		trans.updateDataArray = function () {
			this.dataX = showParts ? sol.t : [];
			this.dataY = showParts ? sol.x.map((x, i) => x[0] - yp(sol.t[i])) : [];
		};
		board.create('functiongraph', [(/** @type {number} */ t) => (showParts ? yp(t) : NaN), 0, 30], {
			strokeColor: colors.red,
			strokeWidth: 1.8,
			dash: 1
		});
		board.create('text', [29, -0.3, 't'], { fontSize: 13, fixed: true });
	}
</script>

<JSXBoard
	bbox={[-1, 3, 30.5, -3]}
	height={340}
	{setup}
	deps={[b, w, y0, showParts]}
	caption="Blue: full solution. Orange dashed: transient yₕ. Red dotted: steady state yₚ. Blue = orange + red."
>
	<div class="eq">
		<Tex
			math={`y'' + ${fmt(b)}\\,y' + 4y = \\cos(${fmt(w)}\\,t), \\quad y(0) = ${fmt(y0)},\\; y'(0) = 0`}
		/>
	</div>
	<Slider label="\omega" tex bind:value={w} min={0.2} max={4} step={0.02} />
	<Slider label="b" tex bind:value={b} min={0.1} max={3} step={0.05} />
	<Slider label="y(0)" tex bind:value={y0} min={-2} max={2} step={0.05} />
	<div class="row">
		<label><input type="checkbox" bind:checked={showParts} /> show the two parts</label>
		<span>
			<Tex
				math={`\\text{steady-state amplitude} = \\frac{1}{\\sqrt{(4 - \\omega^2)^2 + (b\\omega)^2}} = ${fmt(amp, 3)}`}
			/>
		</span>
	</div>
</JSXBoard>

<style>
	.eq {
		margin-bottom: 0.3rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		justify-content: space-between;
		align-items: center;
		font-size: 0.9rem;
		margin-top: 0.3rem;
	}
</style>
