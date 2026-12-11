<!--
	@component
	y'' + b y' + c y = 0 with y(0) = y0, y'(0) = v0. Left: roots of r² + b r + c = 0 in the complex plane.
	Right: the solution y(t). Move b and c and watch the roots and the solution change character.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { solveSystem, fmt } from './ode.js';

	let b = $state(1);
	let c = $state(4);
	let y0 = $state(1);
	let v0 = $state(0);

	const disc = $derived(b * b - 4 * c);
	const roots = $derived.by(() => {
		if (disc >= 0) {
			const s = Math.sqrt(disc);
			return [
				{ re: (-b - s) / 2, im: 0 },
				{ re: (-b + s) / 2, im: 0 }
			];
		}
		const s = Math.sqrt(-disc);
		return [
			{ re: -b / 2, im: s / 2 },
			{ re: -b / 2, im: -s / 2 }
		];
	});
	const kind = $derived(Math.abs(disc) < 1e-9 ? 'repeated' : disc > 0 ? 'real' : 'complex');

	const formula = $derived.by(() => {
		const [r1, r2] = roots;
		if (kind === 'repeated') return `y = (c_1 + c_2 t)\\,e^{${fmt(r1.re)}t}`;
		if (kind === 'real') return `y = c_1 e^{${fmt(r1.re)}t} + c_2 e^{${fmt(r2.re)}t}`;
		return `y = e^{${fmt(r1.re)}t}\\big(c_1\\cos ${fmt(r1.im)}t + c_2 \\sin ${fmt(r1.im)}t\\big)`;
	});
	const caseText = $derived(
		kind === 'repeated'
			? 'Repeated real root'
			: kind === 'real'
				? 'Two distinct real roots'
				: Math.abs(b) < 1e-9
					? 'Purely imaginary roots: pure oscillation'
					: 'Complex conjugate roots'
	);

	const sol = $derived(
		solveSystem((_t, [y, v]) => [v, -b * v - c * y], 0, [y0, v0], 0.01, 1200, 1e4)
	);

	/** @param {any} board */
	function setupRoots(board) {
		for (let i = 0; i < 2; i++) {
			board.create('point', [() => roots[i].re, () => roots[i].im], {
				name: '',
				size: 6,
				face: 'x',
				strokeColor: i === 0 ? colors.red : colors.purple,
				strokeWidth: 3,
				fixed: true,
				showInfobox: false
			});
		}
		board.create('text', [2.6, -0.4, 'Re'], { fontSize: 12, fixed: true });
		board.create('text', [0.15, 2.8, 'Im'], { fontSize: 12, fixed: true });
		board.create('text', [-3.8, 2.8, 'stable side'], {
			fontSize: 11,
			color: colors.green,
			fixed: true
		});
	}

	/** @param {any} board */
	function setupSol(board) {
		const curve = board.create('curve', [[0], [0]], {
			strokeColor: colors.blue,
			strokeWidth: 2.5,
			fixed: true,
			highlight: false
		});
		curve.updateDataArray = function () {
			this.dataX = sol.t;
			this.dataY = sol.x.map((x) => x[0]);
		};
		board.create('text', [11.3, -0.3, 't'], { fontSize: 13, fixed: true });
	}
</script>

<div class="wrap">
	<div class="roots">
		<JSXBoard
			bbox={[-4, 3.2, 3.2, -3.2]}
			height={260}
			keepAspectRatio
			setup={setupRoots}
			deps={[b, c]}
			caption="Roots of r² + br + c = 0"
		/>
	</div>
	<div class="sol">
		<JSXBoard
			bbox={[-0.5, 2.2, 12, -2.2]}
			height={260}
			setup={setupSol}
			deps={[b, c, y0, v0]}
			caption="Solution y(t)"
		/>
	</div>
</div>
<div class="controls">
	<div class="eq">
		<Tex math={`y'' + ${fmt(b)}\\,y' + ${fmt(c)}\\,y = 0`} /> <span class="case">{caseText}</span>
	</div>
	<div class="eq"><Tex math={formula} /></div>
	<Slider label="b" tex bind:value={b} min={-1} max={6} step={0.05} />
	<Slider label="c" tex bind:value={c} min={-2} max={9} step={0.05} />
	<Slider label="y(0)" tex bind:value={y0} min={-1.5} max={1.5} step={0.05} />
	<Slider label="y'(0)" tex bind:value={v0} min={-3} max={3} step={0.05} />
</div>

<style>
	.wrap {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		gap: 0.5rem;
	}
	@media (max-width: 640px) {
		.wrap {
			grid-template-columns: 1fr;
		}
	}
	.wrap :global(figure) {
		margin: 1rem 0 0.3rem;
	}
	.controls {
		font-family: var(--font-ui);
		margin-bottom: 1.5rem;
	}
	.eq {
		margin: 0.3rem 0;
	}
	.case {
		margin-left: 1rem;
		font-size: 0.9rem;
		color: var(--text-muted);
	}
</style>
