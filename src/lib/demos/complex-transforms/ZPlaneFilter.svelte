<!--
	@component
	A second-order digital filter H(z) = g (z − q)(z − q̄) / ((z − p)(z − p̄)) at fs = 8 kHz.
	Drag the pole (×) and zero (○) in the z-plane; their mirror images follow. The magnitude
	response, the impulse response and the difference equation update live. The test point
	on the unit circle shows the geometric rule: |H| = g · (distances to zeros) / (distances to poles).
-->
<script>
	import { JSXBoard, Plotly, Slider, Tex, colors } from '#components';

	const fs = 8000;
	let px = $state(0.672);
	let py = $state(0.672);
	let qx = $state(0.707);
	let qy = $state(0.707);
	let ftest = $state(1000);

	const fx = (/** @type {number} */ v, d = 3) => {
		const r = Number(v.toFixed(d));
		return Object.is(r, -0) ? '0' : String(r);
	};
	const sgn = (/** @type {number} */ v, d = 3) => (v < 0 ? `- ${fx(-v, d)}` : `+ ${fx(v, d)}`);

	// coefficients of 1 + b1 z^-1 + b2 z^-2 and 1 + a1 z^-1 + a2 z^-2
	const b1 = $derived(-2 * qx);
	const b2 = $derived(qx * qx + qy * qy);
	const a1 = $derived(-2 * px);
	const a2 = $derived(px * px + py * py);
	const rPole = $derived(Math.hypot(px, py));
	const stable = $derived(rPole < 0.9999);

	/** |B(e^{iW}) / A(e^{iW})| without the gain g */
	const rawMag = (/** @type {number} */ W) => {
		const c1 = Math.cos(W), s1 = Math.sin(W), c2 = Math.cos(2 * W), s2 = Math.sin(2 * W);
		const Br = 1 + b1 * c1 + b2 * c2, Bi = -(b1 * s1 + b2 * s2);
		const Ar = 1 + a1 * c1 + a2 * c2, Ai = -(a1 * s1 + a2 * s2);
		return Math.hypot(Br, Bi) / Math.hypot(Ar, Ai);
	};

	const freq = $derived.by(() => {
		const f = [];
		const m = [];
		for (let k = 0; k <= 400; k++) {
			const W = (Math.PI * k) / 400;
			f.push((fs * W) / (2 * Math.PI));
			m.push(rawMag(W));
		}
		const peak = Math.max(...m.filter(Number.isFinite));
		const g = stable && peak > 0 && Number.isFinite(peak) ? 1 / peak : 1;
		return { f, db: m.map((v) => Math.max(-60, 20 * Math.log10(g * v + 1e-12))), g };
	});
	const g = $derived(freq.g);

	const impulse = $derived.by(() => {
		const n = [];
		const y = [];
		for (let k = 0; k <= 40; k++) {
			const x0 = k === 0 ? 1 : 0, x1 = k === 1 ? 1 : 0, x2 = k === 2 ? 1 : 0;
			const yk = g * (x0 + b1 * x1 + b2 * x2) - a1 * (y[k - 1] ?? 0) - a2 * (y[k - 2] ?? 0);
			n.push(k);
			y.push(yk);
		}
		return { n, y: y.map((v) => Math.max(-20, Math.min(20, v))) };
	});

	const Wtest = $derived((2 * Math.PI * ftest) / fs);
	const testMag = $derived(g * rawMag(Wtest));

	const eqTex = $derived(
		`y[n] = ${fx(g)}\\big(x[n] ${sgn(b1)}\\,x[n-1] ${sgn(b2)}\\,x[n-2]\\big) ${sgn(-a1)}\\,y[n-1] ${sgn(-a2)}\\,y[n-2]`
	);

	/** @type {any} */ let P, Q, theBoard, JX;

	/** @param {any} board @param {any} JXG */
	function setup(board, JXG) {
		theBoard = board;
		JX = JXG;
		board.create('circle', [[0, 0], 1], { strokeColor: colors.gray, strokeWidth: 1.5, fixed: true, highlight: false, hasInnerPoints: false, center: { visible: false } });
		const pole = { face: 'x', size: 7, strokeWidth: 3, color: colors.blue, withLabel: false, showInfobox: false };
		const zero = { face: 'o', size: 6, strokeWidth: 3, fillColor: '#fff', strokeColor: colors.red, withLabel: false, showInfobox: false };
		P = board.create('point', [px, py], pole);
		const Pm = board.create('point', [() => P.X(), () => -P.Y()], { ...pole, fixed: true, strokeOpacity: 0.6 });
		Q = board.create('point', [qx, qy], zero);
		const Qm = board.create('point', [() => Q.X(), () => -Q.Y()], { ...zero, fixed: true, strokeOpacity: 0.6 });
		P.on('drag', () => {
			px = P.X();
			py = P.Y();
		});
		Q.on('drag', () => {
			qx = Q.X();
			qy = Q.Y();
		});
		const T = board.create('point', [() => Math.cos(Wtest), () => Math.sin(Wtest)], {
			name: 'Ω',
			fixed: true,
			color: colors.green,
			size: 4,
			showInfobox: false,
			label: { offset: [8, 8], color: colors.green }
		});
		for (const target of [P, Pm]) board.create('segment', [T, target], { strokeColor: colors.blue, dash: 2, strokeWidth: 1, highlight: false });
		for (const target of [Q, Qm]) board.create('segment', [T, target], { strokeColor: colors.red, dash: 2, strokeWidth: 1, highlight: false });
	}

	/** @param {number} r @param {number} W */
	const polar = (r, W) => [r * Math.cos(W), r * Math.sin(W)];
	/** @param {number[]} p @param {number[]} q */
	function preset(p, q) {
		[px, py] = p;
		[qx, qy] = q;
		if (P && theBoard && JX) {
			P.setPosition(JX.COORDS_BY_USER, p);
			Q.setPosition(JX.COORDS_BY_USER, q);
			theBoard.update();
		}
	}

	const magData = $derived([
		{ x: freq.f, y: freq.db, type: 'scatter', mode: 'lines', line: { color: colors.purple, width: 2.5 }, name: '|H|' },
		{ x: [ftest, ftest], y: [-60, 5], type: 'scatter', mode: 'lines', line: { color: colors.green, dash: 'dot', width: 1.5 }, name: 'test' }
	]);
	const magLayout = {
		xaxis: { title: { text: 'frequency (Hz), fs = 8 kHz' }, range: [0, 4000] },
		yaxis: { title: { text: 'gain (dB)' }, range: [-60, 5] },
		showlegend: false,
		margin: { l: 55, r: 10, t: 10, b: 45 }
	};
	const impData = $derived([{ x: impulse.n, y: impulse.y, type: 'bar', width: 0.25, marker: { color: colors.blue }, name: 'h[n]' }]);
	const impLayout = {
		xaxis: { title: { text: 'n (samples)' } },
		yaxis: { title: { text: 'h[n]' }, range: [-1.2, 1.2] },
		showlegend: false,
		margin: { l: 55, r: 10, t: 10, b: 45 }
	};
