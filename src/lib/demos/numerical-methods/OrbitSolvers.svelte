<!--
	@component
	A planet orbiting a star (GM = 1), integrated with Euler, Heun (improved Euler) and RK4
	at the same step size h. Left: the orbits. Right: total energy over time, which should
	stay constant. Euler spirals outward and gains energy; RK4 stays on track.
-->
<script>
	import { Plotly, Slider, colors } from '#components';

	let h = $state(0.1);
	let orbits = $state(3);
	let elliptic = $state(false);

	/** @param {number[]} s */
	function F(s) {
		const r3 = Math.pow(s[0] * s[0] + s[1] * s[1], 1.5);
		return [s[2], s[3], -s[0] / r3, -s[1] / r3];
	}
	/** @param {number[]} a @param {number[]} b @param {number} c */
	const add = (a, b, c) => a.map((v, i) => v + c * b[i]);

	/** @type {Record<string, (s: number[], h: number) => number[]>} */
	const methods = {
		Euler: (s, h) => add(s, F(s), h),
		Heun: (s, h) => {
			const k1 = F(s);
			const k2 = F(add(s, k1, h));
			return s.map((v, i) => v + (h / 2) * (k1[i] + k2[i]));
		},
		RK4: (s, h) => {
			const k1 = F(s);
			const k2 = F(add(s, k1, h / 2));
			const k3 = F(add(s, k2, h / 2));
			const k4 = F(add(s, k3, h));
			return s.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
		}
	};
	const energy = (/** @type {number[]} */ s) => 0.5 * (s[2] ** 2 + s[3] ** 2) - 1 / Math.hypot(s[0], s[1]);

	const v0 = $derived(elliptic ? 1.2 : 1);
	// orbital period from Kepler's third law: a = 1/(2/r - v^2), T = 2π a^{3/2}
	const period = $derived(2 * Math.PI * Math.pow(1 / (2 - v0 * v0), 1.5));

	/** @param {string} name */
	function simulate(name) {
		const n = Math.min(20000, Math.round((orbits * period) / h));
		let s = [1, 0, 0, v0];
		const xs = [1],
			ys = [0],
			ts = [0],
			es = [energy(s)];
		const every = Math.max(1, Math.floor(n / 1500));
		for (let k = 1; k <= n; k++) {
			s = methods[name](s, h);
			if (!s.every(Number.isFinite) || Math.hypot(s[0], s[1]) > 50) break;
			if (k % every === 0 || k === n) {
				xs.push(s[0]);
				ys.push(s[1]);
				ts.push(k * h);
				es.push(energy(s));
			}
		}
		return { xs, ys, ts, es };
	}

	const runs = $derived({ Euler: simulate('Euler'), Heun: simulate('Heun'), RK4: simulate('RK4') });
	const col = { Euler: colors.red, Heun: colors.orange, RK4: colors.blue };
	const names = /** @type {const} */ (['Euler', 'Heun', 'RK4']);

	const exact = $derived.by(() => {
		// exact Kepler ellipse with the star at a focus; perihelion at (1, 0)
		const a = 1 / (2 - v0 * v0);
		const e = 1 - 1 / a;
		const b = a * Math.sqrt(1 - e * e);
		const th = Array.from({ length: 201 }, (_, i) => (2 * Math.PI * i) / 200);
		return { x: th.map((t) => a * Math.cos(t) - a * e + 0), y: th.map((t) => b * Math.sin(t)) };
	});

	const orbitData = $derived([
		{ x: exact.x, y: exact.y, name: 'exact', mode: 'lines', line: { color: colors.gray, dash: 'dot', width: 2 } },
		...names.map((m) => ({ x: runs[m].xs, y: runs[m].ys, name: m, mode: 'lines', line: { color: col[m], width: 1.8 } })),
		{ x: [0], y: [0], name: 'star', mode: 'markers', marker: { color: colors.gold, size: 12 }, showlegend: false }
	]);
	const orbitLayout = $derived({
		xaxis: { range: elliptic ? [-4.2, 2.2] : [-2.6, 2.6], zeroline: false, title: { text: 'x' } },
		yaxis: { range: elliptic ? [-2.6, 2.6] : [-2, 2], zeroline: false, scaleanchor: 'x', title: { text: 'y' } },
		legend: { orientation: 'h', y: -0.2 },
		margin: { l: 45, r: 10, t: 10, b: 40 }
	});
	const energyData = $derived(
		names.map((m) => ({ x: runs[m].ts, y: runs[m].es, name: m, mode: 'lines', line: { color: col[m], width: 2 } }))
	);
	const energyLayout = $derived({
		xaxis: { title: { text: 'time' } },
		yaxis: { title: { text: 'total energy' } },
		showlegend: false,
		margin: { l: 55, r: 10, t: 10, b: 40 }
	});

	const drift = $derived(
		names.map((m) => {
			const e = runs[m].es;
			return `${m}: ${(e[e.length - 1] - e[0]).toExponential(1)}`;
		})
	);
</script>

<div class="wrap">
	<div class="controls">
		<Slider label="step h" bind:value={h} min={0.005} max={0.3} step={0.005} />
		<Slider label="orbits" bind:value={orbits} min={1} max={10} step={1} />
		<label><input type="checkbox" bind:checked={elliptic} /> elliptical orbit (start faster)</label>
		<div class="drift">Energy drift after {orbits} orbit{orbits > 1 ? 's' : ''}: {drift.join(' · ')}</div>
	</div>
	<div class="grid">
		<Plotly data={orbitData} layout={orbitLayout} height={330} caption="Orbits computed with the same step size." />
		<Plotly data={energyData} layout={energyLayout} height={330} caption="Total energy (kinetic + potential) should be constant." />
	</div>
</div>

<style>
	.wrap {
		margin: 1.5rem 0;
	}
	.controls {
		padding: 0.6rem 0.8rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.drift {
		margin-top: 0.3rem;
		font-family: var(--font-mono);
		font-size: 0.82rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 0 1rem;
	}
	.grid :global(.plot) {
		margin: 0.8rem 0 0;
	}
</style>
