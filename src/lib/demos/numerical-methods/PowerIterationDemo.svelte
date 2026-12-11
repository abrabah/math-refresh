<!--
	@component
	Power iteration for a 2×2 matrix. Set the matrix entries, drag the starting vector,
	and press "Step" to apply A and normalise. The iterates (on the unit circle) swing
	towards the dominant eigenvector (dashed line). The ellipse is the image of the unit circle under A.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let a = $state(2);
	let b = $state(1);
	let c = $state(1);
	let d = $state(3);
	let sx = $state(1);
	let sy = $state(-0.3);
	let k = $state(0);

	const MAX = 40;

	const iterates = $derived.by(() => {
		let n0 = Math.hypot(sx, sy) || 1;
		let x = [sx / n0, sy / n0];
		const out = [x];
		for (let i = 0; i < MAX; i++) {
			const y = [a * x[0] + b * x[1], c * x[0] + d * x[1]];
			const n = Math.hypot(y[0], y[1]);
			if (!(n > 1e-12)) break;
			x = [y[0] / n, y[1] / n];
			out.push(x);
		}
		return out;
	});
	const kk = $derived(Math.min(k, iterates.length - 1));
	const cur = $derived(iterates[kk]);
	const rq = $derived(cur[0] * (a * cur[0] + b * cur[1]) + cur[1] * (c * cur[0] + d * cur[1]));

	const eig = $derived.by(() => {
		const tr = a + d;
		const det = a * d - b * c;
		const disc = (tr * tr) / 4 - det;
		if (disc < 0) return { real: false, re: tr / 2, im: Math.sqrt(-disc) };
		const s = Math.sqrt(disc);
		let l1 = tr / 2 + s,
			l2 = tr / 2 - s;
		if (Math.abs(l2) > Math.abs(l1)) [l1, l2] = [l2, l1];
		/** @param {number} l */
		const vec = (l) => {
			let v = Math.abs(b) > 1e-12 ? [b, l - a] : Math.abs(c) > 1e-12 ? [l - d, c] : Math.abs(l - a) < 1e-12 ? [1, 0] : [0, 1];
			const n = Math.hypot(v[0], v[1]);
			return [v[0] / n, v[1] / n];
		};
		return { real: true, l1, l2, v1: vec(l1), v2: vec(l2) };
	});
	const ratio = $derived(eig.real ? Math.abs(/** @type {number} */ (eig.l2)) / Math.abs(/** @type {number} */ (eig.l1)) : 1);

	/** @param {number} v */
	const fmt = (v) => (Math.abs(v) < 5e-5 ? '0' : v.toFixed(4));

	/** @param {any} board */
	function setup(board) {
		board.create('circle', [[0, 0], 1], { strokeColor: colors.gray, strokeWidth: 1, dash: 2, fixed: true, highlight: false, fillOpacity: 0 });
		board.create(
			'curve',
			[(/** @type {number} */ t) => a * Math.cos(t) + b * Math.sin(t), (/** @type {number} */ t) => c * Math.cos(t) + d * Math.sin(t), 0, 2 * Math.PI],
			{ strokeColor: colors.orange, strokeWidth: 1.5, strokeOpacity: 0.6, highlight: false }
		);
		const e1 = board.create('line', [[0, 0], [() => (eig.real ? eig.v1?.[0] ?? 1 : 1), () => (eig.real ? eig.v1?.[1] ?? 0 : 0)]], {
			strokeColor: colors.green,
			dash: 2,
			strokeWidth: 2,
			fixed: true,
			highlight: false
		});
		const e2 = board.create('line', [[0, 0], [() => (eig.real ? eig.v2?.[0] ?? 0 : 0), () => (eig.real ? eig.v2?.[1] ?? 1 : 1)]], {
			strokeColor: colors.gray,
			dash: 1,
			strokeWidth: 1,
			fixed: true,
			highlight: false
		});
		const dots = [];
		for (let i = 0; i <= MAX; i++) {
			dots.push(
				board.create('point', [() => iterates[Math.min(i, iterates.length - 1)][0], () => iterates[Math.min(i, iterates.length - 1)][1]], {
					name: '',
					fixed: true,
					size: 2,
					color: colors.red,
					highlight: false
				})
			);
		}
		board.create('arrow', [[0, 0], [() => cur[0], () => cur[1]]], { strokeColor: colors.red, strokeWidth: 3, fixed: true, highlight: false });
		board.create('arrow', [[0, 0], [() => a * cur[0] + b * cur[1], () => c * cur[0] + d * cur[1]]], {
			strokeColor: colors.purple,
			strokeWidth: 2,
			dash: 3,
			fixed: true,
			highlight: false
		});
		const S = board.create('point', [sx, sy], { name: 'x₀', size: 5, color: colors.blue });
		S.on('drag', () => {
			sx = S.X();
			sy = S.Y();
			k = 0;
		});
		const refresh = () => {
			for (let i = 0; i <= MAX; i++) dots[i].setAttribute({ visible: i <= kk, fillOpacity: 0.3 + (0.7 * (i + 1)) / (kk + 1), strokeOpacity: 0.3 + (0.7 * (i + 1)) / (kk + 1) });
			e1.setAttribute({ visible: eig.real });
			e2.setAttribute({ visible: eig.real });
		};
		refresh();
		return refresh;
	}
</script>

<JSXBoard
	bbox={[-4.5, 4.5, 4.5, -4.5]}
	keepAspectRatio
	height={400}
	{setup}
	deps={[a, b, c, d, sx, sy, k]}
	caption="Red: current unit vector x_k (earlier iterates fade). Purple dashed: A x_k, before normalising. Green dashed: dominant eigenvector. Orange: image of the unit circle."
>
	<div class="grid">
		<Slider label="a₁₁" bind:value={a} min={-3} max={3} step={0.1} />
		<Slider label="a₁₂" bind:value={b} min={-3} max={3} step={0.1} />
		<Slider label="a₂₁" bind:value={c} min={-3} max={3} step={0.1} />
		<Slider label="a₂₂" bind:value={d} min={-3} max={3} step={0.1} />
	</div>
	<div class="buttons">
		<button onclick={() => (k = Math.min(k + 1, MAX))}>Step</button>
		<button onclick={() => (k = Math.min(k + 10, MAX))}>+10</button>
		<button onclick={() => (k = 0)}>Reset</button>
		<span>k = {kk}</span>
	</div>
	<div class="readout">
		<Tex math={`x_{${kk}} = (${fmt(cur[0])},\\ ${fmt(cur[1])}),\\quad x^{\\mathsf T}Ax = ${rq.toFixed(6)}`} />
		{#if eig.real}
			<Tex math={`\\lambda_1 = ${eig.l1?.toFixed(4)},\\ \\lambda_2 = ${eig.l2?.toFixed(4)},\\ \\lvert\\lambda_2/\\lambda_1\\rvert = ${ratio.toFixed(3)}`} />
		{:else}
			<Tex math={`\\lambda = ${eig.re.toFixed(3)} \\pm ${eig.im?.toFixed(3)}i \\text{ (complex: no convergence)}`} />
		{/if}
	</div>
</JSXBoard>

<style>
	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 1.5rem;
	}
	.buttons {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		margin: 0.4rem 0;
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	button {
		font: inherit;
		padding: 0.2rem 0.8rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button:hover {
		border-color: var(--accent);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		font-size: 0.95rem;
	}
	@media (max-width: 600px) {
		.grid {
			grid-template-columns: 1fr;
		}
	}
</style>
