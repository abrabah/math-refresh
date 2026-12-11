<!--
	@component
	Static diagram: a parametric surface r(u, v). Left, the parameter domain with a small rectangle
	Δu by Δv. Right, its image on the surface: a curved patch, nearly the parallelogram spanned by
	rᵤ Δu and rᵥ Δv, with the normal rᵤ × rᵥ. Used by the surface integrals lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import { view3d, steps, pts2 } from './figureGeometry.js';

	const uid = $props.id();
	// parameter plane
	const ps = 52;
	const pox = 60;
	const poy = 250;
	const U = (/** @type {number} */ u) => pox + ps * u;
	const W = (/** @type {number} */ v) => poy - ps * v;
	const uMax = 3;
	const vMax = 2.5;
	const u0 = 2;
	const v0 = 1;
	const du = 0.5;
	const dv = 0.5;

	// the surface
	const V = view3d({ az: 32, el: 34, scale: 66, origin: [480, 190] });
	const z = (/** @type {number} */ x, /** @type {number} */ y) => 0.9 - 0.16 * x * x - 0.1 * y * y + 0.12 * x;
	const zx = (/** @type {number} */ x) => -0.32 * x + 0.12;
	const zy = (/** @type {number} */ y) => -0.2 * y;
	const r = (/** @type {number} */ u, /** @type {number} */ v) => {
		const x = u - 1.5;
		const y = v - 1.25;
		return [x, y, z(x, y)];
	};
	const edge = (/** @type {number} */ ua, /** @type {number} */ va, /** @type {number} */ ub, /** @type {number} */ vb) =>
		steps(0, 1, 20).map((t) => r(ua + t * (ub - ua), va + t * (vb - va)));
	const outline = V.pts([...edge(0, 0, uMax, 0), ...edge(uMax, 0, uMax, vMax), ...edge(uMax, vMax, 0, vMax), ...edge(0, vMax, 0, 0)]);
	const cell = V.pts([...edge(u0, v0, u0 + du, v0), ...edge(u0 + du, v0, u0 + du, v0 + dv), ...edge(u0 + du, v0 + dv, u0, v0 + dv), ...edge(u0, v0 + dv, u0, v0)]);
	const gridU = steps(0, uMax, 6).map((u) => V.pts(edge(u, 0, u, vMax)));
	const gridV = steps(0, vMax, 5).map((v) => V.pts(edge(0, v, uMax, v)));

	const c3 = r(u0, v0);
	const x0 = c3[0];
	const y0 = c3[1];
	const ru = [du, 0, zx(x0) * du];
	const rv = [0, dv, zy(y0) * dv];
	const nn = [-zx(x0), -zy(y0), 1];
	const nl = Math.hypot(...nn);
	const nv = nn.map((q) => (0.95 * q) / nl);
	const add = (/** @type {number[]} */ a, /** @type {number[]} */ b) => a.map((q, i) => q + b[i]);
	const C = V.p(c3);
	const Ru = V.p(add(c3, ru));
	const Rv = V.p(add(c3, rv));
	const Ruv = V.p(add(add(c3, ru), rv));
	const N = V.p(add(c3, nv));
</script>

<Figure
	alt="Left: the uv parameter plane with a shaded domain and one small red rectangle of sides Δu and Δv. An arrow labelled r leads to the right: a curved surface with a grid of parameter curves, where the small rectangle has become a small curved red patch. From one corner of the patch, a blue arrow rᵤ Δu and a green arrow rᵥ Δv run along its two sides, spanning a dashed parallelogram, and a purple arrow rᵤ × rᵥ stands perpendicular to the surface."
	caption="A small Δu × Δv rectangle maps to a patch that is nearly the parallelogram on rᵤ Δu and rᵥ Δv. Its area is |rᵤ × rᵥ| Δu Δv."
	width={620}
