<!--
	@component
	Drag two points P and Q (they snap to the grid). The demo draws the line through them,
	its rise/run triangle, and shows the slope, the slope-intercept form and the point-slope form.
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';

	let { p = [-2, -1], q = [2, 2] } = $props();

	let x1 = $state(-2);
	let y1 = $state(-1);
	let x2 = $state(2);
	let y2 = $state(2);

	const rise = $derived(y2 - y1);
	const run = $derived(x2 - x1);

	const gcd = (/** @type {number} */ m, /** @type {number} */ n) => {
		m = Math.abs(m);
		n = Math.abs(n);
		while (n) [m, n] = [n, m % n];
		return m || 1;
	};
	/** A reduced fraction n/d as TeX, e.g. "-\frac{3}{4}" or "2". */
	function frac(/** @type {number} */ n, /** @type {number} */ d) {
		if (d < 0) [n, d] = [-n, -d];
		const k = gcd(n, d);
		n /= k;
		d /= k;
		if (d === 1) return String(n);
		return `${n < 0 ? '-' : ''}\\tfrac{${Math.abs(n)}}{${d}}`;
	}
	/** coefficient in front of x: "", "-", "2", "\tfrac{1}{2}" */
	function coef(/** @type {number} */ n, /** @type {number} */ d) {
		const f = frac(n, d);
		return f === '1' ? '' : f === '-1' ? '-' : f;
	}
	/** " + 3", " - \tfrac{1}{2}" or "" */
	function signed(/** @type {number} */ n, /** @type {number} */ d) {
		if (n === 0) return '';
		const f = frac(n, d);
		return f.startsWith('-') ? ` - ${f.slice(1)}` : ` + ${f}`;
	}
	/** "x - 2", "x + 3" or "x" */
	const shifted = (/** @type {string} */ name, /** @type {number} */ v) => (v === 0 ? name : v > 0 ? `${name} - ${v}` : `${name} + ${-v}`);

	// b = y1 - m x1 = (y1·run - rise·x1) / run
	const bNum = $derived(y1 * run - rise * x1);

	const slopeTex = $derived(
		run === 0
			? rise === 0
				? '\\text{Pick two different points.}'
				: `m = \\frac{\\text{rise}}{\\text{run}} = \\frac{${rise}}{0}\\ \\text{is undefined: vertical line } x = ${x1}`
			: `m = \\frac{\\text{rise}}{\\text{run}} = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{${y2} - (${y1})}{${x2} - (${x1})} = \\frac{${rise}}{${run}} = ${frac(rise, run)}`
	);
	const interceptTex = $derived(
		run === 0
			? ''
			: rise === 0
				? `\\text{slope-intercept: } y = ${frac(bNum, run)}`
				: `\\text{slope-intercept: } y = ${coef(rise, run)}x${signed(bNum, run)}`
	);
	const pointSlopeTex = $derived(
		run === 0 ? '' : `\\text{point-slope: } ${shifted('y', y1)} = ${rise === 0 ? '0' : `${coef(rise, run)}(${shifted('x', x1)})`}`
	);

	const fmt = (/** @type {number} */ v) => String(Math.round(v * 100) / 100);

	/** @param {any} board */
	function setup(board) {
		[x1, y1] = p;
		[x2, y2] = q;
		const P = board.create('point', p, { name: 'P', snapToGrid: true, size: 5, color: colors.red });
		const Q = board.create('point', q, { name: 'Q', snapToGrid: true, size: 5, color: colors.purple });
		const sync = () => {
			x1 = Math.round(P.X());
			y1 = Math.round(P.Y());
			x2 = Math.round(Q.X());
			y2 = Math.round(Q.Y());
		};
		P.on('drag', sync);
		Q.on('drag', sync);
		P.on('up', sync);
		Q.on('up', sync);

		board.create('line', [P, Q], { strokeColor: colors.blue, strokeWidth: 2.5, highlight: false });
		const corner = board.create('point', [() => Q.X(), () => P.Y()], { visible: false });
		board.create('segment', [P, corner], { strokeColor: colors.green, strokeWidth: 3, highlight: false });
		board.create('segment', [corner, Q], { strokeColor: colors.orange, strokeWidth: 3, highlight: false });
		board.create('text', [() => (P.X() + Q.X()) / 2, () => P.Y() + (Q.Y() >= P.Y() ? -0.5 : 0.5), () => 'run = ' + fmt(Q.X() - P.X())], {
			anchorX: 'middle',
			strokeColor: colors.green,
			fixed: true,
			highlight: false
		});
		board.create('text', [() => Q.X() + 0.25, () => (P.Y() + Q.Y()) / 2, () => 'rise = ' + fmt(Q.Y() - P.Y())], {
			strokeColor: colors.orange,
			fixed: true,
			highlight: false
		});
		// y-intercept (only for non-vertical lines)
		board.create('point', [0, () => (Q.X() === P.X() ? NaN : P.Y() - ((Q.Y() - P.Y()) / (Q.X() - P.X())) * P.X())], {
			name: 'y-intercept',
			fixed: true,
			size: 3,
			color: colors.blue,
			label: { offset: [8, -12] },
			highlight: false
		});
	}
</script>

<JSXBoard bbox={[-7, 7, 7, -7]} height={400} grid {setup} deps={[x1, y1, x2, y2]} caption="Drag P and Q. Green = run (horizontal change), orange = rise (vertical change).">
	<div class="readout">
		<div><Tex math={slopeTex} /></div>
		{#if interceptTex}<div><Tex math={interceptTex} /></div>{/if}
		{#if pointSlopeTex}<div><Tex math={pointSlopeTex} /></div>{/if}
	</div>
</JSXBoard>

<style>
	.readout {
		display: grid;
		gap: 0.35rem;
		font-size: 0.95rem;
		overflow-x: auto;
	}
</style>
