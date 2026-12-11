<!--
	@component
	The chain rule as a gear train. Gear x drives gear u, which drives gear y.
	If u turns du/dx times as fast as x, and y turns dy/du times as fast as u,
	then y turns (dy/du)(du/dx) times as fast as x.
-->
<script>
	import { Slider, Tex, colors } from '#components';

	let k1 = $state(2); // du/dx
	let k2 = $state(3); // dy/du
	let playing = $state(true);
	let angle = $state(0); // turns of gear x

	const base = 46;
	const rX = base;
	const rU = $derived(base / k1);
	const rY = $derived(rU / k2);
	const cX = 70;
	const cU = $derived(cX + rX + rU + 4);
	const cY = $derived(cU + rU + rY + 4);
	const cy = 85;

	/** Outline of a gear with radius r and teeth proportional to r. */
	function gearPath(/** @type {number} */ r) {
		const teeth = Math.max(6, Math.round(r / 3.2));
		const pts = [];
		for (let i = 0; i < teeth * 4; i++) {
			const a = (i / (teeth * 4)) * 2 * Math.PI;
			const rr = i % 4 < 2 ? r + 3 : r - 3;
			pts.push(`${(rr * Math.cos(a)).toFixed(2)},${(rr * Math.sin(a)).toFixed(2)}`);
		}
		return `M${pts.join('L')}Z`;
	}

	$effect(() => {
		if (!playing) return;
		let frame = 0;
		let last = performance.now();
		const tick = (/** @type {number} */ now) => {
			angle += (now - last) / 1000 / 8; // x turns once every 8 s
			last = now;
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	const gears = $derived([
		{ name: 'x', c: cX, r: rX, turns: angle, color: colors.blue, dir: 1 },
		{ name: 'u', c: cU, r: rU, turns: angle * k1, color: colors.green, dir: -1 },
		{ name: 'y', c: cY, r: rY, turns: angle * k1 * k2, color: colors.red, dir: 1 }
	]);
</script>

<figure class="plot">
	<svg viewBox="0 0 340 170" role="img" aria-label="Three meshing gears labelled x, u and y">
		{#each gears as g (g.name)}
			<g transform="translate({g.c} {cy}) rotate({(g.dir * g.turns * 360) % 360})">
				<path
					d={gearPath(g.r)}
					fill={g.color}
					fill-opacity="0.25"
					stroke={g.color}
					stroke-width="1.5"
				/>
				<line
					x1="0"
					y1="0"
					x2={g.r - 4}
					y2="0"
					stroke={g.color}
					stroke-width="3"
					stroke-linecap="round"
				/>
				<circle r="3" fill={g.color} />
			</g>
			<text x={g.c} y={cy + g.r + 22} text-anchor="middle" class="lbl" fill={g.color}>
				{g.name}
			</text>
		{/each}
	</svg>
	<div class="controls">
		<Slider label="du/dx" bind:value={k1} min={1} max={3} step={0.1} digits={1} />
		<Slider label="dy/du" bind:value={k2} min={1} max={3} step={0.1} digits={1} />
		<button onclick={() => (playing = !playing)}>{playing ? 'Pause' : 'Play'}</button>
		<div class="readout">
			<Tex
				math={`\\text{turns: } x = ${angle.toFixed(2)},\\ u = ${(angle * k1).toFixed(2)},\\ y = ${(angle * k1 * k2).toFixed(2)}`}
			/>
			<Tex
				math={`\\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx} = ${k2.toFixed(1)} \\times ${k1.toFixed(1)} = ${(k1 * k2).toFixed(2)}`}
			/>
		</div>
	</div>
	<figcaption>
		Each gear turns faster than the one driving it. Rates along a chain multiply.
	</figcaption>
</figure>

<style>
	.plot {
		margin: 1.5rem 0;
		padding: 0.6rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
	}
	svg {
		width: 100%;
		max-height: 260px;
		background: #fff;
		border-radius: 8px;
	}
	.lbl {
		font: 600 15px var(--font-ui);
	}
	.controls {
		padding: 0.5rem 0.4rem 0.2rem;
	}
	button {
		margin-top: 0.3rem;
		padding: 0.25rem 0.8rem;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		cursor: pointer;
		font: inherit;
		font-size: 0.9rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
