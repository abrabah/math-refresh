<!--
	@component
	Drag u and v. Shows the angle between them, the dot product u·v, and the projection
	of v onto u (the "shadow" of v on the line through u).
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';

	let { u0 = [4, 1], v0 = [2, 3] } = $props();

	let u = $state([4, 1]);
	let v = $state([2, 3]);

	const fmt = (/** @type {number} */ x) => String(Math.round(x * 100) / 100);
	const dot = $derived(u[0] * v[0] + u[1] * v[1]);
	const nu = $derived(Math.hypot(u[0], u[1]));
	const nv = $derived(Math.hypot(v[0], v[1]));
	const angle = $derived(nu > 0 && nv > 0 ? (Math.acos(Math.max(-1, Math.min(1, dot / (nu * nv)))) * 180) / Math.PI : NaN);
	const k = $derived(nu > 0 ? dot / (nu * nu) : 0);
	const sign = $derived(Math.abs(dot) < 1e-9 ? 'zero' : dot > 0 ? 'pos' : 'neg');

	/** @param {any} board */
	function setup(board) {
		u = [...u0];
		v = [...v0];
		const O = board.create('point', [0, 0], { visible: false, fixed: true });
		const U = board.create('point', u0, { name: 'u', snapToGrid: true, size: 5, color: colors.blue, label: { offset: [8, 8] } });
		const V = board.create('point', v0, { name: 'v', snapToGrid: true, size: 5, color: colors.red, label: { offset: [8, 8] } });
		U.on('drag', () => (u = [U.X(), U.Y()]));
		V.on('drag', () => (v = [V.X(), V.Y()]));

		board.create('line', [O, U], { strokeColor: colors.gray, strokeWidth: 1, dash: 2, strokeOpacity: 0.6 });
		const coef = () => {
			const uu = U.X() ** 2 + U.Y() ** 2;
			return uu > 0 ? (U.X() * V.X() + U.Y() * V.Y()) / uu : 0;
		};
		const P = board.create('point', [() => coef() * U.X(), () => coef() * U.Y()], {
			name: 'proj',
			fixed: true,
			size: 2,
			color: colors.green,
			label: { offset: [6, -14], strokeColor: colors.green }
		});
		board.create('segment', [V, P], { strokeColor: colors.gray, dash: 1, strokeWidth: 1.5 });
		board.create('arrow', [O, P], { strokeColor: colors.green, strokeWidth: 5, strokeOpacity: 0.55 });
		board.create('arrow', [O, U], { strokeColor: colors.blue, strokeWidth: 3 });
		board.create('arrow', [O, V], { strokeColor: colors.red, strokeWidth: 3 });
		board.create('nonreflexangle', [U, O, V], {
			radius: 0.9,
			name: 'θ',
			fillColor: colors.gold,
			fillOpacity: 0.25,
			strokeColor: colors.gold
		});
	}
</script>

<JSXBoard bbox={[-6, 5, 6, -4]} height={380} grid keepAspectRatio {setup} caption="Drag u and v. The green arrow is the projection of v onto u; the dashed segment from v meets the line through u at a right angle.">
	<div class="readout">
		<Tex math={`\\mathbf u\\cdot\\mathbf v = (${fmt(u[0])})(${fmt(v[0])}) + (${fmt(u[1])})(${fmt(v[1])}) = ${fmt(dot)}`} />
		<Tex math={`\\lVert\\mathbf u\\rVert = ${fmt(nu)},\\ \\lVert\\mathbf v\\rVert = ${fmt(nv)}`} />
		<span class={sign}><Tex math={`\\theta = ${isNaN(angle) ? '\\text{undefined}' : fmt(angle) + '^\\circ'}`} /></span>
		<Tex math={`\\operatorname{proj}_{\\mathbf u}\\mathbf v = ${fmt(k)}\\,\\mathbf u = (${fmt(k * u[0])},\\ ${fmt(k * u[1])})`} />
	</div>
	<p class="note">
		{#if sign === 'pos'}u·v &gt; 0: the angle is acute.{:else if sign === 'zero'}u·v = 0: the vectors are perpendicular (orthogonal).{:else}u·v &lt; 0: the angle is obtuse.{/if}
	</p>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-around;
		gap: 0.6rem 1.2rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.pos {
		color: #2a9d8f;
	}
	.zero {
		color: #d4a017;
	}
	.neg {
		color: #e05d5d;
	}
	.note {
		margin: 0.3rem 0 0;
		text-align: center;
		font-size: 0.9rem;
	}
</style>
