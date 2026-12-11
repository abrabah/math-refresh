<!--
	@component
	A second-order system H(s) = K (s − z) / ((s − p1)(s − p2)) with DC gain normalised to 1.
	Drag the poles (×) and the optional zero (○) in the s-plane and watch the step response
	and the Bode magnitude plot change. Poles in the shaded right half-plane mean instability.
-->
<script>
	import { JSXBoard, Plotly, Tex, colors } from '#components';

	let mode = $state(/** @type {'pair' | 'real'} */ ('pair'));
	let pRe = $state(-0.6);
	let pIm = $state(2);
	let r1 = $state(-0.8);
	let r2 = $state(-3);
	let zeroOn = $state(false);
	let z = $state(-2);

	const fx = (/** @type {number} */ v, d = 2) => {
		const r = Number(v.toFixed(d));
		return Object.is(r, -0) ? '0' : String(r);
	};

	// denominator s^2 + a1 s + a0
	const a1 = $derived(mode === 'pair' ? -2 * pRe : -(r1 + r2));
	const a0 = $derived(mode === 'pair' ? pRe * pRe + pIm * pIm : r1 * r2);
	const K = $derived.by(() => {
		if (zeroOn) return Math.abs(a0) > 1e-6 && Math.abs(z) > 1e-3 ? a0 / -z : 1;
		return Math.abs(a0) > 1e-6 ? a0 : 1;
	});
	const maxRe = $derived(mode === 'pair' ? pRe : Math.max(r1, r2));
	const stable = $derived(maxRe < -1e-6);
	const marginal = $derived(Math.abs(maxRe) <= 1e-6);

	const step = $derived.by(() => {
		const t = [];
		const y = [];
		let x1 = 0;
		let x2 = 0;
		const h = 0.01;
		const f = (/** @type {number} */ u1, /** @type {number} */ u2) => [u2, 1 - a0 * u1 - a1 * u2];
		for (let i = 0; i <= 1000; i++) {
			if (i % 4 === 0) {
				t.push(i * h);
				const out = zeroOn ? K * (x2 - z * x1) : K * x1;
				y.push(Math.max(-50, Math.min(50, out)));
			}
			const k1 = f(x1, x2);
			const k2 = f(x1 + (h / 2) * k1[0], x2 + (h / 2) * k1[1]);
			const k3 = f(x1 + (h / 2) * k2[0], x2 + (h / 2) * k2[1]);
			const k4 = f(x1 + h * k3[0], x2 + h * k3[1]);
			x1 += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
			x2 += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
			if (!Number.isFinite(x1) || Math.abs(x1) > 1e6) break;
		}
		return { t, y };
	});

	const bode = $derived.by(() => {
		const w = [];
		const mag = [];
		for (let i = 0; i <= 300; i++) {
			const om = 10 ** (-2 + (4 * i) / 300);
			// denominator a0 - om^2 + i a1 om
			const dr = a0 - om * om;
			const di = a1 * om;
			let num = Math.abs(K);
			if (zeroOn) num *= Math.hypot(-z, om);
			const m = num / Math.hypot(dr, di);
			w.push(om);
			mag.push(Math.max(-80, 20 * Math.log10(m)));
		}
		return { w, mag };
	});

	const overshoot = $derived(stable ? Math.max(0, (Math.max(...step.y) - 1) * 100) : NaN);

	const poleTex = $derived(
		mode === 'pair'
			? Math.abs(pIm) < 1e-6
				? `p = ${fx(pRe)} \\text{ (double)}`
				: `p = ${fx(pRe)} \\pm ${fx(pIm)}i`
			: `p_1 = ${fx(r1)},\\; p_2 = ${fx(r2)}`
	);
	const zetaTex = $derived.by(() => {
		if (a0 <= 0) return '';
		const wn = Math.sqrt(a0);
		const zeta = a1 / (2 * wn);
		return `\\omega_n = ${fx(wn)},\\; \\zeta = ${fx(zeta)}`;
	});

	/** @type {any} */ let P, Pm, R1, R2, Z;

	/** @param {any} board */
	function setup(board) {
		board.create('polygon', [[0, -10], [10, -10], [10, 10], [0, 10]], {
			fillColor: colors.red,
			fillOpacity: 0.07,
			borders: { visible: false },
			vertices: { visible: false },
			fixed: true,
			highlight: false
		});
		board.create('text', [0.15, 3.6, 'unstable'], { color: colors.red, fontSize: 12, fixed: true });
		board.create('text', [-4.8, 3.6, 'stable'], { color: colors.green, fontSize: 12, fixed: true });
		const pole = { face: 'x', size: 7, strokeWidth: 3, color: colors.blue, withLabel: false, showInfobox: false };
		P = board.create('point', [pRe, pIm], { ...pole });
		Pm = board.create('point', [() => P.X(), () => -P.Y()], { ...pole, fixed: true, strokeOpacity: 0.6 });
		P.on('drag', () => {
			pRe = P.X();
			pIm = Math.abs(P.Y());
		});
		const xAxis = board.defaultAxes.x;
		R1 = board.create('glider', [r1, 0, xAxis], { ...pole });
		R2 = board.create('glider', [r2, 0, xAxis], { ...pole });
		R1.on('drag', () => (r1 = R1.X()));
		R2.on('drag', () => (r2 = R2.X()));
		Z = board.create('glider', [z, 0, xAxis], { face: 'o', size: 6, strokeWidth: 3, fillColor: '#fff', strokeColor: colors.red, withLabel: false, showInfobox: false });
		Z.on('drag', () => (z = Z.X()));
		const update = () => {
			const pair = mode === 'pair';
			P.setAttribute({ visible: pair });
			Pm.setAttribute({ visible: pair });
			R1.setAttribute({ visible: !pair });
			R2.setAttribute({ visible: !pair });
			Z.setAttribute({ visible: zeroOn });
		};
		update();
		return update;
	}

	const stepData = $derived([
		{ x: step.t, y: step.y, type: 'scatter', mode: 'lines', name: 'y(t)', line: { color: colors.blue, width: 2.5 } },
		{ x: [0, 10], y: [1, 1], type: 'scatter', mode: 'lines', name: 'input', line: { color: colors.gray, dash: 'dash', width: 1 } }
	]);
	const stepLayout = {
		xaxis: { title: { text: 't (s)' }, range: [0, 10] },
		yaxis: { title: { text: 'step response' }, range: [-1, 2.5] },
		showlegend: false,
		margin: { l: 55, r: 10, t: 10, b: 45 }
	};
	const bodeData = $derived([
		{ x: bode.w, y: bode.mag, type: 'scatter', mode: 'lines', name: '|H|', line: { color: colors.purple, width: 2.5 } }
	]);
	const bodeLayout = {
		xaxis: { title: { text: 'ω (rad/s)' }, type: 'log' },
		yaxis: { title: { text: '|H(iω)| (dB)' }, range: [-60, 25] },
		showlegend: false,
		margin: { l: 55, r: 10, t: 10, b: 45 }
	};
