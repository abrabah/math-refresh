<!--
	@component
	Animated mass–spring–damper m x'' + c x' + k x = 0 with sliders for m, c, k and the initial
	displacement. Left: the mass hanging from a spring. Right: the trace x(t).
	Shows ζ = c / (2√(mk)) and whether the system is under-, critically or overdamped.
-->
<script>
	import { onMount } from 'svelte';
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { solveSystem, fmt } from './ode.js';

	let m = $state(1);
	let c = $state(0.6);
	let k = $state(9);
	let x0 = $state(1);
	let t = $state(0);
	let playing = $state(true);

	const T = 12;
	const dt = 0.01;
	const sol = $derived(
		solveSystem((_t, [x, v]) => [v, (-c * v - k * x) / m], 0, [x0, 0], dt, T / dt, 1e4)
	);
	const xAt = (/** @type {number} */ s) => {
		const i = Math.min(sol.x.length - 1, Math.max(0, Math.round(s / dt)));
		return sol.x[i][0];
	};

	const w0 = $derived(Math.sqrt(k / m));
	const zeta = $derived(c / (2 * Math.sqrt(m * k)));
	const kind = $derived(
		Math.abs(zeta - 1) < 0.005
			? 'critically damped'
			: zeta < 1
				? zeta === 0
					? 'undamped'
					: 'underdamped'
				: 'overdamped'
	);

	const X0 = 1.6; // where the graph starts on the board
	const top = 2.4;

	/** @param {any} board */
	function setup(board) {
		// ceiling
		board.create(
			'segment',
			[
				[-0.7, top],
				[0.7, top]
			],
			{ strokeColor: colors.ink, strokeWidth: 4, fixed: true }
		);
		// spring zig-zag from ceiling to top of the mass
		const spring = board.create('curve', [[0], [0]], {
			strokeColor: colors.gray,
			strokeWidth: 2,
			fixed: true,
			highlight: false
		});
		spring.updateDataArray = function () {
			const yEnd = xAt(t) + 0.3;
			const n = 14;
			const X = [-0.25, -0.25];
			const Y = [top, top - 0.15];
			for (let i = 1; i < n; i++) {
				X.push(i % 2 ? -0.45 : -0.05);
				Y.push(top - 0.15 - ((top - 0.3 - yEnd) * i) / n);
			}
			X.push(-0.25, -0.25);
			Y.push(yEnd + 0.15, yEnd);
			this.dataX = X;
			this.dataY = Y;
		};
		// dashpot: cylinder hanging from the ceiling, piston rod down to the mass
		board.create(
			'curve',
			[
				[0.15, 0.15, 0.45, 0.45],
				[top - 0.15, top - 0.8, top - 0.8, top - 0.15]
			],
			{ strokeColor: colors.ink, strokeWidth: 1.5, fixed: true }
		);
		board.create(
			'segment',
			[
				[0.3, top],
				[0.3, top - 0.15]
			],
			{ strokeColor: colors.ink, strokeWidth: 1.5, fixed: true }
		);
		const piston = board.create('curve', [[0], [0]], {
			strokeColor: colors.ink,
			strokeWidth: 1.5,
			fixed: true,
			highlight: false
		});
		piston.updateDataArray = function () {
			const yEnd = xAt(t) + 0.3;
			// map the mass position [-0.9, 1.5] linearly into the cylinder
			const py = top - 0.75 + ((yEnd + 0.9) / 2.4) * 0.5;
			this.dataX = [0.2, 0.4, NaN, 0.3, 0.3];
			this.dataY = [py, py, NaN, py, yEnd];
		};
		// the mass
		board.create(
			'polygon',
			[
				[-0.55, () => xAt(t) - 0.3],
				[0.55, () => xAt(t) - 0.3],
				[0.55, () => xAt(t) + 0.3],
				[-0.55, () => xAt(t) + 0.3]
			],
			{
				fillColor: colors.blue,
				fillOpacity: 0.85,
				borders: { strokeColor: colors.ink, strokeWidth: 1 },
				vertices: { visible: false },
				fixed: true,
				highlight: false
			}
		);
		board.create('text', [-0.12, () => xAt(t), 'm'], { fontSize: 14, color: '#fff', fixed: true });
		// equilibrium line
		board.create(
			'segment',
			[
				[-0.9, 0],
				[X0 + T, 0]
			],
			{ strokeColor: colors.gray, dash: 2, strokeWidth: 1, fixed: true }
		);

		// graph: full trajectory faint, traced part bold
		const ghost = board.create('curve', [[0], [0]], {
			strokeColor: colors.blue,
			strokeOpacity: 0.25,
			strokeWidth: 1.5,
			fixed: true,
			highlight: false
		});
		ghost.updateDataArray = function () {
			this.dataX = sol.t.map((s) => X0 + s);
			this.dataY = sol.x.map((x) => x[0]);
		};
		const trace = board.create('curve', [[0], [0]], {
			strokeColor: colors.blue,
			strokeWidth: 2.5,
			fixed: true,
			highlight: false
		});
		trace.updateDataArray = function () {
			const n = Math.min(sol.t.length, Math.round(t / dt) + 1);
			this.dataX = sol.t.slice(0, n).map((s) => X0 + s);
			this.dataY = sol.x.slice(0, n).map((x) => x[0]);
		};
		board.create('point', [() => X0 + t, () => xAt(t)], {
			name: '',
			size: 4,
			color: colors.red,
			fixed: true,
			showInfobox: false
		});
		board.create(
			'segment',
			[
				[0.6, () => xAt(t)],
				[() => X0 + t, () => xAt(t)]
			],
			{ strokeColor: colors.red, strokeOpacity: 0.3, dash: 1, fixed: true }
		);
		board.create(
			'segment',
			[
				[X0, -2.4],
				[X0, 2.4]
			],
			{ strokeColor: '#9aa3b2', strokeWidth: 1, fixed: true }
		);
		board.create('text', [X0 + T - 0.6, -0.25, 't'], { fontSize: 13, fixed: true });
		board.create('text', [X0 + 0.1, 2.3, 'x(t)'], { fontSize: 13, fixed: true });
	}

	onMount(() => {
		let raf = 0;
		let last = 0;
		/** @param {number} now */
		const tick = (now) => {
			if (playing && last) {
				t += Math.min(0.05, (now - last) / 1000);
				if (t > T) t = 0;
			}
			last = now;
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});

	function restart() {
		t = 0;
		playing = true;
	}
</script>

<JSXBoard
	bbox={[-1, 2.6, X0 + T + 0.3, -2.6]}
	height={360}
	axis={false}
	{setup}
	deps={[m, c, k, x0, t]}
	caption="The mass moves on the left; its displacement x(t) is traced on the right."
>
	<div class="row">
		<button onclick={() => (playing = !playing)}>{playing ? 'Pause' : 'Play'}</button>
		<button onclick={restart}>Restart</button>
		<span><Tex math={`\\omega_0 = \\sqrt{k/m} = ${fmt(w0)}`} /></span>
		<span><Tex math={`\\zeta = \\frac{c}{2\\sqrt{mk}} = ${fmt(zeta)}`} /></span>
		<strong class="kind">{kind}</strong>
	</div>
	<Slider label="mass m" bind:value={m} min={0.2} max={4} step={0.05} unit=" kg" />
	<Slider label="damping c" bind:value={c} min={0} max={15} step={0.05} unit=" N·s/m" />
	<Slider label="stiffness k" bind:value={k} min={1} max={30} step={0.1} unit=" N/m" />
	<Slider label="start x₀" bind:value={x0} min={-1.2} max={1.2} step={0.05} unit=" m" />
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.9rem;
		margin-bottom: 0.3rem;
		font-size: 0.9rem;
	}
	.kind {
		color: var(--accent-strong);
	}
	button {
		padding: 0.2rem 0.8rem;
		border: 1px solid var(--accent);
		border-radius: 6px;
		background: var(--surface);
		color: var(--accent-strong);
		cursor: pointer;
		font: inherit;
	}
</style>
