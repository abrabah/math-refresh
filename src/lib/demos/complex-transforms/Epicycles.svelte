<!--
	@component
	Epicycles: a chain of rotating phasors, one per harmonic, whose tip height
	traces the Fourier partial sum of a square wave (or sawtooth).
	Harmonic k spins k times as fast and has radius equal to its coefficient.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const MAX = 25; // max number of circles drawn
	const PI = Math.PI;

	let terms = $state(3);
	let speed = $state(1);
	let playing = $state(true);
	/** @type {'square' | 'sawtooth'} */
	let wave = $state('square');
	/** @type {any} */
	let board = $state();

	let time = 0;
	const cx = -2.2; // centre of the first circle
	const x0 = 0.6; // where the traced wave starts
	const dx = 0.025;
	const TRAIL = 320;
	/** tips of the phasor chain; tips[0] is the centre */
	const tips = Array.from({ length: MAX + 1 }, () => [cx, 0]);
	/** @type {number[]} */ const trailX = [];
	/** @type {number[]} */ const trailY = [];

	/** list of [harmonic, radius] for the current wave */
	function harmonics() {
		/** @type {[number, number][]} */
		const list = [];
		for (let k = 1; list.length < terms; k++) {
			if (wave === 'square') {
				if (k % 2) list.push([k, 4 / (PI * k)]);
			} else list.push([k, ((k % 2 ? 1 : -1) * 2) / (PI * k)]);
		}
		return list;
	}

	function compute() {
		const list = harmonics();
		let x = cx;
		let y = 0;
		tips[0] = [x, y];
		for (let j = 0; j < MAX; j++) {
			if (j < list.length) {
				const [k, r] = list[j];
				x += r * Math.cos(k * time);
				y += r * Math.sin(k * time);
			}
			tips[j + 1] = [x, y];
		}
	}

	function radius(/** @type {number} */ j) {
		const list = harmonics();
		return j < list.length ? Math.abs(list[j][1]) : 0;
	}

	/** @param {any} b */
	function setup(b) {
		compute();
		for (let j = 0; j < MAX; j++) {
			const c = b.create('point', [() => tips[j][0], () => tips[j][1]], { visible: false });
			const d = b.create('point', [() => tips[j + 1][0], () => tips[j + 1][1]], { visible: false });
			b.create('circle', [c, () => radius(j)], {
				strokeColor: colors.gray,
				strokeOpacity: 0.55,
				strokeWidth: 1,
				fillOpacity: 0,
				highlight: false
			});
			b.create('segment', [c, d], { strokeColor: colors.blue, strokeWidth: 2, highlight: false });
		}
		const tip = b.create('point', [() => tips[MAX][0], () => tips[MAX][1]], {
			name: '',
			fixed: true,
			color: colors.red,
			size: 3
		});
		b.create('segment', [tip, [() => x0, () => tips[MAX][1]]], { strokeColor: colors.red, dash: 2, strokeWidth: 1, highlight: false });
		const trail = b.create('curve', [[0], [0]], { strokeColor: colors.red, strokeWidth: 2.5, highlight: false });
		trail.updateDataArray = function () {
			this.dataX = trailX;
			this.dataY = trailY;
		};
	}

	$effect(() => {
		if (!board) return;
		let last = performance.now();
		let id = requestAnimationFrame(function loop(now) {
			const dt = Math.min((now - last) / 1000, 0.05);
			last = now;
			if (playing) {
				time += dt * speed * 1.5;
				compute();
				trailY.unshift(tips[MAX][1]);
				if (trailY.length > TRAIL) trailY.pop();
				trailX.length = trailY.length;
				for (let i = 0; i < trailY.length; i++) trailX[i] = x0 + i * dx * speed;
				board.update();
			}
			id = requestAnimationFrame(loop);
		});
		return () => cancelAnimationFrame(id);
	});

	// clear the trail when the shape of the sum changes
	$effect(() => {
		void terms;
		void wave;
		trailX.length = 0;
		trailY.length = 0;
		compute();
		board?.update();
	});
</script>

<JSXBoard
	bind:board
	bbox={[-4, 2.1, 9, -2.1]}
	keepAspectRatio={true}
	axis={false}
	height={320}
	{setup}
	caption="Each circle is one harmonic: a phasor of radius equal to its Fourier coefficient spinning at k times the fundamental. The height of the last tip draws the partial sum."
>
	<div class="buttons">
		<button class:on={wave === 'square'} onclick={() => (wave = 'square')}>square wave</button>
		<button class:on={wave === 'sawtooth'} onclick={() => (wave = 'sawtooth')}>sawtooth</button>
		<button class="gap" onclick={() => (playing = !playing)}>{playing ? 'Pause' : 'Play'}</button>
	</div>
	<Slider label="number of circles" bind:value={terms} min={1} max={MAX} step={1} />
	<Slider label="speed" bind:value={speed} min={0.2} max={2} step={0.1} />
	<div class="readout">
		<Tex
			math={wave === 'square'
				? `y(t) = \\sum_{\\text{odd } k} \\tfrac{4}{\\pi k}\\,\\operatorname{Im} e^{jkt} \\quad (${terms}\\text{ terms})`
				: `y(t) = \\sum_{k} \\tfrac{2(-1)^{k+1}}{\\pi k}\\,\\operatorname{Im} e^{jkt} \\quad (${terms}\\text{ terms})`}
		/>
	</div>
</JSXBoard>

<style>
	.buttons {
		display: flex;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
		font-size: 0.9rem;
	}
	.gap {
		margin-left: 0.8rem;
	}
	button {
		font: inherit;
		padding: 0.15rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		cursor: pointer;
	}
	button.on {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.readout {
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
</style>
