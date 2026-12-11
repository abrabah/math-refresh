<!--
	@component
	Static diagram: the tree diagram for the chain rule. z on top, branches to x and y, and from
	each of those down to the parameters. Each branch carries its derivative; multiply along each
	path and add the paths. Used by the tangent planes and chain rule lesson.

	<ChainRuleTree />                 z = f(x, y), x = x(t), y = y(t)
	<ChainRuleTree params={['s', 't']} />   x = x(s, t), y = y(s, t); the paths to s in red
-->
<script>
	import { Figure } from '#components';

	let { params = ['t'] } = $props();
	const two = $derived(params.length > 1);
	const d = $derived(two ? '∂' : 'd');

	const Z = [300, 45];
	const mid = [
		{ name: 'x', at: [190, 140] },
		{ name: 'y', at: [410, 140] }
	];
	/** leaves under each middle node */
	const leaves = $derived(
		mid.map((m, i) =>
			params.map((p, j) => ({
				name: p,
				at: two ? [m.at[0] + (j ? 55 : -55), 245] : [300, 245],
				hot: two && j === 0,
				label: `${d}${m.name}/${d}${p}`,
				side: two ? (j ? 1 : -1) : i ? 1 : -1
			}))
		)
	);
</script>

<Figure
	alt={two
		? 'A tree: z at the top branches to x and y, labelled ∂z/∂x and ∂z/∂y. x branches to s and t, labelled ∂x/∂s and ∂x/∂t; y branches to s and t, labelled ∂y/∂s and ∂y/∂t. The two paths that end at s are drawn in red.'
		: 'A tree: z at the top branches to x and y, labelled ∂z/∂x and ∂z/∂y. Both x and y branch down to t, labelled dx/dt and dy/dt.'}
	caption={two
		? '∂z/∂s: multiply along each red path from z down to s, then add the two products.'
		: 'dz/dt: multiply along each path from z down to t, then add.'}
	width={two ? 520 : 420}
>
	<svg viewBox="{two ? 60 : 110} 15 {two ? 480 : 380} 260">
		<!-- branches -->
		{#each mid as m, i (m.name)}
			<line x1={Z[0]} y1={Z[1] + 14} x2={m.at[0]} y2={m.at[1] - 16} class={two ? 'red' : 'ink'} stroke-width="1.8" />
			<text x={(Z[0] + m.at[0]) / 2 + (i ? 14 : -14)} y={(Z[1] + m.at[1]) / 2} text-anchor={i ? 'start' : 'end'} class={two ? 'red' : ''}>∂<tspan class="var">z</tspan>/∂<tspan class="var">{m.name}</tspan></text>
			{#each leaves[i] as l (l.name)}
				<line x1={m.at[0]} y1={m.at[1] + 16} x2={l.at[0]} y2={l.at[1] - 16} class={l.hot ? 'red' : 'ink'} stroke-width="1.8" />
				<text x={(m.at[0] + l.at[0]) / 2 + l.side * 12} y={(m.at[1] + l.at[1]) / 2 + 4} text-anchor={l.side > 0 ? 'start' : 'end'} class={l.hot ? 'red' : ''}>{d}<tspan class="var">{m.name}</tspan>/{d}<tspan class="var">{l.name}</tspan></text>
			{/each}
		{/each}

		<!-- nodes -->
		{#each [{ name: 'z', at: Z, hot: false }, ...mid.map((m) => ({ ...m, hot: false })), ...leaves.flat()] as node, k (k)}
			<circle cx={node.at[0]} cy={node.at[1]} r="15" style="fill: var(--surface)" class={node.hot ? 'red' : 'ink'} stroke-width="1.5" />
			<text x={node.at[0]} y={node.at[1] + 6} text-anchor="middle" class="var {node.hot ? 'red' : ''}">{node.name}</text>
		{/each}
	</svg>
</Figure>
