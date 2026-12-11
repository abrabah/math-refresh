<!--
	@component
	Step through bisection, Newton's method or the secant method on a choice of functions.
	Drag the starting points A (and B) along the x-axis; the iterations are redrawn live.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { method: initialMethod = 'newton', preset: initialPreset = 0 } = $props();

	/** @type {{ label: string, tex: string, f: (x: number) => number, df: (x: number) => number, bbox: number[], a: number, b: number }[]} */
	const presets = [
		{ label: 'x² − 2', tex: 'x^2 - 2', f: (x) => x * x - 2, df: (x) => 2 * x, bbox: [-0.5, 3.5, 3.5, -2.8], a: 1, b: 2 },
		{ label: 'x³ − 2x − 5', tex: 'x^3 - 2x - 5', f: (x) => x ** 3 - 2 * x - 5, df: (x) => 3 * x * x - 2, bbox: [-1, 12, 4, -10], a: 1, b: 3 },
		{ label: 'cos x − x', tex: '\\cos x - x', f: (x) => Math.cos(x) - x, df: (x) => -Math.sin(x) - 1, bbox: [-1, 2, 3, -2.5], a: 0, b: 2 },
		{ label: 'x³ − 2x + 2 (cycle)', tex: 'x^3 - 2x + 2', f: (x) => x ** 3 - 2 * x + 2, df: (x) => 3 * x * x - 2, bbox: [-3, 6, 3, -4], a: 0, b: -2.5 },
		{ label: 'arctan x (overshoot)', tex: '\\arctan x', f: (x) => Math.atan(x), df: (x) => 1 / (1 + x * x), bbox: [-7, 2, 7, -2], a: 1.5, b: -2 },
		{ label: '∛x (diverges)', tex: '\\sqrt[3]{x}', f: (x) => Math.cbrt(x), df: (x) => 1 / (3 * Math.cbrt(x) ** 2), bbox: [-6, 2.5, 6, -2.5], a: 0.5, b: -1 }
	];

	let method = $state(initialMethod);
	let presetIndex = $state(initialPreset);
	let steps = $state(3);
	let A = $state(presets[initialPreset].a);
	let B = $state(presets[initialPreset].b);
	const p = $derived(presets[presetIndex]);

	/** Rows of the iteration table, and drawing instructions. */
	const run = $derived.by(() => {
		const { f, df } = p;
		/** @type {{ n: number, cols: number[] }[]} */
		const rows = [];
		let message = '';
		if (method === 'bisection') {
			let a = Math.min(A, B);
			let b = Math.max(A, B);
			if (f(a) * f(b) > 0) return { rows, message: 'f(A) and f(B) have the same sign: no bracket, bisection cannot start.' };
			for (let n = 1; n <= steps; n++) {
				const m = (a + b) / 2;
				rows.push({ n, cols: [a, b, m, f(m)] });
				if (f(m) === 0) break;
				if (f(a) * f(m) < 0) b = m;
				else a = m;
			}
		} else if (method === 'newton') {
			let x = A;
			rows.push({ n: 0, cols: [x, f(x)] });
			for (let n = 1; n <= steps; n++) {
				const d = df(x);
				if (!Number.isFinite(d) || d === 0) {
					message = "f'(x) = 0 (or undefined): the tangent is horizontal and Newton's method breaks down.";
					break;
				}
				x = x - f(x) / d;
				if (!Number.isFinite(x) || Math.abs(x) > 1e12) {
					message = 'The iterates have run away to infinity.';
					break;
				}
				rows.push({ n, cols: [x, f(x)] });
			}
		} else {
			let x0 = A;
			let x1 = B;
			rows.push({ n: 0, cols: [x0, f(x0)] }, { n: 1, cols: [x1, f(x1)] });
			for (let n = 2; n <= steps + 1; n++) {
				const denom = f(x1) - f(x0);
				if (denom === 0) {
					message = 'f(x₀) = f(x₁): the secant line is horizontal.';
					break;
				}
				const x2 = x1 - (f(x1) * (x1 - x0)) / denom;
				if (!Number.isFinite(x2) || Math.abs(x2) > 1e12) {
					message = 'The iterates have run away to infinity.';
					break;
				}
				x0 = x1;
				x1 = x2;
				rows.push({ n, cols: [x2, f(x2)] });
			}
		}
		return { rows, message };
	});

	const headers = $derived(
		method === 'bisection' ? ['n', 'a', 'b', 'm = (a+b)/2', 'f(m)'] : ['n', 'xₙ', 'f(xₙ)']
	);

	const formula = $derived(
		method === 'bisection'
			? 'm = \\tfrac{a+b}{2},\\ \\text{keep the half where } f \\text{ changes sign}'
			: method === 'newton'
				? "x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}"
				: 'x_{n+1} = x_n - f(x_n)\\,\\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}'
	);

	/** @param {number} i */
	function choose(i) {
		presetIndex = i;
		A = presets[i].a;
		B = presets[i].b;
	}

	/** @param {number} v */
	const fmt = (v) => (Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-4 && v !== 0) ? v.toExponential(4) : v.toFixed(8));

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => p.f(x)], { strokeColor: colors.blue });
		const gA = board.create('glider', [A, 0, board.defaultAxes.x], { name: 'A', size: 5, color: colors.red });
		const gB = board.create('glider', [B, 0, board.defaultAxes.x], { name: 'B', size: 5, color: colors.purple });
		gA.on('drag', () => (A = gA.X()));
		gB.on('drag', () => (B = gB.X()));

		/** @type {any[]} */
		let drawn = [];
		let lastPreset = presetIndex;

		function update() {
			board.suspendUpdate();
			if (lastPreset !== presetIndex) {
				lastPreset = presetIndex;
				board.setBoundingBox(p.bbox, false);
				gA.moveTo([p.a, 0]);
				gB.moveTo([p.b, 0]);
			}
			gB.setAttribute({ visible: method !== 'newton' });
			for (const el of drawn) board.removeObject(el);
			drawn = [];
			const { f } = p;
			const seg = (/** @type {number[]} */ P, /** @type {number[]} */ Q, /** @type {any} */ attr) =>
				drawn.push(board.create('segment', [P, Q], { fixed: true, highlight: false, ...attr }));
			const pt = (/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ name, /** @type {string} */ color) =>
				drawn.push(board.create('point', [x, y], { name, fixed: true, size: 2.5, color, highlight: false, label: { fontSize: 12 } }));
			const rows = run.rows;
			if (method === 'bisection') {
				const [, ymax, , ymin] = board.getBoundingBox();
				const dy = (ymax - ymin) / 30;
				rows.forEach((r, i) => {
					const [a, b, m] = r.cols;
					seg([a, -(i + 1) * dy], [b, -(i + 1) * dy], { strokeColor: colors.green, strokeWidth: 4, strokeOpacity: 0.7 });
					pt(m, f(m), '', colors.orange);
					seg([m, 0], [m, f(m)], { strokeColor: colors.gray, dash: 2, strokeWidth: 1 });
				});
			} else if (method === 'newton') {
				for (let i = 0; i < rows.length; i++) {
					const x = rows[i].cols[0];
					seg([x, 0], [x, f(x)], { strokeColor: colors.gray, dash: 2, strokeWidth: 1 });
					pt(x, f(x), '', colors.orange);
					if (i + 1 < rows.length) {
						const xn = rows[i + 1].cols[0];
						seg([x, f(x)], [xn, 0], { strokeColor: colors.red, strokeWidth: 1.5 });
						pt(xn, 0, `x${i + 1}`, colors.red);
					}
				}
			} else {
				for (let i = 0; i < rows.length; i++) {
					const x = rows[i].cols[0];
					seg([x, 0], [x, f(x)], { strokeColor: colors.gray, dash: 2, strokeWidth: 1 });
					pt(x, f(x), '', colors.orange);
					if (i >= 2) {
						const xa = rows[i - 2].cols[0];
						const xb = rows[i - 1].cols[0];
						seg([xa, f(xa)], [x, 0], { strokeColor: colors.purple, strokeWidth: 1.5 });
						seg([xb, f(xb)], [x, 0], { strokeColor: colors.purple, strokeWidth: 1.5 });
						pt(x, 0, `x${i}`, colors.purple);
					}
				}
			}
			board.unsuspendUpdate();
		}
		update();
		return update;
	}
