<!--
	@component
	A line as r(t) = p + t·d. Drag the base point p and the tip of the direction vector d;
	the slider moves the parameter t, and the point r(t) slides along the line.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let t = $state(1);
	let p = $state([-2, 1]);
	let d = $state([2, 1]);

	const fmt = (/** @type {number} */ x) => String(Math.round(x * 100) / 100);
	const r = $derived([p[0] + t * d[0], p[1] + t * d[1]]);
	// normal form: n = (-d2, d1), n·x = n·p
	const n = $derived([-d[1], d[0]]);
	const rhs = $derived(n[0] * p[0] + n[1] * p[1]);
	/** @param {number} c @param {string} name @param {boolean} first */
	const term = (c, name, first) => {
		if (Math.abs(c) < 1e-9) return '';
		const sgn = c < 0 ? '-' : first ? '' : '+';
		const mag = Math.abs(c) === 1 ? '' : fmt(Math.abs(c));
		return `${sgn} ${mag}${name}`;
	};

	/** @param {any} board */
	function setup(board) {
		const P = board.create('point', [p[0], p[1]], { name: 'p', snapToGrid: true, size: 5, color: colors.blue, label: { offset: [-14, 12] } });
		const D = board.create('point', [p[0] + d[0], p[1] + d[1]], {
			name: 'd',
			snapToGrid: true,
			size: 4,
			color: colors.red,
			label: { offset: [6, 10] }
		});
		const sync = () => {
			p = [P.X(), P.Y()];
			d = [D.X() - P.X(), D.Y() - P.Y()];
		};
		P.on('drag', () => {
			// keep d fixed when p moves
			D.moveTo([P.X() + d[0], P.Y() + d[1]]);
			sync();
		});
		D.on('drag', sync);
		board.create('line', [P, D], { strokeColor: colors.purple, strokeWidth: 2, strokeOpacity: 0.6 });
		board.create('arrow', [P, D], { strokeColor: colors.red, strokeWidth: 3 });
		const O = board.create('point', [0, 0], { visible: false, fixed: true });
		const Rpt = board.create('point', [() => P.X() + t * (D.X() - P.X()), () => P.Y() + t * (D.Y() - P.Y())], {
			name: 'r(t)',
			fixed: true,
			size: 5,
			color: colors.green,
			label: { offset: [8, -14] }
		});
		board.create('arrow', [O, Rpt], { strokeColor: colors.green, strokeWidth: 2, dash: 2 });
	}
</script>

<JSXBoard bbox={[-7, 6, 7, -5]} height={380} grid keepAspectRatio {setup} deps={t} caption="Drag p (blue) and the tip of d (red). The slider t moves the green point r(t) = p + t·d along the line.">
	<Slider label="t" tex bind:value={t} min={-3} max={3} step={0.05} />
	<div class="readout">
		<Tex math={`\\mathbf r(${fmt(t)}) = (${fmt(p[0])}, ${fmt(p[1])}) + ${fmt(t)}\\,(${fmt(d[0])}, ${fmt(d[1])}) = (${fmt(r[0])},\\ ${fmt(r[1])})`} />
		{#if Math.abs(d[0]) + Math.abs(d[1]) > 0}
			<Tex math={`\\text{same line: } ${term(n[0], 'x', true)} ${term(n[1], 'y', Math.abs(n[0]) < 1e-9)} = ${fmt(rhs)}`} />
		{/if}
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-around;
		gap: 0.6rem 1.2rem;
		margin-top: 0.4rem;
	}
</style>
