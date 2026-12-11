<!--
	@component
	Convolution as a sliding, flipped kernel. The input x(τ) (blue) is fixed; the
	impulse response is flipped and shifted to h(t − τ) (red). The shaded area of
	their product is the output y(t), traced by the purple curve.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let t = $state(0.6);
	let a = $state(2);
	/** @type {'rc' | 'box'} */
	let kernel = $state('rc');
	/** @type {'pulse' | 'ramp'} */
	let input = $state('pulse');

	/** input signal x(τ) @param {number} s */
	function x(s) {
		if (input === 'pulse') return s >= 0 && s <= 1 ? 1 : 0;
		return s >= 0 && s <= 2 ? s / 2 : 0;
	}
	/** impulse response h(s) @param {number} s */
	function h(s) {
		if (s < 0) return 0;
		if (kernel === 'rc') return a * Math.exp(-a * s);
		const w = 1 / a; // box of width 1/a and height a (unit area)
		return s <= w ? a : 0;
	}

	const lo = -1;
	const hi = 7;
	const M = 500;
	/** y(t) = ∫ x(τ) h(t − τ) dτ, by the trapezoid rule @param {number} tt */
	function y(tt) {
		const d = (hi - lo) / M;
		let sum = 0;
		for (let i = 0; i <= M; i++) {
			const s = lo + i * d;
			const v = x(s) * h(tt - s);
			sum += i === 0 || i === M ? v / 2 : v;
		}
		return sum * d;
	}
	const yNow = $derived.by(() => {
		// read the state so the readout updates
		void kernel;
		void input;
		void a;
		return y(t);
	});

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(s) => x(s) * h(t - s), lo, hi], {
			strokeColor: colors.green,
			strokeWidth: 1,
			fillColor: colors.green,
			fillOpacity: 0.25,
			highlight: false
		});
		board.create('functiongraph', [x, lo, hi], { strokeColor: colors.blue, strokeWidth: 2.5, highlight: false });
		board.create('functiongraph', [(s) => Math.min(h(t - s), 3.2), lo, hi], {
			strokeColor: colors.red,
			strokeWidth: 2,
			dash: 2,
			highlight: false
		});
		board.create('functiongraph', [y, -1, () => t], { strokeColor: colors.purple, strokeWidth: 3, highlight: false });
		board.create('functiongraph', [y, () => t, hi], {
			strokeColor: colors.purple,
			strokeWidth: 1,
			strokeOpacity: 0.25,
			highlight: false
		});
		board.create('point', [() => t, () => y(t)], { name: 'y(t)', fixed: true, color: colors.purple, size: 4 });
		board.create('line', [() => [t, 0], () => [t, 1]], { strokeColor: colors.gray, dash: 1, strokeWidth: 1, highlight: false });
	}
</script>

<JSXBoard
	bbox={[-1, 2.2, 6, -0.4]}
	height={340}
	{setup}
	deps={[t, a, kernel, input]}
	caption="Blue: input x(τ). Dashed red: flipped, shifted kernel h(t − τ). Green area: their product, whose area is y(t). Purple: the output traced so far."
>
	<div class="buttons">
		<span>Input:</span>
		<button class:on={input === 'pulse'} onclick={() => (input = 'pulse')}>rectangular pulse</button>
		<button class:on={input === 'ramp'} onclick={() => (input = 'ramp')}>ramp</button>
		<span class="gap">Kernel:</span>
		<button class:on={kernel === 'rc'} onclick={() => (kernel = 'rc')}>RC low-pass</button>
		<button class:on={kernel === 'box'} onclick={() => (kernel = 'box')}>moving average</button>
	</div>
	<Slider label="t" tex bind:value={t} min={-0.5} max={5.5} step={0.01} />
	<Slider label={kernel === 'rc' ? 'a = 1/RC' : 'a = 1/\\text{width}'} tex bind:value={a} min={0.5} max={5} step={0.1} />
	<div class="readout">
		<Tex math={kernel === 'rc' ? `h(t) = ${a.toFixed(1)}\\,e^{-${a.toFixed(1)}t}u(t)` : `h(t) = ${a.toFixed(1)} \\text{ on } [0, ${(1 / a).toFixed(2)}]`} />
		<Tex math={`y(${t.toFixed(2)}) = \\int x(\\tau)\\,h(${t.toFixed(2)}-\\tau)\\,d\\tau \\approx ${yNow.toFixed(3)}`} />
	</div>
</JSXBoard>

<style>
	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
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
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
</style>