</script>

<JSXBoard bbox={presets[initialPreset].bbox} height={380} {setup} deps={[method, presetIndex, steps, A, B, run]} caption="Drag A along the x-axis: it is the starting guess x₀ for Newton. Bisection uses the bracket [A, B]; the secant method starts from x₀ = A, x₁ = B. Increase the number of steps to watch the iterates home in, or run away.">
	<div class="row">
		<span class="label">Method</span>
		{#each [['bisection', 'Bisection'], ['newton', 'Newton'], ['secant', 'Secant']] as [id, name]}
			<button class:active={method === id} onclick={() => (method = id)}>{name}</button>
		{/each}
	</div>
	<div class="row">
		<span class="label">f(x) =</span>
		<select value={presetIndex} onchange={(e) => choose(Number(e.currentTarget.value))}>
			{#each presets as pr, i}
				<option value={i}>{pr.label}</option>
			{/each}
		</select>
		<span class="formula"><Tex math={formula} /></span>
	</div>
	<Slider label="steps" bind:value={steps} min={0} max={12} step={1} />
	{#if run.message}<p class="msg">{run.message}</p>{/if}
	<div class="table-wrap">
		<table>
			<thead><tr>{#each headers as h}<th>{h}</th>{/each}</tr></thead>
			<tbody>
				{#each run.rows as r}
					<tr><td>{r.n}</td>{#each r.cols as c}<td>{fmt(c)}</td>{/each}</tr>
				{/each}
			</tbody>
		</table>
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin: 0.25rem 0;
		font-size: 0.9rem;
	}
	.label {
		font-weight: 600;
		min-width: 4rem;
	}
	button,
	select {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.15rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.formula {
		margin-left: auto;
	}
	.msg {
		margin: 0.3rem 0;
		color: #b23b3b;
		font-size: 0.88rem;
	}
	.table-wrap {
		max-height: 15rem;
		overflow: auto;
		margin-top: 0.4rem;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--font-mono);
		font-size: 0.8rem;
	}
	th,
	td {
		padding: 0.15rem 0.4rem;
		text-align: right;
		border-bottom: 1px solid var(--border);
	}
	th {
		font-family: var(--font-ui);
	}
</style>