</script>

<div class="zf">
	<JSXBoard bbox={[-1.6, 1.4, 1.6, -1.4]} height={300} keepAspectRatio={true} {setup} deps={[ftest]} caption="The z-plane with the unit circle. Drag the pole (×) and the zero (○).">
		<div class="buttons">
			<span>Presets:</span>
			<button onclick={() => preset([0.8, 0.001], [-1, 0.001])}>Low-pass</button>
			<button onclick={() => preset(polar(0.95, Math.PI / 4), polar(1, Math.PI / 4))}>Notch at 1 kHz</button>
			<button onclick={() => preset(polar(0.97, Math.PI / 2), [0, 0])}>Resonator at 2 kHz</button>
			<button onclick={() => preset(polar(1.05, Math.PI / 3), [0, 0])}>Unstable</button>
		</div>
		<Slider label="test frequency" bind:value={ftest} min={0} max={4000} step={10} unit=" Hz" />
		<div class="readout">
			<span><Tex math={`p = ${fx(px, 2)} \\pm ${fx(Math.abs(py), 2)}i,\\; |p| = ${fx(rPole, 3)}`} /></span>
			<span><Tex math={`|H(e^{i\\Omega})| = ${fx(testMag, 3)}\\ (${fx(20 * Math.log10(testMag + 1e-12), 1)}\\text{ dB})`} /></span>
			{#if stable}<span class="ok">stable</span>{:else}<span class="bad">unstable: pole outside the unit circle</span>{/if}
		</div>
		<div class="eq"><Tex math={eqTex} /></div>
	</JSXBoard>
	<div class="charts">
		<Plotly data={magData} layout={magLayout} height={250} caption="Magnitude response from 0 Hz to fs/2 (normalised so the peak is 0 dB)." />
		<Plotly data={impData} layout={impLayout} height={250} caption="Impulse response h[n]." />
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
		gap: 0.4rem;
		margin-bottom: 0.3rem;
		font-size: 0.9rem;
	}
	button {
		border: 1px solid var(--border);
		background: var(--surface);
		border-radius: 6px;
		padding: 0.15rem 0.6rem;
		cursor: pointer;
	}
	button:hover {
		border-color: var(--accent);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 1.2rem;
		margin-top: 0.3rem;
		font-size: 0.95rem;
	}
	.eq {
		margin-top: 0.4rem;
		overflow-x: auto;
		font-size: 0.95rem;
	}
	.ok {
		color: #2a9d8f;
		font-weight: 600;
	}
	.bad {
		color: #e05d5d;
		font-weight: 600;
	}
</style>
