<!--
	@component
	A number line with two movable numbers a and b. Shows addition as a walk
	(start at 0, move a, then move b), the opposite -a as a mirror image, and
	the distance |a - b| between the two points.
-->
<script>
	import { Slider, Tex, colors } from '#components';

	let a = $state(3);
	let b = $state(-5);

	const W = 640;
	const H = 190;
	const lo = -12;
	const hi = 12;
	const px = (/** @type {number} */ v) => 30 + ((v - lo) / (hi - lo)) * (W - 60);
	const ticks = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

	const sum = $derived(a + b);
	const dist = $derived(Math.abs(a - b));
	const fmt = (/** @type {number} */ v) => (Math.round(v * 10) / 10).toString();
	const paren = (/** @type {number} */ v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
	const order = $derived(a < b ? '<' : a > b ? '>' : '=');
	const lineY = 105;
</script>

<figure class="plot">
	<svg viewBox="0 0 {W} {H}" role="img" aria-label="Number line showing a, b, a + b and the distance between a and b">
		<defs>
			<marker id="nle-arrow-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill={colors.blue} />
			</marker>
			<marker id="nle-arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill={colors.red} />
			</marker>
		</defs>

		<!-- the line and its ticks -->
		<line x1="18" y1={lineY} x2={W - 18} y2={lineY} stroke={colors.ink} stroke-width="1.5" />
		{#each ticks as t (t)}
			<line x1={px(t)} y1={lineY - (t === 0 ? 8 : 4)} x2={px(t)} y2={lineY + (t === 0 ? 8 : 4)} stroke={colors.ink} stroke-width={t === 0 ? 2 : 1} />
			{#if t % 2 === 0}<text x={px(t)} y={lineY + 22} text-anchor="middle" class="tick">{t}</text>{/if}
		{/each}

		<!-- addition as a walk: 0 -> a -> a + b -->
		{#if a !== 0}
			<line x1={px(0)} y1="58" x2={px(a)} y2="58" stroke={colors.blue} stroke-width="3" marker-end="url(#nle-arrow-blue)" />
		{/if}
		{#if b !== 0}
			<line x1={px(a)} y1="38" x2={px(Math.max(lo, Math.min(hi, sum)))} y2="38" stroke={colors.red} stroke-width="3" marker-end="url(#nle-arrow-red)" />
		{/if}
		<line x1={px(sum)} y1="30" x2={px(sum)} y2={lineY} stroke={colors.green} stroke-dasharray="3 3" />
		<circle cx={px(sum)} cy={lineY} r="5" fill={colors.green} />
		<text x={px(sum)} y="22" text-anchor="middle" class="lbl" fill={colors.green}>a + b = {fmt(sum)}</text>

		<!-- the opposite of a -->
		<circle cx={px(-a)} cy={lineY} r="5" fill="white" stroke={colors.blue} stroke-width="1.5" stroke-dasharray="2 2" />

		<!-- distance between a and b -->
		<line x1={px(a)} y1={lineY + 40} x2={px(b)} y2={lineY + 40} stroke={colors.purple} stroke-width="2" />
		<line x1={px(a)} y1={lineY + 33} x2={px(a)} y2={lineY + 47} stroke={colors.purple} stroke-width="2" />
		<line x1={px(b)} y1={lineY + 33} x2={px(b)} y2={lineY + 47} stroke={colors.purple} stroke-width="2" />
		<text x={(px(a) + px(b)) / 2} y={lineY + 62} text-anchor="middle" class="lbl" fill={colors.purple}>distance |a − b| = {fmt(dist)}</text>

		<!-- the two points -->
		<circle cx={px(b)} cy={lineY} r="7" fill={colors.red} />
		<text x={px(b)} y={lineY - 12} text-anchor="middle" class="lbl" fill={colors.red}>b</text>
		<circle cx={px(a)} cy={lineY} r="7" fill={colors.blue} />
		<text x={px(a)} y={lineY - 12} text-anchor="middle" class="lbl" fill={colors.blue}>a</text>
	</svg>
	<div class="controls">
		<Slider label="a" tex bind:value={a} min={-6} max={6} step={0.5} />
		<Slider label="b" tex bind:value={b} min={-6} max={6} step={0.5} />
		<div class="readout">
			<Tex math={`${fmt(a)} + ${paren(b)} = ${fmt(sum)}`} />
			<Tex math={`${fmt(a)} - ${paren(b)} = ${fmt(a - b)}`} />
			<Tex math={`-a = ${fmt(-a === 0 ? 0 : -a)}`} />
			<Tex math={`|a| = ${fmt(Math.abs(a))}`} />
			<Tex math={`a ${order} b`} />
		</div>
	</div>
	<figcaption>Blue arrow: walk a steps from 0. Red arrow: then walk b steps (left if b is negative). The dashed circle is −a, the mirror image of a in 0.</figcaption>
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
		height: auto;
		background: #fff;
		border-radius: 8px;
		font-family: var(--font-ui);
	}
	.tick {
		font-size: 12px;
		fill: #6b7280;
	}
	.lbl {
		font-size: 14px;
		font-weight: 600;
	}
	.controls {
		padding: 0.5rem 0.4rem 0.2rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 1.2rem;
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
