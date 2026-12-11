<!--
	@component
	The Intermediate Value Theorem. Drag the orange handle on the left to choose a level N.
	For a continuous f on [a, b] and N between f(a) and f(b), the line y = N must meet the graph.
	Switch to the discontinuous function to see the guarantee fail.
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';

	const a = -2;
	const b = 2;
	const fns = [
		{
			name: 'continuous',
			tex: 'f(x) = x^3 - 3x + 1',
			f: (/** @type {number} */ x) => x ** 3 - 3 * x + 1,
			jump: false
		},
		{
			name: 'with a jump',
			tex: 'g(x) = \\begin{cases} x/2 - 1 & x < 0 \\\\ x/2 + 1 & x \\ge 0 \\end{cases}',
			f: (/** @type {number} */ x) => (x < 0 ? x / 2 - 1 : x / 2 + 1),
			jump: true
		}
	];

	let which = $state(0);
	let N = $state(1.5);

	const cur = $derived(fns[which]);
	const fa = $derived(cur.f(a));
	const fb = $derived(cur.f(b));
	const between = $derived((N - fa) * (N - fb) <= 0);

	/** Solutions of f(x) = N in [a, b], by sign changes and bisection (skipping the jump). */
	const roots = $derived.by(() => {
		const f = cur.f;
		const out = [];
		const n = 800;
		for (let i = 0; i < n; i++) {
			let lo = a + ((b - a) * i) / n;
			let hi = a + ((b - a) * (i + 1)) / n;
			const glo = f(lo) - N;
			const ghi = f(hi) - N;
			if (glo === 0) out.push(lo);
			else if (glo * ghi < 0) {
				if (cur.jump && lo < 0 && hi >= 0) continue;
				for (let j = 0; j < 50; j++) {
					const mid = (lo + hi) / 2;
					if ((f(lo) - N) * (f(mid) - N) <= 0) hi = mid;
					else lo = mid;
				}
				out.push((lo + hi) / 2);
			}
		}
		if (f(b) - N === 0) out.push(b);
		return out;
	});

	/** @param {any} board */
	function setup(board) {
		const F = () => fns[which];
		const handleLine = board.create(
			'line',
			[
				[-2.7, 0],
				[-2.7, 1]
			],
			{ visible: false }
		);
		const handle = board.create('glider', [-2.7, N, handleLine], {
			name: 'N',
			size: 6,
			color: colors.orange,
			label: { offset: [10, 0] }
		});
		handle.on('drag', () => (N = handle.Y()));
		board.create(
			'line',
			[
				[0, () => handle.Y()],
				[1, () => handle.Y()]
			],
			{ strokeColor: colors.orange, strokeWidth: 2, dash: 2, highlight: false, fixed: true }
		);
		const ab = { strokeColor: colors.gray, dash: 1, strokeWidth: 1, fixed: true, highlight: false };
		board.create(
			'line',
			[
				[a, 0],
				[a, 1]
			],
			ab
		);
		board.create(
			'line',
			[
				[b, 0],
				[b, 1]
			],
			ab
		);
		board.create(
			'functiongraph',
			[(/** @type {number} */ x) => F().f(x), a, () => (F().jump ? -1e-7 : b)],
			{ strokeColor: colors.blue, highlight: false }
		);
		const right = board.create('functiongraph', [(/** @type {number} */ x) => F().f(x), 0, b], {
			strokeColor: colors.blue,
			highlight: false
		});
		const jumpOpen = board.create('point', [0, -1], {
			name: '',
			fixed: true,
			size: 4,
			fillColor: '#fff',
			strokeColor: colors.blue,
			highlight: false
		});
		const jumpDot = board.create('point', [0, 1], {
			name: '',
			fixed: true,
			size: 4,
			color: colors.blue
		});
		board.create('point', [a, () => F().f(a)], {
			name: 'f(a)',
			fixed: true,
			size: 3,
			color: colors.ink,
			label: { offset: [-30, 12] }
		});
		board.create('point', [b, () => F().f(b)], {
			name: 'f(b)',
			fixed: true,
			size: 3,
			color: colors.ink,
			label: { offset: [8, 0] }
		});
		// up to three solution markers
		const markers = [0, 1, 2].map((i) =>
			board.create('point', [() => roots[i] ?? 0, () => N], {
				name: '',
				fixed: true,
				size: 4,
				color: colors.red
			})
		);
		const drops = [0, 1, 2].map((i) =>
			board.create('segment', [markers[i], () => [roots[i] ?? 0, 0]], {
				strokeColor: colors.red,
				dash: 2,
				strokeWidth: 1,
				highlight: false
			})
		);
		const refresh = () => {
			const jump = F().jump;
			right.setAttribute({ visible: jump });
			jumpOpen.setAttribute({ visible: jump });
			jumpDot.setAttribute({ visible: jump });
			markers.forEach((p, i) => p.setAttribute({ visible: i < roots.length }));
			drops.forEach((s, i) => s.setAttribute({ visible: i < roots.length }));
		};
		refresh();
		return refresh;
	}
</script>

<JSXBoard
	bbox={[-3.2, 4.5, 3, -2.5]}
	height={340}
	{setup}
	deps={[which, N, roots]}
	caption="Drag the orange handle N up and down. Red dots mark every c in [a, b] with f(c) = N."
>
	<div class="choices">
		{#each fns as fn, i (i)}
			<button class:active={which === i} onclick={() => (which = i)}><Tex math={fn.tex} /></button>
		{/each}
	</div>
	<div class="readout">
		<Tex math={`f(a) = ${fa.toFixed(2)},\\ f(b) = ${fb.toFixed(2)},\\ N = ${N.toFixed(2)}`} />
		<span>
			{#if roots.length}
				<Tex math={`c \\approx ${roots.map((r) => r.toFixed(3)).join(',\\ ')}`} />
			{:else if between}
				<strong class="bad">N is between f(a) and f(b), yet no c exists: the jump skips it.</strong>
			{:else}
				<span class="muted">N is not between f(a) and f(b): no guarantee.</span>
			{/if}
		</span>
	</div>
</JSXBoard>

<style>
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	.choices button {
		padding: 0.25rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		cursor: pointer;
	}
	.choices button.active {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.bad {
		color: #e05d5d;
	}
	.muted {
		color: var(--text-muted);
	}
</style>
