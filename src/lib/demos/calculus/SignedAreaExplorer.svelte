<!--
	@component
	Signed area: pick a function and the limits a and b. Area above the x-axis is
	shaded green (counts +), area below is shaded red (counts −). The readout shows
	the positive part, the negative part, the definite integral (net) and the total area.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const choices = [
		{ label: 'sin x', tex: '\\sin x', f: (/** @type {number} */ x) => Math.sin(x) },
		{ label: 'x − 1', tex: 'x - 1', f: (/** @type {number} */ x) => x - 1 },
		{ label: '(x³ − 4x)/2', tex: '\\tfrac{1}{2}(x^3 - 4x)', f: (/** @type {number} */ x) => (x ** 3 - 4 * x) / 2 },
		{ label: '2 − x²/2', tex: '2 - \\tfrac{1}{2}x^2', f: (/** @type {number} */ x) => 2 - (x * x) / 2 }
	];

	let which = $state(0);
	let a = $state(-1);
	let b = $state(3);

	const f = (/** @type {number} */ x) => choices[which].f(x);

	/** Composite Simpson's rule for a positive/negative part. @param {(x:number)=>number} g */
	function simpson(g, lo, hi, n = 400) {
		if (hi === lo) return 0;
		const h = (hi - lo) / n;
		let s = g(lo) + g(hi);
		for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(lo + i * h);
		return (s * h) / 3;
	}

	const lo = $derived(Math.min(a, b));
	const hi = $derived(Math.max(a, b));
	const sign = $derived(b >= a ? 1 : -1);
	const pos = $derived(simpson((x) => Math.max(choices[which].f(x), 0), lo, hi));
	const neg = $derived(simpson((x) => Math.min(choices[which].f(x), 0), lo, hi));
	const net = $derived(sign * (pos + neg));
	const total = $derived(pos - neg);

	/** @param {any} board */
	function setup(board) {
		/** Closed region between the x-axis and max(f,0) (or min(f,0)). @param {(y:number)=>number} clip */
		const region = (clip, color) => {
			const c = board.create('curve', [[], []], { strokeWidth: 0, fillColor: color, fillOpacity: 0.35, highlight: false });
			c.updateDataArray = function () {
				const l = Math.min(a, b);
				const r = Math.max(a, b);
				const N = 200;
				this.dataX = [l];
				this.dataY = [0];
				for (let i = 0; i <= N; i++) {
					const x = l + ((r - l) * i) / N;
					this.dataX.push(x);
					this.dataY.push(clip(f(x)));
				}
				this.dataX.push(r);
				this.dataY.push(0);
			};
		};
		region((y) => Math.max(y, 0), colors.green);
		region((y) => Math.min(y, 0), colors.red);
		board.create('functiongraph', [f], { strokeColor: colors.blue, highlight: false });
		board.create('point', [() => a, 0], { name: 'a', fixed: true, size: 3, color: colors.ink, label: { offset: [-4, -14] } });
		board.create('point', [() => b, 0], { name: 'b', fixed: true, size: 3, color: colors.ink, label: { offset: [-4, -14] } });
	}
</script>

<JSXBoard bbox={[-4, 4, 4, -4]} height={360} {setup} deps={[which, a, b]} caption="Green area counts as positive, red area as negative. The definite integral is green minus red.">
	<div class="picker">
		<span>f(x) =</span>
		{#each choices as c, i (c.label)}
			<button class:active={which === i} onclick={() => (which = i)}>{c.label}</button>
		{/each}
	</div>
	<Slider label="a" tex bind:value={a} min={-4} max={4} step={0.05} />
	<Slider label="b" tex bind:value={b} min={-4} max={4} step={0.05} />
	<div class="readout">
		<span class="green"><Tex math={`A_+ = ${pos.toFixed(3)}`} /></span>
		<span class="red"><Tex math={`A_- = ${(-neg).toFixed(3)}`} /></span>
		<span><Tex math={`\\int_{${a.toFixed(2)}}^{${b.toFixed(2)}} ${choices[which].tex}\\,dx = ${net.toFixed(3)}`} /></span>
		<span class="muted"><Tex math={`\\text{total area} = ${total.toFixed(3)}`} /></span>
	</div>
</JSXBoard>

<style>
	.picker {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
		font-size: 0.9rem;
	}
	.picker button {
		font: inherit;
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		cursor: pointer;
	}
	.picker button.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.green {
		color: #2a9d8f;
	}
	.red {
		color: #e05d5d;
	}
	.muted {
		color: var(--text-muted);
	}
</style>
