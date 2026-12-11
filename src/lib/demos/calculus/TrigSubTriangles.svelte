<!--
	@component
	Static diagram: the reference right triangle for each trigonometric substitution, with the angle θ
	at the left and the right angle at the bottom right.
	  sin: x = a sin θ  → opposite x, hypotenuse a, adjacent √(a² − x²)
	  tan: x = a tan θ  → opposite x, adjacent a, hypotenuse √(a² + x²)
	  sec: x = a sec θ  → hypotenuse x, adjacent a, opposite √(x² − a²)

	<TrigSubTriangles />                       all three, with a letter a
	<TrigSubTriangles kinds={['sec']} a="2" />  one triangle, with a = 2
-->
<script>
	import { Figure } from '#components';

	let { kinds = ['sin', 'tan', 'sec'], a = 'a' } = $props();

	const numeric = $derived(!Number.isNaN(Number(a)));
	const a2 = $derived(numeric ? String(Number(a) ** 2) : null); // a² as a number, if a is one

	// One panel: θ at P, right angle at Q, top at T.
	const P = [20, 165];
	const Q = [175, 165];
	const T = [175, 65];
	const W = 215; // panel width
	const ang = Math.atan2(Q[1] - T[1], Q[0] - P[0]); // the drawn θ
	const deg = (ang * 180) / Math.PI;
	// the hypotenuse label: midpoint pushed outward (up and left)
	const H = [(P[0] + T[0]) / 2 - 14 * Math.sin(ang), (P[1] + T[1]) / 2 - 14 * Math.cos(ang)];

	/** @type {Record<string, {fn: string, hyp: string, opp: string, adj: string}>} */
	const roles = {
		sin: { fn: 'sin', hyp: 'a', opp: 'x', adj: 'root-' },
		tan: { fn: 'tan', hyp: 'root+', opp: 'x', adj: 'a' },
		sec: { fn: 'sec', hyp: 'x', opp: 'root-x', adj: 'a' }
	};
	const colour = (/** @type {string} */ r) => (r === 'x' ? 'red' : r === 'a' ? 'blue' : 'green');
	const arc = `M ${P[0] + 38} ${P[1]} A 38 38 0 0 0 ${P[0] + 38 * Math.cos(ang)} ${P[1] - 38 * Math.sin(ang)}`;

	const names = {
		sin: 'opposite x, hypotenuse a, adjacent root of a squared minus x squared',
		tan: 'opposite x, adjacent a, hypotenuse root of a squared plus x squared',
		sec: 'hypotenuse x, adjacent a, opposite root of x squared minus a squared'
	};
	const alt = $derived(
		'Right triangles with the angle theta at the left: ' +
			kinds.map((/** @type {'sin' | 'tan' | 'sec'} */ k) => `for x = ${a} ${k} theta, ${names[k]}`).join('; ') +
			(numeric ? `, with a = ${a}.` : '.')
	);
</script>

{#snippet sq(/** @type {string} */ v)}{#if v === 'x'}<tspan class="var">x</tspan>²{:else if numeric}{a2}{:else}<tspan class="var">a</tspan>²{/if}{/snippet}

{#snippet side(/** @type {string} */ r)}{#if r === 'x'}<tspan class="var">x</tspan>{:else if r === 'a'}{#if numeric}{a}{:else}<tspan class="var">a</tspan>{/if}{:else if r === 'root-x'}√({@render sq('x')}{' − '}{@render sq('a')}){:else}√({@render sq('a')}{r === 'root+' ? ' + ' : ' − '}{@render sq('x')}){/if}{/snippet}

<Figure
	{alt}
	caption={kinds.length > 1
		? 'Put x and a where the substitution says, and Pythagoras gives the third side.'
		: 'Read tan θ and θ off the triangle.'}
	width={kinds.length * W + 20}
>
	<svg viewBox="0 0 {kinds.length * W} 200">
		{#each kinds as k, i}
			{@const role = roles[k]}
			<g transform="translate({i * W} 0)">
				<text x={(P[0] + Q[0]) / 2} y="36" text-anchor="middle"><tspan class="var">x</tspan> = {#if numeric}{a}{:else}<tspan class="var">a</tspan>{/if} {role.fn} θ</text>
				<polygon points="{P.join(',')} {Q.join(',')} {T.join(',')}" class="fill-blue" stroke="none" />
				<line x1={P[0]} y1={P[1]} x2={T[0]} y2={T[1]} class={colour(role.hyp)} stroke-width="2.5" />
				<line x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} class={colour(role.adj)} stroke-width="2.5" />
				<line x1={Q[0]} y1={Q[1]} x2={T[0]} y2={T[1]} class={colour(role.opp)} stroke-width="2.5" />
				<polyline points="{Q[0] - 11},{Q[1]} {Q[0] - 11},{Q[1] - 11} {Q[0]},{Q[1] - 11}" fill="none" class="ink" stroke-width="1.2" />
				<path d={arc} fill="none" class="ink" stroke-width="1.2" />
				<text x={P[0] + 46} y={P[1] - 7} class="var">θ</text>

				<text x={H[0]} y={H[1]} text-anchor="middle" class={colour(role.hyp)} transform={role.hyp.startsWith('root') ? `rotate(${-deg} ${H[0]} ${H[1]})` : undefined}>{@render side(role.hyp)}</text>
				<text x={(P[0] + Q[0]) / 2} y={Q[1] + 24} text-anchor="middle" class={colour(role.adj)}>{@render side(role.adj)}</text>
				<text x={Q[0] + (role.opp.startsWith('root') ? 22 : 12)} y={(Q[1] + T[1]) / 2 + (role.opp.startsWith('root') ? 0 : 6)} text-anchor={role.opp.startsWith('root') ? 'middle' : 'start'} class={colour(role.opp)} transform={role.opp.startsWith('root') ? `rotate(-90 ${Q[0] + 22} ${(Q[1] + T[1]) / 2})` : undefined}>{@render side(role.opp)}</text>
			</g>
		{/each}
	</svg>
</Figure>
