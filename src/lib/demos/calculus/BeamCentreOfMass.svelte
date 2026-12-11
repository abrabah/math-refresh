<!--
	@component
	Centre of mass of a 10 m beam with linear density ρ(x) = 10(1 + k·x/10) kg/m plus a movable
	point load. The fulcrum sits at x̄ = (∫ xρ dx + M·p) / (∫ ρ dx + M): the balance point.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let k = $state(1);
	let M = $state(0);
	let pos = $state(8);

	const Lb = 10;
	const rho = (/** @type {number} */ x) => 10 * (1 + (k * x) / Lb);
	// exact integrals for the linear density
	const beamMass = $derived(10 * (Lb + (k * Lb) / 2));
	const beamMoment = $derived(10 * ((Lb * Lb) / 2 + (k * Lb * Lb) / 3));
	const totalMass = $derived(beamMass + M);
	const xbar = $derived((beamMoment + M * pos) / totalMass);

	/** @param {any} board */
	function setup(board) {
		const scale = 0.06; // density drawn above the beam, kg/m -> board units
		// density profile
		const prof = board.create('curve', [[0], [0]], { fillColor: colors.blue, fillOpacity: 0.3, strokeColor: colors.blue, strokeWidth: 1.5, highlight: false });
		prof.updateDataArray = function () {
			this.dataX = [0, 0, Lb, Lb, 0];
			this.dataY = [0.3, 0.3 + scale * rho(0), 0.3 + scale * rho(Lb), 0.3, 0.3];
		};
		// the beam
		board.create('polygon', [[0, 0], [Lb, 0], [Lb, 0.3], [0, 0.3]], {
			fillColor: colors.ink,
			fillOpacity: 0.85,
			borders: { strokeWidth: 0 },
			vertices: { visible: false },
			fixed: true,
			highlight: false
		});
		// point load: a box whose size grows with M
		const load = board.create('curve', [[0], [0]], { fillColor: colors.orange, fillOpacity: 0.9, strokeColor: colors.orange, highlight: false });
		load.updateDataArray = function () {
			const w = M > 0 ? 0.25 + Math.sqrt(M) * 0.07 : 0;
			const top = 0.3 + scale * rho(pos) + 0.05;
			this.dataX = [pos - w, pos + w, pos + w, pos - w, pos - w];
			this.dataY = [top, top, top + 2 * w, top + 2 * w, top];
		};
		// fulcrum
		const fulcrum = board.create('curve', [[0], [0]], { fillColor: colors.red, fillOpacity: 0.9, strokeColor: colors.red, highlight: false });
		fulcrum.updateDataArray = function () {
			this.dataX = [xbar, xbar - 0.45, xbar + 0.45, xbar];
			this.dataY = [0, -0.9, -0.9, 0];
		};
		board.create('text', [() => xbar - 0.3, -1.3, () => `x̄ = ${xbar.toFixed(2)} m`], { fixed: true, color: colors.red });
		board.create('line', [() => [Lb / 2, 0], () => [Lb / 2, 1]], { strokeColor: colors.gray, dash: 1, strokeWidth: 1, fixed: true, highlight: false });
	}
</script>

<JSXBoard bbox={[-0.8, 5, 10.8, -1.8]} height={300} {setup} deps={[k, M, pos]} caption="Blue: the density ρ(x) along the beam. Orange: an extra point load. The red fulcrum sits at the centre of mass; the dotted line marks the geometric middle.">
	<Slider label="k" tex bind:value={k} min={-0.9} max={3} step={0.05} />
	<Slider label="load mass M (kg)" bind:value={M} min={0} max={200} step={5} />
	<Slider label="load position (m)" bind:value={pos} min={0} max={10} step={0.1} />
	<div class="readout">
		<Tex math={`m = \\int_0^{10} \\rho\\,dx + M = ${beamMass.toFixed(1)} + ${M} = ${totalMass.toFixed(1)}\\ \\text{kg}`} />
		<Tex math={`\\bar x = \\frac{${beamMoment.toFixed(1)} + ${M}\\cdot ${pos.toFixed(1)}}{${totalMass.toFixed(1)}} = ${xbar.toFixed(3)}\\ \\text{m}`} />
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
</style>