>
	<svg viewBox="30 40 620 260">
		<FigArrows {uid} />
		<!-- parameter plane -->
		<rect x={U(0)} y={W(vMax)} width={ps * uMax} height={ps * vMax} class="fill-blue" stroke="none" />
		{#each steps(0, uMax, 6) as u (u)}
			<line x1={U(u)} y1={W(0)} x2={U(u)} y2={W(vMax)} class="muted" stroke-width="0.8" />
		{/each}
		{#each steps(0, vMax, 5) as v (v)}
			<line x1={U(0)} y1={W(v)} x2={U(uMax)} y2={W(v)} class="muted" stroke-width="0.8" />
		{/each}
		<rect x={U(u0)} y={W(v0 + dv)} width={ps * du} height={ps * dv} class="fill-red red" stroke-width="2" />
		<line x1={U(-0.2)} y1={W(0)} x2={U(uMax + 0.5)} y2={W(0)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={U(0)} y1={W(-0.2)} x2={U(0)} y2={W(vMax + 0.5)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={U(uMax + 0.5) - 4} y={W(0) + 22} class="var">u</text>
		<text x={U(0) - 18} y={W(vMax + 0.5) + 10} class="var">v</text>
		<text x={U(u0 + du / 2)} y={W(0) + 22} text-anchor="middle" class="red">Δ<tspan class="var">u</tspan></text>
		<line x1={U(u0)} y1={W(0)} x2={U(u0)} y2={W(v0)} class="red dash" stroke-width="1" />
		<line x1={U(u0 + du)} y1={W(0)} x2={U(u0 + du)} y2={W(v0)} class="red dash" stroke-width="1" />
		<text x={U(u0 + du) + 8} y={W(v0 + dv / 2) + 5} class="red">Δ<tspan class="var">v</tspan></text>

		<!-- the map -->
		<line x1={U(uMax) + 40} y1={150} x2={U(uMax) + 100} y2={150} class="muted" stroke-width="1.6" marker-end="url(#{uid}-muted)" />
		<text x={U(uMax) + 70} y={140} text-anchor="middle" font-weight="bold">r</text>

		<!-- the surface -->
		<polygon points={outline} class="fill-blue blue" stroke-width="1.5" />
		{#each [...gridU, ...gridV] as g, i (i)}
			<polyline points={g} fill="none" class="muted" stroke-width="0.8" />
		{/each}
		<polygon points={cell} class="fill-red red" stroke-width="2" />
		<polygon points={pts2([C, Ru, Ruv, Rv])} fill="none" class="ink dash" stroke-width="1" />
		<line x1={C[0]} y1={C[1]} x2={Ru[0]} y2={Ru[1]} class="blue" stroke-width="2.5" marker-end="url(#{uid}-blue)" />
		<line x1={C[0]} y1={C[1]} x2={Rv[0]} y2={Rv[1]} class="green" stroke-width="2.5" marker-end="url(#{uid}-green)" />
		<line x1={C[0]} y1={C[1]} x2={N[0]} y2={N[1]} class="purple" stroke-width="2.5" marker-end="url(#{uid}-purple)" />
		<text x={Ru[0] - 8} y={Ru[1] + 22} text-anchor="end" class="blue"><tspan font-weight="bold">r</tspan><tspan class="var" style="font-size: 12px" dy="4">u</tspan><tspan dy="-4">&#8202;Δ</tspan><tspan class="var">u</tspan></text>
		<text x={Rv[0] + 10} y={Rv[1] + 18} class="green"><tspan font-weight="bold">r</tspan><tspan class="var" style="font-size: 12px" dy="4">v</tspan><tspan dy="-4"> Δ</tspan><tspan class="var">v</tspan></text>
		<text x={N[0] + 8} y={N[1] - 4} class="purple"><tspan font-weight="bold">r</tspan><tspan class="var" style="font-size: 12px" dy="4">u</tspan><tspan dy="-4"> × </tspan><tspan font-weight="bold">r</tspan><tspan class="var" style="font-size: 12px" dy="4">v</tspan></text>
	</svg>
</Figure>
