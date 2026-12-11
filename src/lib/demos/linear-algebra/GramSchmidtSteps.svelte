<!--
	@component
	Gram–Schmidt in the plane, one step at a time: normalise a1, project a2 onto q1,
	subtract to get the perpendicular part w2, normalise it. Shows the resulting Q and R.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt, texMatrix } from './spaces-linalg.js';

	let a1 = $state([3, 1]);
	let a2 = $state([1, 2]);
	let step = $state(0);

	const n1 = $derived(Math.hypot(...a1));
	const q1 = $derived([a1[0] / n1, a1[1] / n1]);
	const r12 = $derived(a2[0] * q1[0] + a2[1] * q1[1]);
	const p = $derived([r12 * q1[0], r12 * q1[1]]);
	const w2 = $derived([a2[0] - p[0], a2[1] - p[1]]);
	const n2 = $derived(Math.hypot(...w2));
	const q2 = $derived(n2 > 1e-9 ? [w2[0] / n2, w2[1] / n2] : [0, 0]);

	const texts = [
		'Start with two independent vectors a₁ and a₂. Drag them.',
		'Step 1: q₁ = a₁ / ‖a₁‖, a unit vector in the direction of a₁.',
		'Step 2: project a₂ onto q₁. The shadow is (a₂ · q₁) q₁.',
		'Step 3: subtract the shadow. w₂ = a₂ − (a₂ · q₁) q₁ is perpendicular to q₁.',
		'Step 4: q₂ = w₂ / ‖w₂‖. Now q₁, q₂ is an orthonormal basis, and A = QR.'
	];

	/** @param {any} board */
	function setup(board) {
		board.create('circle', [[0, 0], 1], { strokeColor: colors.gray, strokeOpacity: 0.4, fillOpacity: 0, fixed: true, highlight: false });
		const O = board.create('point', [0, 0], { visible: false });
		const A1 = board.create('point', [a1[0], a1[1]], { name: 'a₁', size: 4, color: colors.blue, label: { color: colors.blue, fontSize: 15 } });
		const A2 = board.create('point', [a2[0], a2[1]], { name: 'a₂', size: 4, color: colors.purple, label: { color: colors.purple, fontSize: 15 } });
		A1.on('drag', () => (a1 = [A1.X(), A1.Y()]));
		A2.on('drag', () => (a2 = [A2.X(), A2.Y()]));
		board.create('arrow', [O, A1], { strokeColor: colors.blue, strokeWidth: 2.5 });
		board.create('arrow', [O, A2], { strokeColor: colors.purple, strokeWidth: 2.5 });
		const pt = (/** @type {() => number[]} */ f) => board.create('point', [() => f()[0], () => f()[1]], { visible: false });
		const Q1 = pt(() => q1);
		const Pp = pt(() => p);
		const W2 = pt(() => w2);
		const Q2 = pt(() => q2);
		const A2pt = pt(() => a2);
		const els = {
			q1: [
				board.create('arrow', [O, Q1], { strokeColor: colors.red, strokeWidth: 5 }),
				board.create('text', [() => q1[0] * 1.15 - 0.15, () => q1[1] * 1.15 - 0.3, 'q₁'], { color: colors.red, fontSize: 16 })
			],
			proj: [
				board.create('line', [O, A1], { strokeColor: colors.gray, strokeOpacity: 0.4, dash: 1, highlight: false }),
				board.create('arrow', [O, Pp], { strokeColor: colors.orange, strokeWidth: 3.5 }),
				board.create('segment', [A2pt, Pp], { strokeColor: colors.gray, dash: 2, strokeWidth: 1.5 })
			],
			w2: [
				board.create('arrow', [O, W2], { strokeColor: colors.green, strokeWidth: 3 }),
				board.create('arrow', [Pp, A2pt], { strokeColor: colors.green, strokeWidth: 1.5, dash: 2 }),
				board.create('text', [() => w2[0] + 0.1, () => w2[1] + 0.15, 'w₂'], { color: colors.green, fontSize: 16 })
			],
			q2: [
				board.create('arrow', [O, Q2], { strokeColor: colors.red, strokeWidth: 5 }),
				board.create('text', [() => q2[0] * 1.15 - 0.3, () => q2[1] * 1.15, 'q₂'], { color: colors.red, fontSize: 16 })
			]
		};
		const update = () => {
			els.q1.forEach((e) => e.setAttribute({ visible: step >= 1 }));
			els.proj.forEach((e) => e.setAttribute({ visible: step >= 2 && step <= 3 }));
			els.w2.forEach((e) => e.setAttribute({ visible: step === 3 }));
			els.q2.forEach((e) => e.setAttribute({ visible: step >= 4 }));
		};
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-4, 4, 4, -4]} height={400} keepAspectRatio {setup} deps={[a1, a2, step]} caption="Gram–Schmidt: keep the direction of a₁, then keep only the part of a₂ that is perpendicular to it.">
	<Slider label="step" bind:value={step} min={0} max={4} step={1} />
	<p class="explain">{texts[step]}</p>
	<div class="readout">
		{#if step >= 1}<Tex math={`\\mathbf{q}_1 = (${fmt(q1[0], 3)},\\ ${fmt(q1[1], 3)})`} />{/if}
		{#if step >= 2}<Tex math={`\\mathbf{a}_2\\cdot\\mathbf{q}_1 = ${fmt(r12, 3)}`} />{/if}
		{#if step >= 3}<Tex math={`\\mathbf{w}_2 = (${fmt(w2[0], 3)},\\ ${fmt(w2[1], 3)}),\\ \\mathbf{w}_2\\cdot\\mathbf{q}_1 = ${fmt(w2[0] * q1[0] + w2[1] * q1[1], 6)}`} />{/if}
		{#if step >= 4}
			<Tex math={`Q = ${texMatrix([[q1[0], q2[0]], [q1[1], q2[1]]], 3)},\\quad R = ${texMatrix([[n1, r12], [0, n2]], 3)}`} />
		{/if}
	</div>
</JSXBoard>

<style>
	.explain {
		margin: 0.3rem 0;
		font-size: 0.92rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1.4rem;
		align-items: center;
		font-size: 0.95rem;
	}
</style>
