<!--
	@component
	The geometric series 1/2 + 1/4 + 1/8 + ... as a unit square being filled:
	each new piece covers half of what is still empty.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const MAX = 14;
	let n = $state(1);

	// rectangles: each one is half of the remaining region, alternating vertical/horizontal cuts
	const rects = (() => {
		let [x0, x1, y0, y1] = [0, 1, 0, 1];
		const out = [];
		for (let k = 1; k <= MAX; k++) {
			if (k % 2 === 1) {
				const xm = (x0 + x1) / 2;
				out.push([x0, xm, y0, y1]);
				x0 = xm;
			} else {
				const ym = (y0 + y1) / 2;
				out.push([x0, x1, y0, ym]);
				y0 = ym;
			}
		}
		return out;
	})();

	const palette = [colors.blue, colors.red, colors.green, colors.purple, colors.orange, colors.gold];
	const sum = $derived(1 - 2 ** -n);

	/** @param {any} board */
	function setup(board) {
		board.create('polygon', [[0, 0], [1, 0], [1, 1], [0, 1]], {
			fillColor: '#ffffff',
			fillOpacity: 0,
			borders: { strokeColor: colors.ink, strokeWidth: 2 },
			vertices: { visible: false },
			fixed: true
		});
		const polys = rects.map(([x0, x1, y0, y1], i) =>
			board.create('polygon', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], {
				fillColor: palette[i % palette.length],
				fillOpacity: 0.55,
				borders: { strokeColor: '#ffffff', strokeWidth: 1 },
				vertices: { visible: false },
				fixed: true,
				highlight: false
			})
		);
		const labels = rects.slice(0, 5).map(([x0, x1, y0, y1], i) =>
			board.create('text', [(x0 + x1) / 2, (y0 + y1) / 2, `1/${2 ** (i + 1)}`], { anchorX: 'middle', anchorY: 'middle', fixed: true, fontSize: 16 - 2 * i })
		);
		const update = () => {
			polys.forEach((p, i) => {
				const v = i < n;
				p.setAttribute({ visible: v });
				p.borders.forEach((/** @type {any} */ b) => b.setAttribute({ visible: v }));
			});
			labels.forEach((t, i) => t.setAttribute({ visible: i < n }));
		};
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-0.15, 1.1, 1.15, -0.1]} height={340} axis={false} keepAspectRatio {setup} deps={n} caption="Each piece is half of the empty space that is left, so the shaded area creeps up on 1 but never passes it.">
	<Slider label="number of pieces n" bind:value={n} min={1} max={MAX} step={1} />
	<div class="readout">
		<Tex math={`S_{${n}} = \\tfrac12 + \\tfrac14 + \\dots + \\tfrac{1}{2^{${n}}} = 1 - \\tfrac{1}{2^{${n}}} = ${sum.toFixed(6)}`} />
		<span class="gap"><Tex math={`\\text{empty: } ${(1 - sum).toPrecision(3)}`} /></span>
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.gap {
		color: #e05d5d;
	}
</style>