</script>

<div class="explorer">
	<JSXBoard bbox={[-5, 4, 2, -4]} height={300} keepAspectRatio={false} {setup} deps={[mode, zeroOn]} caption="The s-plane. Drag the poles (×) and the zero (○).">
		<div class="buttons">
			<button class:active={mode === 'pair'} onclick={() => (mode = 'pair')}>Complex pair</button>
			<button class:active={mode === 'real'} onclick={() => (mode = 'real')}>Two real poles</button>
			<label><input type="checkbox" bind:checked={zeroOn} /> add a zero</label>
		</div>
		<div class="readout">
			<span><Tex math={poleTex} /></span>
			{#if zeroOn}<span><Tex math={`z = ${fx(z)}`} /></span>{/if}
			{#if zetaTex}<span><Tex math={zetaTex} /></span>{/if}
			{#if stable}
				<span class="ok">stable · overshoot {overshoot.toFixed(0)}%</span>
			{:else if marginal}
				<span class="warn">marginally stable</span>
			{:else}
				<span class="bad">unstable</span>
			{/if}
		</div>
	</JSXBoard>
	<div class="charts">
		<Plotly data={stepData} layout={stepLayout} height={260} caption="Step response (DC gain normalised to 1)." />
		<Plotly data={bodeData} layout={bodeLayout} height={260} caption="Bode magnitude plot." />
	</div>
</div>

<style>
	.charts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		gap: 0 1rem;
		margin-top: -1rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.9rem;
	}
	button {
		border: 1px solid var(--border);
		background: var(--surface);
		border-radius: 6px;
		padding: 0.15rem 0.6rem;
		cursor: pointer;
	}
	button.active {
		border-color: var(--accent);
		background: var(--accent);
		color: #fff;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 1.2rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.ok {
		color: #2a9d8f;
		font-weight: 600;
	}
	.warn {
		color: #d4a017;
		font-weight: 600;
	}
	.bad {
		color: #e05d5d;
		font-weight: 600;
	}
</style>
