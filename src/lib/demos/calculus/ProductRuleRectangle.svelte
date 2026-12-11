<!--
	@component
	The product rule as a growing rectangle. Width u(x) = 1 + x, height v(x) = 1 + x²/2.
	When x grows by Δx, the area u·v grows by two thin strips (v·Δu and u·Δv) plus a
	tiny corner (Δu·Δv) that becomes negligible as Δx → 0.
-->
<script>
	import { Slider, Tex, colors } from '#components';

	const u = (/** @type {number} */ x) => 1 + x;
	const v = (/** @type {number} */ x) => 1 + (x * x) / 2;

	let x = $state(1);
	let dx = $state(0.4);

	const S = 80; // pixels per unit
	const H = 330; // svg height (y is flipped: origin at the bottom left)
	const U = $derived(u(x));
	const V = $derived(v(x));
	const dU = $derived(u(x + dx) - U);
	const dV = $derived(v(x + dx) - V);
	const dA = $derived(u(x + dx) * v(x + dx) - U * V);
	const exact = $derived(1 * V + U * x); // u'v + uv'

	const px = (/** @type {number} */ t) => 10 + t * S;
	const py = (/** @type {number} */ t) => H - 10 - t * S;
</script>

<figure class="plot">
	<div class="wrap">
		<svg
			viewBox="0 0 330 {H}"
			role="img"
			aria-label="A rectangle with sides u and v, growing by strips"
		>
			<rect
				x={px(0)}
				y={py(V)}
				width={U * S}
				height={V * S}
				fill={colors.blue}
				fill-opacity="0.25"
				stroke={colors.blue}
			/>
			<rect
				x={px(U)}
				y={py(V)}
				width={dU * S}
				height={V * S}
				fill={colors.green}
				fill-opacity="0.45"
				stroke={colors.green}
			/>
			<rect
				x={px(0)}
				y={py(V + dV)}
				width={U * S}
				height={dV * S}
				fill={colors.orange}
				fill-opacity="0.5"
				stroke={colors.orange}
			/>
			<rect
				x={px(U)}
				y={py(V + dV)}
				width={dU * S}
				height={dV * S}
				fill={colors.red}
				fill-opacity="0.6"
				stroke={colors.red}
			/>
			<text x={px(U / 2)} y={py(V / 2)} text-anchor="middle" class="lbl">u · v</text>
			<text x={px(U / 2)} y={py(V) + 14} text-anchor="middle" class="small">
				width u = {U.toFixed(2)}
			</text>
			<text x={px(0) + 6} y={py(V / 2) + 18} class="small">height v = {V.toFixed(2)}</text>
		</svg>
		<ul class="legend">
			<li>
				<i style:background={colors.blue}></i>old area <Tex math={`uv = ${(U * V).toFixed(3)}`} />
			</li>
			<li>
				<i style:background={colors.green}></i>right strip <Tex
					math={`v\\,\\Delta u = ${(V * dU).toFixed(3)}`}
				/>
			</li>
			<li>
				<i style:background={colors.orange}></i>top strip <Tex
					math={`u\\,\\Delta v = ${(U * dV).toFixed(3)}`}
				/>
			</li>
			<li>
				<i style:background={colors.red}></i>corner <Tex
					math={`\\Delta u\\,\\Delta v = ${(dU * dV).toFixed(4)}`}
				/>
			</li>
		</ul>
	</div>
	<div class="controls">
		<Slider label="x" tex bind:value={x} min={0.5} max={1.8} step={0.01} digits={2} />
		<Slider label="\Delta x" tex bind:value={dx} min={0.001} max={0.6} step={0.001} digits={3} />
		<div class="readout">
			<Tex math={`\\frac{\\Delta(uv)}{\\Delta x} = ${dx > 0 ? (dA / dx).toFixed(4) : '—'}`} />
			<Tex
				math={`u'v + uv' = (1)(${V.toFixed(2)}) + (${U.toFixed(2)})(${x.toFixed(2)}) = ${exact.toFixed(4)}`}
			/>
		</div>
	</div>
	<figcaption>
		Shrink Δx: the corner vanishes much faster than the strips, and Δ(uv)/Δx settles on u′v + uv′.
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
	.wrap {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		background: #fff;
		border-radius: 8px;
		padding: 0.5rem;
	}
	svg {
		width: 100%;
		max-width: 330px;
		height: auto;
	}
	.lbl {
		font: 600 16px var(--font-ui);
		fill: #2b3445;
	}
	.small {
		font: 12px var(--font-ui);
		fill: #6b7280;
	}
	.legend {
		list-style: none;
		padding: 0;
		margin: 0;
		font: 0.9rem var(--font-ui);
		display: grid;
		gap: 0.45rem;
	}
	.legend i {
		display: inline-block;
		width: 0.9rem;
		height: 0.9rem;
		margin-right: 0.45rem;
		vertical-align: middle;
		border-radius: 3px;
		opacity: 0.7;
	}
	.controls {
		padding: 0.5rem 0.4rem 0.2rem;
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
