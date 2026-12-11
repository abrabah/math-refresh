<!--
	@component
	A polar grid cuts a region into "polar rectangles". A cell at radius r with sides Δr and Δθ
	has area very close to r Δr Δθ, not Δr Δθ: cells further out are bigger.
	That extra factor r is the r in dA = r dr dθ.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { linspace, fmt } from './helpers.js';

	let rin = $state(0.5);
	let rout = $state(3);
	let beta = $state(120);
	let m = $state(5);
	let k = $state(6);
	let cellR = $state(4); // which ring is highlighted (1..m)

	const ring = $derived(Math.min(cellR, m));
	const dr = $derived((rout - rin) / m);
	const dth = $derived((beta * Math.PI) / 180 / k);
	const r1 = $derived(rin + (ring - 1) * dr);
	const r2 = $derived(r1 + dr);
	const exactCell = $derived(0.5 * (r2 * r2 - r1 * r1) * dth);
	const rmid = $derived((r1 + r2) / 2);

	/** points along the arc r, from angle a to b @param {number} r @param {number} a @param {number} b */
	const arc = (r, a, b) => {
		const ts = linspace(a, b, 40);
		return { x: ts.map((t) => r * Math.cos(t)), y: ts.map((t) => r * Math.sin(t)) };
	};

	/** @param {any} board */
	function setup(board) {
		const region = board.create('curve', [[0], [0]], { strokeColor: colors.blue, strokeWidth: 2, fillColor: colors.blue, fillOpacity: 0.08, highlight: false });
		region.updateDataArray = function () {
			const B = (beta * Math.PI) / 180;
			const outer = arc(rout, 0, B);
			const inner = arc(rin, B, 0);
			this.dataX = [...outer.x, ...inner.x, outer.x[0]];
			this.dataY = [...outer.y, ...inner.y, outer.y[0]];
		};
		const grid = board.create('curve', [[0], [0]], { strokeColor: colors.gray, strokeWidth: 1, highlight: false });
		grid.updateDataArray = function () {
			const B = (beta * Math.PI) / 180;
			/** @type {number[]} */ const X = [];
			/** @type {number[]} */ const Y = [];
			for (let i = 1; i < m; i++) {
				const a = arc(rin + ((rout - rin) * i) / m, 0, B);
				X.push(...a.x, NaN);
				Y.push(...a.y, NaN);
			}
			for (let j = 1; j < k; j++) {
				const t = (B * j) / k;
				X.push(rin * Math.cos(t), rout * Math.cos(t), NaN);
				Y.push(rin * Math.sin(t), rout * Math.sin(t), NaN);
			}
			this.dataX = X;
			this.dataY = Y;
		};
		const cell = board.create('curve', [[0], [0]], { strokeColor: colors.red, strokeWidth: 2.5, fillColor: colors.red, fillOpacity: 0.35, highlight: false });
		cell.updateDataArray = function () {
			const j = Math.floor(k / 2);
			const a = j * dth;
			const outer = arc(r2, a, a + dth);
			const inner = arc(r1, a + dth, a);
			this.dataX = [...outer.x, ...inner.x, outer.x[0]];
			this.dataY = [...outer.y, ...inner.y, outer.y[0]];
		};
	}
</script>

<JSXBoard bbox={[-3.6, 3.6, 3.6, -3.6]} height={420} keepAspectRatio {setup} deps={[rin, rout, beta, m, k, cellR]} caption="The region rᵢₙ ≤ r ≤ rₒᵤₜ, 0 ≤ θ ≤ β cut into polar rectangles. The red cell's exact area is compared with r Δr Δθ and with Δr Δθ.">
	<Slider label={'r_{\\text{in}}'} tex bind:value={rin} min={0} max={1.5} step={0.05} />
	<Slider label={'r_{\\text{out}}'} tex bind:value={rout} min={1.6} max={3.4} step={0.05} />
	<Slider label="\beta" tex bind:value={beta} min={20} max={360} step={5} unit="°" />
	<Slider label={'\\text{rings}'} tex bind:value={m} min={1} max={12} step={1} />
	<Slider label={'\\text{wedges}'} tex bind:value={k} min={1} max={24} step={1} />
	<Slider label={'\\text{red ring}'} tex bind:value={cellR} min={1} max={12} step={1} />
	<div class="formula">
		<Tex math={`\\text{red cell: } ${fmt(r1)} \\le r \\le ${fmt(r2)},\\ \\Delta r = ${fmt(dr, 3)},\\ \\Delta\\theta = ${fmt(dth, 3)}`} />
	</div>
	<div class="formula">
		<Tex math={`\\text{exact area} = ${fmt(exactCell, 4)},\\quad r^*\\,\\Delta r\\,\\Delta\\theta = ${fmt(rmid * dr * dth, 4)}\\ (r^* = ${fmt(rmid, 3)}),\\quad \\Delta r\\,\\Delta\\theta = ${fmt(dr * dth, 4)}`} />
	</div>
</JSXBoard>

<style>
	.formula {
		margin: 0.3rem 0;
		font-size: 0.95rem;
		overflow-x: auto;
	}
</style>
