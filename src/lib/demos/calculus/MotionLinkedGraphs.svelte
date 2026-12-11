<!--
	@component
	Position, velocity and acceleration of a cart on a track, s(t) = t³ − 9t² + 24t,
	linked by one time slider. The velocity is the slope of the position graph, and the
	acceleration is the slope of the velocity graph.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const s = (/** @type {number} */ t) => t ** 3 - 9 * t ** 2 + 24 * t;
	const v = (/** @type {number} */ t) => 3 * t ** 2 - 18 * t + 24;
	const a = (/** @type {number} */ t) => 6 * t - 18;

	let T = $state(0.5);

	const sv = $derived(s(T));
	const vv = $derived(v(T));
	const av = $derived(a(T));
	const status = $derived.by(() => {
		const dir =
			Math.abs(vv) < 0.05 ? 'momentarily at rest' : vv > 0 ? 'moving forward' : 'moving backward';
		if (Math.abs(vv) < 0.05 || Math.abs(av) < 0.05) return dir;
		return `${dir}, ${vv * av > 0 ? 'speeding up' : 'slowing down'}`;
	});

	/** @param {(t: number) => number} g @param {string} color */
	const makeSetup =
		(g, color, tangentOf = /** @type {((t: number) => number) | null} */ (null)) =>
		(/** @type {any} */ board) => {
			board.create('functiongraph', [g, 0, 6], { strokeColor: color, highlight: false });
			const P = board.create('point', [() => T, () => g(T)], {
				name: '',
				fixed: true,
				size: 4,
				color
			});
			const foot = board.create('point', [() => T, 0], { visible: false });
			board.create('segment', [foot, P], {
				strokeColor: colors.gray,
				dash: 2,
				strokeWidth: 1,
				highlight: false
			});
			if (tangentOf) {
				const slope = tangentOf;
				board.create('line', [P, () => [T + 1, g(T) + slope(T)]], {
					strokeColor: color,
					dash: 2,
					strokeWidth: 1.5,
					strokeOpacity: 0.6,
					highlight: false
				});
			}
		};

	const setupS = makeSetup(s, colors.blue, v);
	const setupV = makeSetup(v, colors.red, a);
	const setupA = makeSetup(a, colors.green);

	// track drawing: 0 to 40 m
	const tx = (/** @type {number} */ x) => 20 + (x / 40) * 300;
</script>

<div class="wrap">
	<svg viewBox="0 0 340 60" role="img" aria-label="A cart on a straight track">
		<line x1={tx(0)} y1="42" x2={tx(40)} y2="42" stroke="#9aa3b2" stroke-width="2" />
		{#each [0, 10, 20, 30, 40] as m (m)}
			<line x1={tx(m)} y1="38" x2={tx(m)} y2="46" stroke="#9aa3b2" />
			<text x={tx(m)} y="58" text-anchor="middle" class="tick">{m} m</text>
		{/each}
		<rect x={tx(sv) - 11} y="26" width="22" height="12" rx="3" fill={colors.blue} />
		<circle cx={tx(sv) - 6} cy="39" r="3" fill={colors.ink} />
		<circle cx={tx(sv) + 6} cy="39" r="3" fill={colors.ink} />
		{#if Math.abs(vv) > 0.05}
			<line
				x1={tx(sv)}
				y1="16"
				x2={tx(sv) + vv * 2}
				y2="16"
				stroke={colors.red}
				stroke-width="3"
				marker-end="url(#arrow-motion)"
			/>
		{/if}
		<defs>
			<marker
				id="arrow-motion"
				viewBox="0 0 10 10"
				refX="5"
				refY="5"
				markerWidth="4"
				markerHeight="4"
				orient="auto-start-reverse"
			>
				<path d="M0,0 L10,5 L0,10 z" fill={colors.red} />
			</marker>
		</defs>
	</svg>
	<JSXBoard
		bbox={[-0.4, 40, 6.3, -5]}
		height={170}
		setup={setupS}
		deps={T}
		caption="position s(t) in m (dashed: tangent, slope = velocity)"
	/>
	<JSXBoard
		bbox={[-0.4, 27, 6.3, -6]}
		height={170}
		setup={setupV}
		deps={T}
		caption="velocity v(t) = s′(t) in m/s (dashed: tangent, slope = acceleration)"
	/>
	<JSXBoard
		bbox={[-0.4, 20, 6.3, -20]}
		height={170}
		setup={setupA}
		deps={T}
		caption="acceleration a(t) = v′(t) = s″(t) in m/s²"
	/>
	<Slider label="t" tex bind:value={T} min={0} max={6} step={0.01} digits={2} unit=" s" />
	<div class="readout">
		<span class="blue"><Tex math={`s = ${sv.toFixed(2)}\\text{ m}`} /></span>
		<span class="red"><Tex math={`v = ${vv.toFixed(2)}\\text{ m/s}`} /></span>
		<span class="green"><Tex math={`a = ${av.toFixed(2)}\\text{ m/s}^2`} /></span>
	</div>
	<p class="status">The cart is <strong>{status}</strong>.</p>
</div>

<style>
	.wrap {
		margin: 1.5rem 0;
		padding: 0.6rem 0.8rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}
	.wrap :global(.plot) {
		margin: 0.3rem 0;
		padding: 0.3rem;
		box-shadow: none;
	}
	svg {
		width: 100%;
		background: #fff;
		border-radius: 8px;
	}
	.tick {
		font: 10px var(--font-ui);
		fill: #6b7280;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.status {
		margin: 0.4rem 0 0;
		font-size: 0.95rem;
	}
	.blue {
		color: #3d7dd8;
	}
	.red {
		color: #e05d5d;
	}
	.green {
		color: #2a9d8f;
	}
</style>
