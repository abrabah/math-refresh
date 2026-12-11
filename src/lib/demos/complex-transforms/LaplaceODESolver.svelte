<!--
	@component
	Solves y'' + a y' + b y = K·u(t), y(0) = y0, y'(0) = v0 with the Laplace method and
	shows every stage: Y(s), the poles, the partial-fraction type and the solution y(t).
	Dots are an independent numerical (Runge–Kutta) solution, to show the formula is right.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let a = $state(3);
	let b = $state(2);
	let K = $state(2);
	let y0 = $state(0);
	let v0 = $state(0);

	const fx = (/** @type {number} */ v, d = 2) => {
		const r = Number(v.toFixed(d));
		return Object.is(r, -0) ? '0' : String(r);
	};
	const signed = (/** @type {number} */ v, d = 2) => (v < 0 ? `- ${fx(-v, d)}` : `+ ${fx(v, d)}`);

	const sol = $derived.by(() => {
		const disc = a * a - 4 * b;
		const yss = K / b;
		const A0 = y0 - yss;
		if (Math.abs(disc) < 1e-9) {
			const r = -a / 2;
			const B = v0 - r * A0;
			return {
				kind: 'repeated real poles',
				poles: `s = ${fx(r)} \\text{ (double)}${K === 0 ? '' : ', \\; s = 0'}`,
				f: (/** @type {number} */ t) => yss + (A0 + B * t) * Math.exp(r * t),
				tex: `y(t) = ${fx(yss)} ${signed(A0)}\\,e^{${fx(r)}t} ${signed(B)}\\,t\\,e^{${fx(r)}t}`
			};
		}
		if (disc > 0) {
			const r1 = (-a + Math.sqrt(disc)) / 2;
			const r2 = (-a - Math.sqrt(disc)) / 2;
			const c1 = (v0 - r2 * A0) / (r1 - r2);
			const c2 = A0 - c1;
			return {
				kind: 'distinct real poles',
				poles: `s = ${fx(r1)}, \\; s = ${fx(r2)}${K === 0 ? '' : ', \\; s = 0'}`,
				f: (/** @type {number} */ t) => yss + c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t),
				tex: `y(t) = ${fx(yss)} ${signed(c1)}\\,e^{${fx(r1)}t} ${signed(c2)}\\,e^{${fx(r2)}t}`
			};
		}
		const al = -a / 2;
		const be = Math.sqrt(-disc) / 2;
		const B = (v0 - al * A0) / be;
		return {
			kind: 'complex conjugate poles',
			poles: `s = ${fx(al)} \\pm ${fx(be)}i${K === 0 ? '' : ', \\; s = 0'}`,
			f: (/** @type {number} */ t) => yss + Math.exp(al * t) * (A0 * Math.cos(be * t) + B * Math.sin(be * t)),
			tex: `y(t) = ${fx(yss)} + e^{${fx(al)}t}\\left(${fx(A0)}\\cos ${fx(be)}t ${signed(B)}\\sin ${fx(be)}t\\right)`
		};
	});

	/** RK4 solution sampled every 0.25 s, independent of the formula. */
	const numeric = $derived.by(() => {
		const pts = [];
		let y = y0;
		let v = v0;
		const h = 0.005;
		const acc = (/** @type {number} */ yy, /** @type {number} */ vv) => K - a * vv - b * yy;
		for (let i = 0; i <= 2000; i++) {
			if (i % 50 === 0) pts.push([i * h, y]);
			const k1y = v, k1v = acc(y, v);
			const k2y = v + (h / 2) * k1v, k2v = acc(y + (h / 2) * k1y, v + (h / 2) * k1v);
			const k3y = v + (h / 2) * k2v, k3v = acc(y + (h / 2) * k2y, v + (h / 2) * k2v);
			const k4y = v + h * k3v, k4v = acc(y + h * k3y, v + h * k3v);
			y += (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
			v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
		}
		return pts;
	});

	const Ytex = $derived(
		`Y(s) = \\frac{${fx(K)}/s ${y0 === 0 ? '' : `${signed(y0)}(s + ${fx(a)})`} ${v0 === 0 ? '' : signed(v0)}}{s^2 + ${fx(a)}s + ${fx(b)}}`
	);

	/** @type {any[]} */
	let dots = [];
	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ t) => sol.f(t), 0, 10], { strokeColor: colors.blue, highlight: false });
		board.create('functiongraph', [() => K / b, 0, 10], { strokeColor: colors.gray, dash: 2, strokeWidth: 1, highlight: false });
		dots = numeric.map((_, i) =>
			board.create('point', [() => numeric[i]?.[0] ?? 0, () => numeric[i]?.[1] ?? 0], {
				name: '',
				fixed: true,
				size: 2,
				color: colors.red,
				showInfobox: false,
				highlight: false
			})
		);
	}
</script>

<JSXBoard bbox={[-0.5, 3, 10.3, -1.5]} height={320} {setup} deps={[a, b, K, y0, v0]} caption="Blue: the Laplace solution y(t). Red dots: a numerical (Runge–Kutta) solution. Dashed: the steady state K/b.">
	<div class="eq"><Tex math={`y'' + ${fx(a)}y' + ${fx(b)}y = ${fx(K)},\\quad y(0) = ${fx(y0)},\\; y'(0) = ${fx(v0)}`} /></div>
	<div class="grid">
		<Slider label="a" tex bind:value={a} min={0} max={6} step={0.1} />
		<Slider label="b" tex bind:value={b} min={0.5} max={10} step={0.1} />
		<Slider label="K" tex bind:value={K} min={0} max={5} step={0.1} />
		<Slider label="y(0)" tex bind:value={y0} min={-1} max={2} step={0.1} />
		<Slider label="y'(0)" tex bind:value={v0} min={-3} max={3} step={0.1} />
	</div>
	<ol class="steps">
		<li>Transform: <Tex math={Ytex} /></li>
		<li>Poles of <Tex math="Y(s)" />: <Tex math={sol.poles} /> ({sol.kind})</li>
		<li>Invert: <Tex math={sol.tex} /></li>
	</ol>
</JSXBoard>

<style>
	.eq {
		text-align: center;
		margin-bottom: 0.4rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		column-gap: 1.2rem;
	}
	.steps {
		margin: 0.5rem 0 0;
		padding-left: 1.4rem;
		font-size: 0.92rem;
		line-height: 1.9;
	}
</style>
