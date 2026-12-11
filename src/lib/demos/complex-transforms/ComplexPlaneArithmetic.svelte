<!--
	@component
	Drag z and w around the complex plane (they snap to a 0.5 grid) and pick an
	operation: the sum (parallelogram rule), the product (lengths multiply, angles add),
	or the conjugate (reflection in the real axis).
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';

	let { start = 'sum' } = $props();

	let zr = $state(2);
	let zi = $state(1);
	let wr = $state(1);
	let wi = $state(2);
	let mode = $state(start);

	const fmt = (/** @type {number} */ v) => (Math.abs(v) < 0.005 ? '0' : String(Math.round(v * 100) / 100));
	const cx = (/** @type {number} */ re, /** @type {number} */ im) =>
		`${fmt(re)} ${im < 0 ? '-' : '+'} ${fmt(Math.abs(im))}i`;
	const deg = (/** @type {number} */ re, /** @type {number} */ im) => (Math.atan2(im, re) * 180) / Math.PI;
	const mod = (/** @type {number} */ re, /** @type {number} */ im) => Math.hypot(re, im);

	const result = $derived(
		mode === 'sum'
			? [zr + wr, zi + wi]
			: mode === 'product'
				? [zr * wr - zi * wi, zr * wi + zi * wr]
				: [zr, -zi]
	);

	const readout = $derived(
		mode === 'sum'
			? `z + w = (${cx(zr, zi)}) + (${cx(wr, wi)}) = ${cx(result[0], result[1])}`
			: mode === 'product'
				? `z\\,w = ${cx(result[0], result[1])}, \\quad |z||w| = ${fmt(mod(zr, zi))}\\cdot${fmt(mod(wr, wi))} = ${fmt(mod(result[0], result[1]))}, \\quad \\arg z + \\arg w = ${fmt(deg(zr, zi))}^\\circ + ${fmt(deg(wr, wi))}^\\circ`
				: `z = ${cx(zr, zi)}, \\quad \\bar z = ${cx(zr, -zi)}, \\quad z\\bar z = ${fmt(zr * zr + zi * zi)}`
	);

	/** @type {(() => void) | undefined} */
	let refresh;

	/** @param {any} board */
	function setup(board) {
		const snap = { snapToGrid: true, snapSizeX: 0.5, snapSizeY: 0.5 };
		const O = board.create('point', [0, 0], { visible: false, fixed: true });
		const Z = board.create('point', [zr, zi], { name: 'z', size: 5, color: colors.blue, ...snap });
		const W = board.create('point', [wr, wi], { name: 'w', size: 5, color: colors.green, ...snap });
		Z.on('drag', () => ((zr = Z.X()), (zi = Z.Y())));
		W.on('drag', () => ((wr = W.X()), (wi = W.Y())));
		board.create('arrow', [O, Z], { strokeColor: colors.blue, strokeWidth: 2.5 });
		const wArrow = board.create('arrow', [O, W], { strokeColor: colors.green, strokeWidth: 2.5 });

		const R = board.create('point', [() => result[0], () => result[1]], {
			name: () => (mode === 'sum' ? 'z + w' : mode === 'product' ? 'zw' : 'z̄'),
			fixed: true,
			size: 5,
			color: colors.red
		});
		const rArrow = board.create('arrow', [O, R], { strokeColor: colors.red, strokeWidth: 2.5 });
		// parallelogram edges for the sum
		const p1 = board.create('segment', [Z, R], { strokeColor: colors.green, dash: 2, strokeWidth: 1.5 });
		const p2 = board.create('segment', [W, R], { strokeColor: colors.blue, dash: 2, strokeWidth: 1.5 });
		// mirror line for the conjugate
		const mirror = board.create('segment', [Z, R], { strokeColor: colors.gray, dash: 1, strokeWidth: 1.5 });
		// angle arcs for the product
		const E = board.create('point', [1, 0], { visible: false, fixed: true });
		const arcZ = board.create('angle', [E, O, Z], {
			radius: 0.7,
			name: '',
			fillColor: colors.blue,
			fillOpacity: 0.15,
			strokeColor: colors.blue
		});
		const arcR = board.create('angle', [E, O, R], {
			radius: 1.1,
			name: '',
			fillColor: colors.red,
			fillOpacity: 0.1,
			strokeColor: colors.red
		});

		refresh = () => {
			const sum = mode === 'sum';
			const prod = mode === 'product';
			const conj = mode === 'conjugate';
			for (const el of [p1, p2]) el.setAttribute({ visible: sum });
			mirror.setAttribute({ visible: conj });
			for (const el of [arcZ, arcR]) el.setAttribute({ visible: prod });
			for (const el of [W, wArrow]) el.setAttribute({ visible: !conj });
			R.setName(sum ? 'z + w' : prod ? 'zw' : 'z\u0304');
		};
		refresh();
		return refresh;
	}
</script>

<JSXBoard bbox={[-6, 6, 6, -6]} height={420} keepAspectRatio grid {setup} deps={[mode, zr, zi, wr, wi]} caption="Drag z (blue) and w (green). The red point is the result of the chosen operation.">
	<div class="modes">
		<button class="btn small" class:primary={mode === 'sum'} onclick={() => (mode = 'sum')}>z + w</button>
		<button class="btn small" class:primary={mode === 'product'} onclick={() => (mode = 'product')}>z · w</button>
		<button class="btn small" class:primary={mode === 'conjugate'} onclick={() => (mode = 'conjugate')}>conjugate of z</button>
	</div>
	<div class="readout"><Tex math={readout} /></div>
</JSXBoard>

<style>
	.modes {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
		margin-bottom: 0.4rem;
	}
	.readout {
		font-size: 0.95rem;
		overflow-x: auto;
	}
</style>
