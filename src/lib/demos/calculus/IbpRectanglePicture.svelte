<!--
	@component
	The geometric picture behind integration by parts, for ∫ ln x dx.
	Blue: ∫_1^b ln x dx (area under the curve). Red: ∫_0^{ln b} e^y dy (area to the left of the curve).
	Together they fill the rectangle b × ln b, i.e. ∫ u dv + ∫ v du = [uv].
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let b = $state(4);

	const blue = $derived(b * Math.log(b) - b + 1);
	const red = $derived(b - 1);
	const rect = $derived(b * Math.log(b));

	/** @param {any} board */
	function setup(board) {
		const f = (/** @type {number} */ x) => Math.log(x);
		board.create('functiongraph', [f, 0.12, 7], { strokeColor: colors.ink, strokeWidth: 2.5, highlight: false });

		// blue: under the curve, from x = 1 to x = b
		const under = board.create('curve', [[0], [0]], {
			fillColor: colors.blue,
			fillOpacity: 0.35,
			strokeWidth: 0,
			highlight: false
		});
		under.updateDataArray = function () {
			const xs = [1];
			const ys = [0];
			for (let i = 0; i <= 80; i++) {
				const x = 1 + ((b - 1) * i) / 80;
				xs.push(x);
				ys.push(f(x));
			}
			xs.push(b, 1);
			ys.push(0, 0);
			this.dataX = xs;
			this.dataY = ys;
		};

		// red: between the y-axis and the curve, from y = 0 to y = ln b
		const left = board.create('curve', [[0], [0]], {
			fillColor: colors.red,
			fillOpacity: 0.3,
			strokeWidth: 0,
			highlight: false
		});
		left.updateDataArray = function () {
			const xs = [0];
			const ys = [0];
			for (let i = 0; i <= 80; i++) {
				const x = 1 + ((b - 1) * i) / 80;
				xs.push(x);
				ys.push(f(x));
			}
			xs.push(0, 0);
			ys.push(f(b), 0);
			this.dataX = xs;
			this.dataY = ys;
		};

		// rectangle outline
		const rectangle = board.create('curve', [[0], [0]], { strokeColor: colors.purple, strokeWidth: 1.5, dash: 2, highlight: false });
		rectangle.updateDataArray = function () {
			this.dataX = [0, b, b, 0, 0];
			this.dataY = [0, 0, f(b), f(b), 0];
		};
		board.create('point', [() => b, () => f(b)], { name: '(b, ln b)', fixed: true, size: 4, color: colors.purple, label: { offset: [8, 8] } });
		board.create('text', [5.2, 0.35, 'y = ln x'], { fixed: true, color: colors.ink });
	}
</script>

<JSXBoard bbox={[-0.6, 2.3, 7.2, -0.5]} height={320} {setup} deps={b} caption="Blue + red always fill the dashed rectangle: that is integration by parts in one picture.">
	<Slider label="b" tex bind:value={b} min={1} max={7} step={0.05} />
	<div class="readout">
		<span class="blue"><Tex math={`\\int_1^{b} \\ln x\\,dx = ${blue.toFixed(3)}`} /></span>
		<span class="red"><Tex math={`\\int_0^{\\ln b} e^{y}\\,dy = ${red.toFixed(3)}`} /></span>
		<span><Tex math={`\\text{sum} = b\\ln b = ${rect.toFixed(3)}`} /></span>
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.blue {
		color: #3d7dd8;
	}
	.red {
		color: #e05d5d;
	}
</style>
