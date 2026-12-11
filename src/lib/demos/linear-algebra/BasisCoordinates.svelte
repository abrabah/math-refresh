<!--
	@component
	Coordinates relative to a basis. Drag the basis vectors b1, b2 and the point x.
	The skewed grid is built from b1 and b2; [x]_B are the numbers of steps along each.
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';
	import { fmt } from './spaces-linalg.js';

	let b1 = $state([2, 1]);
	let b2 = $state([-1, 1]);
	let x = $state([3, 3]);

	const det = $derived(b1[0] * b2[1] - b1[1] * b2[0]);
	const isBasis = $derived(Math.abs(det) > 0.05);
	// Cramer's rule for c1 b1 + c2 b2 = x
	const c1 = $derived((x[0] * b2[1] - x[1] * b2[0]) / det);
	const c2 = $derived((b1[0] * x[1] - b1[1] * x[0]) / det);

	/** @param {any} board */
	function setup(board) {
		const N = 8;
		for (let i = -N; i <= N; i++) {
			const style = { strokeColor: i === 0 ? '#e9b949' : '#f3dfa6', strokeWidth: i === 0 ? 1.6 : 1, highlight: false };
			board.create('curve', [(/** @type {number} */ t) => i * b1[0] + t * b2[0], (/** @type {number} */ t) => i * b1[1] + t * b2[1], -N, N], style);
			board.create('curve', [(/** @type {number} */ t) => t * b1[0] + i * b2[0], (/** @type {number} */ t) => t * b1[1] + i * b2[1], -N, N], style);
		}
		const O = board.create('point', [0, 0], { visible: false });
		const P1 = board.create('point', [b1[0], b1[1]], { name: 'b₁', color: colors.red, size: 5, label: { color: colors.red, fontSize: 15 } });
		const P2 = board.create('point', [b2[0], b2[1]], { name: 'b₂', color: colors.green, size: 5, label: { color: colors.green, fontSize: 15 } });
		const X = board.create('point', [x[0], x[1]], { name: 'x', color: colors.blue, size: 5, label: { color: colors.blue, fontSize: 15 } });
		P1.on('drag', () => (b1 = [P1.X(), P1.Y()]));
		P2.on('drag', () => (b2 = [P2.X(), P2.Y()]));
		X.on('drag', () => (x = [X.X(), X.Y()]));
		board.create('arrow', [O, P1], { strokeColor: colors.red, strokeWidth: 3 });
		board.create('arrow', [O, P2], { strokeColor: colors.green, strokeWidth: 3 });
		board.create('arrow', [O, X], { strokeColor: colors.blue, strokeWidth: 2.5 });
		// x = c1 b1 + c2 b2, drawn tip to tail
		const M = board.create('point', [() => (isBasis ? c1 * b1[0] : 0), () => (isBasis ? c1 * b1[1] : 0)], { visible: false });
		const walk = [
			board.create('arrow', [O, M], { strokeColor: colors.red, dash: 2, strokeWidth: 2 }),
			board.create('arrow', [M, X], { strokeColor: colors.green, dash: 2, strokeWidth: 2 })
		];
		const update = () => walk.forEach((el) => el.setAttribute({ visible: isBasis }));
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-5, 5, 5, -5]} height={400} keepAspectRatio {setup} deps={[b1, b2, x]} caption="Drag b₁, b₂ and x. The dashed path walks c₁ steps along b₁, then c₂ steps along b₂.">
	<div class="readout">
		{#if isBasis}
			<Tex math={`\\mathbf{x} = ${fmt(c1)}\\,\\mathbf{b}_1 ${c2 < 0 ? '-' : '+'} ${fmt(Math.abs(c2))}\\,\\mathbf{b}_2 \\qquad [\\mathbf{x}]_{\\mathcal B} = (${fmt(c1)},\\ ${fmt(c2)})`} />
			<span class="muted"><Tex math={`\\text{standard coordinates: } (${fmt(x[0])},\\ ${fmt(x[1])})`} /></span>
		{:else}
			<span class="warn">b₁ and b₂ are (almost) parallel: they don't span the plane, so they are not a basis.</span>
		{/if}
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 1.2rem;
		align-items: center;
		font-size: 0.95rem;
	}
	.muted {
		color: var(--text-muted);
	}
	.warn {
		color: #e05d5d;
		font-weight: 600;
	}
</style>
