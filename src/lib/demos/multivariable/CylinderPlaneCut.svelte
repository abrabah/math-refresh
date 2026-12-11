<!--
	@component
	Static diagram: the cylinder x² + y² = R² cut by the plane z = c − a x − b y. The cut is a
	tilted ellipse C (red, with arrows counter-clockwise seen from above) bounding a flat elliptical
	piece of the plane (shaded). Optionally the plane's upward normal.
	Used by the Lagrange multipliers and surface integrals lessons, and the mixed problems.

	<CylinderPlaneCut R={1} a={0} b={1} c={2} plane="y + z = 2" cylinder="x² + y² = 1" normal />
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';
	import { view3d, steps, pts2, splitVisible, arrowAt } from './figureGeometry.js';

	let { R = 1, a = 0, b = 1, c = 2, plane = 'y + z = 2', cylinder = 'x² + y² = 1', normal = false, arrows = true, caption = undefined } = $props();
	const uid = $props.id();

	const tilt = $derived(R * Math.hypot(a, b));
	const H = $derived(c + tilt + 0.5 * R); // cylinder height drawn
	const V = $derived(view3d({ az: 28, el: 20, scale: 230 / H, origin: [0, 0] }));
	const pl = (/** @type {number} */ x, /** @type {number} */ y) => c - a * x - b * y;
	const circle = (/** @type {number} */ zz) => steps(0, 2 * Math.PI, 160).map((t) => [R * Math.cos(t), R * Math.sin(t), zz]);
	const facing = $derived((/** @type {number[]} */ q) => q[0] * V.dir[0] + q[1] * V.dir[1]);
	const bottom = $derived(splitVisible(circle(0), facing));
	const ell3 = $derived(steps(0, 2 * Math.PI, 160).map((t) => [R * Math.cos(t), R * Math.sin(t), pl(R * Math.cos(t), R * Math.sin(t))]));
	const ell = $derived(ell3.map((q) => V.p(q)));
	// silhouette lines of the cylinder
	const tS = $derived(Math.atan2(V.dir[1], V.dir[0]) + Math.PI / 2);
	const sil = $derived([tS, tS + Math.PI].map((t) => [V.p([R * Math.cos(t), R * Math.sin(t), 0]), V.p([R * Math.cos(t), R * Math.sin(t), H])]));
	const k = $derived(1.55 * R);
	const patch = $derived(V.pts([[-k, -k, pl(-k, -k)], [k, -k, pl(k, -k)], [k, k, pl(k, k)], [-k, k, pl(-k, k)]]));
	const O = $derived(V.p([0, 0, 0]));
	const axes = $derived([
		{ name: 'x', e: V.p([1.9 * R, 0, 0]) },
		{ name: 'y', e: V.p([0, 1.9 * R, 0]) },
		{ name: 'z', e: V.p([0, 0, H + 0.45 * R]) }
	]);
	const nrm = $derived.by(() => {
		const n = [a, b, 1];
		const l = Math.hypot(...n);
		return [V.p([0, 0, c]), V.p(n.map((q, i) => (i === 2 ? c : 0) + (0.85 * R * q) / l))];
	});
	const all = $derived([...ell, ...sil.flat(), ...axes.map((q) => q.e), O, ...V.pts([[-k, -k, pl(-k, -k)], [k, -k, pl(k, -k)], [k, k, pl(k, k)], [-k, k, pl(-k, k)]]).split(' ').map((s) => s.split(',').map(Number))]);
	const box = $derived({
		x0: Math.min(...all.map((q) => q[0])) - 40,
		x1: Math.max(...all.map((q) => q[0])) + 150,
		y0: Math.min(...all.map((q) => q[1])) - 25,
		y1: Math.max(...all.map((q) => q[1])) + 25
	});
	const right = $derived(Math.max(...sil.map((s) => s[0][0])));
	const left = $derived(Math.min(...sil.map((s) => s[0][0])));
	const labelC = $derived.by(() => {
		const q = ell[Math.round(ell.length * 0.6)];
		const m = V.p([0, 0, c]);
		return [m[0] + 1.25 * (q[0] - m[0]), m[1] + 1.25 * (q[1] - m[1])];
	});
</script>

<Figure
	alt="A vertical cylinder {cylinder} cut by the slanted plane {plane}. Where they meet is a tilted ellipse C, drawn in red{arrows ? ' with arrows going counter-clockwise when seen from above' : ''}; the flat piece of the plane inside the ellipse is shaded.{normal ? ' A purple arrow n, the upward normal of the plane, stands on the shaded piece.' : ''}"
	caption={caption ?? 'The plane slices the cylinder in a tilted ellipse C. The flat piece of plane inside it is the easiest surface with C as its edge.'}
	width={Math.min(520, (box.x1 - box.x0) * 1.3)}
>
	<svg viewBox="{box.x0} {box.y0} {box.x1 - box.x0} {box.y1 - box.y0}">
		<FigArrows {uid} />
		<!-- the plane, faintly -->
		<polygon points={patch} class="fill-gold" stroke="#d4a017" stroke-width="1" stroke-opacity="0.6" />

		<!-- axes -->
		{#each axes as { name, e } (name)}
			<line x1={O[0]} y1={O[1]} x2={e[0]} y2={e[1]} class="muted" stroke-width="1.2" marker-end="url(#{uid}-muted)" />
			<text x={e[0] + (name === 'x' ? -16 : name === 'z' ? 12 : 8)} y={e[1] + (name === 'z' ? 4 : 16)} class="var muted">{name}</text>
		{/each}

		<!-- the cylinder -->
		{#each bottom.back as run, i (i)}
			<polyline points={V.pts(run)} fill="none" class="ink dash" stroke-width="1.2" />
		{/each}
		{#each bottom.front as run, i (i)}
			<polyline points={V.pts(run)} fill="none" class="ink" stroke-width="1.5" />
		{/each}
		{#each sil as [p, q], i (i)}
			<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="ink" stroke-width="1.5" />
		{/each}
		<polyline points={V.pts(circle(H))} fill="none" class="ink" stroke-width="1.5" />

		<!-- the cut -->
		<polygon points={pts2(ell)} class="fill-blue red" stroke-width="2.5" />
		{#if arrows}
			{#each [0.08, 0.42, 0.75] as f (f)}
				<line {...arrowAt(ell, f)} class="red" stroke-width="2.5" marker-end="url(#{uid}-red)" />
			{/each}
		{/if}
		<text x={labelC[0]} y={labelC[1] + 6} text-anchor="middle" class="var red">C</text>
		{#if normal}
			<line x1={nrm[0][0]} y1={nrm[0][1]} x2={nrm[1][0]} y2={nrm[1][1]} class="purple" stroke-width="2.2" marker-end="url(#{uid}-purple)" />
			<text x={nrm[1][0] + 8} y={nrm[1][1]} font-weight="bold" class="purple">n</text>
		{/if}

		<!-- labels -->
		<text x={left - 12} y={V.p([0, 0, H * 0.3])[1]} text-anchor="end"><MathText text={cylinder} /></text>
		<text x={right + 14} y={V.p([R, -k, pl(R, -k)])[1] - 6} class="gold"><MathText text={plane} /></text>
	</svg>
</Figure>
