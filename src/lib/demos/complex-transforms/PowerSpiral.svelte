<!--
	@component
	The powers z^0, z^1, z^2, ..., z^N of z = r e^{iθ}. Each step rotates by θ and scales by r,
	so the points lie on a spiral: inward if r < 1, outward if r > 1, on the unit circle if r = 1.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const MAXN = 40;
	let r = $state(0.95);
	let deg = $state(30);
	let N = $state(16);

	const th = $derived((deg * Math.PI) / 180);
	const pw = (/** @type {number} */ k) => [Math.pow(r, k) * Math.cos(k * th), Math.pow(r, k) * Math.sin(k * th)];

	/** @param {any} board */
	function setup(board) {
		board.create('circle', [board.create('point', [0, 0], { visible: false }), 1], {
			strokeColor: colors.gray,
			dash: 2,
			strokeWidth: 1,
			fixed: true
		});
		const path = board.create('curve', [[], []], { strokeColor: colors.purple, strokeWidth: 1.5, strokeOpacity: 0.6 });
		path.updateDataArray = function () {
			const xs = [];
			const ys = [];
			for (let k = 0; k <= N; k++) {
				const [x, y] = pw(k);
				xs.push(x);
				ys.push(y);
			}
			this.dataX = xs;
			this.dataY = ys;
		};
		/** @type {any[]} */
		const pts = [];
		for (let k = 0; k <= MAXN; k++) {
			pts.push(
				board.create('point', [() => pw(k)[0], () => pw(k)[1]], {
					name: k <= 3 ? `z<sup>${k}</sup>` : '',
					fixed: true,
					size: k === 1 ? 5 : 3,
					color: k === 1 ? colors.red : colors.blue,
					label: { fontSize: 12 }
				})
			);
		}
		const refresh = () => pts.forEach((p, k) => p.setAttribute({ visible: k <= N }));
		refresh();
		return refresh;
	}
</script>

<JSXBoard bbox={[-2.2, 2.2, 2.2, -2.2]} height={380} keepAspectRatio grid {setup} deps={[r, deg, N]} caption="Powers of z (red). Each power is the previous one rotated by arg z and scaled by |z|.">
	<Slider label="|z| = r" tex bind:value={r} min={0.7} max={1.1} step={0.005} digits={3} />
	<Slider label="\arg z" tex bind:value={deg} min={0} max={180} step={1} digits={0} unit="°" />
	<Slider label="N" tex bind:value={N} min={1} max={MAXN} step={1} digits={0} />
	<div class="readout">
		<Tex math={`z^{${N}} = ${r.toFixed(3)}^{${N}}\\, e^{i\\,${N}\\cdot${deg}^\\circ} = ${Math.pow(r, N).toFixed(3)}\\angle ${(((N * deg + 180) % 360) - 180).toFixed(0)}^\\circ`} />
	</div>
</JSXBoard>

<style>
	.readout {
		margin-top: 0.3rem;
		font-size: 0.95rem;
	}
</style>
