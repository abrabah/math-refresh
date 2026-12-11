<!--
	@component
	Torricelli's law h' = -k√h, solved by separation: h(t) = (√h0 − k t / 2)², empty at T = 2√h0 / k.
	Compared with an exponential drain h' = -(k/√h0)·h that starts at the same rate but never empties.
	Press play to watch the tank drain.
-->
<script>
	import { onMount } from 'svelte';
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt } from './ode.js';

	const h0 = 4;
	let k = $state(0.8);
	let t = $state(0);
	let playing = $state(false);

	const T = $derived((2 * Math.sqrt(h0)) / k);
	const hT = (/** @type {number} */ s) => (s >= T ? 0 : (Math.sqrt(h0) - (k * s) / 2) ** 2);
	// exponential model with the same initial draining rate k√h0
	const lam = $derived((k * Math.sqrt(h0)) / h0);
	const hE = (/** @type {number} */ s) => h0 * Math.exp(-lam * s);

	/** @param {any} board */
	function setup(board) {
		// tank on the left, x in [-3.6, -1.2]
		const L = -3.6;
		const R = -1.2;
		board.create(
			'polygon',
			[
				[L, 0],
				[R, 0],
				[R, () => hT(t)],
				[L, () => hT(t)]
			],
			{
				fillColor: colors.blue,
				fillOpacity: 0.35,
				borders: { strokeWidth: 0 },
				vertices: { visible: false },
				fixed: true,
				highlight: false
			}
		);
		board.create(
			'curve',
			[
				[L, L, R, R],
				[h0 + 0.4, 0, 0, h0 + 0.4]
			],
			{ strokeColor: colors.ink, strokeWidth: 2.5, fixed: true }
		);
		board.create('text', [L, -0.35, 'hole'], { fontSize: 12, fixed: true });
		// jet of water from the hole
		board.create('curve', [[0], [0]], {
			strokeColor: colors.blue,
			strokeWidth: 3,
			fixed: true
		}).updateDataArray = function () {
			const v = Math.sqrt(hT(t));
			this.dataX = v > 0 ? [R - 0.25, R - 0.25 + 0.5 * v, R - 0.25 + 0.8 * v] : [];
			this.dataY = v > 0 ? [0.08, 0.02, -0.3] : [];
		};

		// graph axes
		board.create(
			'arrow',
			[
				[0, 0],
				[10.6, 0]
			],
			{ strokeColor: '#9aa3b2', fixed: true }
		);
		board.create(
			'arrow',
			[
				[0, 0],
				[0, 4.7]
			],
			{ strokeColor: '#9aa3b2', fixed: true }
		);
		for (let i = 2; i <= 10; i += 2)
			board.create('text', [i - 0.1, -0.3, String(i)], { fontSize: 11, fixed: true });
		for (let j = 1; j <= 4; j++)
			board.create('text', [-0.45, j, String(j)], { fontSize: 11, fixed: true });
		board.create('text', [10.2, 0.35, 't (s)'], { fontSize: 12, fixed: true });
		board.create('text', [0.2, 4.6, 'h (m)'], { fontSize: 12, fixed: true });

		board.create('functiongraph', [hE, 0, 10.5], {
			strokeColor: colors.gray,
			dash: 2,
			strokeWidth: 2
		});
		board.create('functiongraph', [hT, 0, 10.5], { strokeColor: colors.blue });
		board.create('point', [() => t, () => hT(t)], {
			name: '',
			size: 4,
			color: colors.red,
			fixed: true
		});
		board.create('point', [() => T, 0], {
			name: 'empty',
			size: 3,
			color: colors.ink,
			fixed: true,
			label: { offset: [-10, 14] }
		});
	}

	onMount(() => {
		let raf = 0;
		let last = 0;
		/** @param {number} now */
		const tick = (now) => {
			if (playing) {
				const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
				t += dt;
				if (t > 10.5) {
					t = 10.5;
					playing = false;
				}
			}
			last = now;
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});

	function play() {
		if (t >= 10.5) t = 0;
		playing = !playing;
	}
</script>

<JSXBoard
	bbox={[-4, 5, 11, -0.8]}
	height={340}
	axis={false}
	{setup}
	deps={[k, t]}
	caption="Blue: Torricelli's law (separable, solved exactly). Dashed: an exponential drain with the same starting rate, which never empties."
>
	<Slider label="k" tex bind:value={k} min={0.4} max={1.2} step={0.01} />
	<Slider label="t" tex bind:value={t} min={0} max={10.5} step={0.01} unit=" s" />
	<div class="row">
		<button onclick={play}>{playing ? 'Pause' : 'Play'}</button>
		<Tex
			math={`h(t) = \\left(\\sqrt{4} - \\tfrac{${fmt(k)}}{2}\\,t\\right)^2,\\quad T_{\\text{empty}} = \\frac{2\\sqrt{h_0}}{k} = ${fmt(T)}\\text{ s}`}
		/>
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem;
		margin-top: 0.3rem;
	}
	button {
		padding: 0.25rem 0.9rem;
		border: 1px solid var(--accent);
		border-radius: 6px;
		background: var(--surface);
		color: var(--accent-strong);
		cursor: pointer;
		font: inherit;
	}
</style>
