<!--
	@component
	An interactive Venn diagram. Click regions to shade them and see the simplest set
	expression for the shaded area, or type an expression and see it shaded.
-->
<script>
	import { Tex } from '#components';
	import { compileBoolean } from '#lib/utils/boolean.js';
	import DemoFrame from './DemoFrame.svelte';
	import { minimize, termLiterals } from './minimize.js';

	let { sets = 3, expr = '', caption = 'Click any region to shade or unshade it. Each region is labelled with its membership pattern: 101 means "in A, not in B, in C".' } = $props();

	const uid = $props.id();
	let n = $state(sets);
	/** @type {boolean[]} */
	let shaded = $state(Array(8).fill(false));
	let typed = $state(expr);
	let typedError = $state('');

	const names = $derived(n === 3 ? ['A', 'B', 'C'] : ['A', 'B']);
	const circles = $derived(
		n === 3
			? [
					{ cx: 135, cy: 105, r: 70, lx: 62, ly: 50 },
					{ cx: 225, cy: 105, r: 70, lx: 298, ly: 50 },
					{ cx: 180, cy: 177, r: 70, lx: 262, ly: 248 }
				]
			: [
					{ cx: 140, cy: 135, r: 82, lx: 70, ly: 52 },
					{ cx: 220, cy: 135, r: 82, lx: 290, ly: 52 }
				]
	);
	const labelPos = $derived(
		n === 3
			? { 0: [30, 248], 1: [180, 218], 2: [258, 85], 3: [220, 160], 4: [102, 85], 5: [140, 160], 6: [180, 72], 7: [180, 128] }
			: { 0: [30, 248], 1: [262, 140], 2: [98, 140], 3: [180, 140] }
	);
	const count = $derived(2 ** n);

	/** membership bit of set k in minterm m */
	const inSet = (/** @type {number} */ m, /** @type {number} */ k) => !!(m & (1 << (n - 1 - k)));
	const bits = (/** @type {number} */ m) => names.map((_, k) => (inSet(m, k) ? 1 : 0)).join('');

	/** @param {MouseEvent} e */
	function click(e) {
		const svg = /** @type {SVGSVGElement} */ (e.currentTarget);
		const pt = svg.createSVGPoint();
		pt.x = e.clientX;
		pt.y = e.clientY;
		const p = pt.matrixTransform(svg.getScreenCTM()?.inverse());
		if (p.x < 5 || p.x > 355 || p.y < 5 || p.y > 265) return;
		let m = 0;
		circles.forEach((c, k) => {
			if ((p.x - c.cx) ** 2 + (p.y - c.cy) ** 2 <= c.r ** 2) m |= 1 << (n - 1 - k);
		});
		shaded[m] = !shaded[m];
		typed = '';
	}

	function applyTyped() {
		typedError = '';
		if (!typed.trim()) return;
		try {
			const f = compileBoolean(typed, names);
			for (let m = 0; m < count; m++) {
				/** @type {Record<string, boolean>} */
				const env = {};
				names.forEach((v, k) => (env[v] = inSet(m, k)));
				shaded[m] = f(env);
			}
		} catch (err) {
			typedError = /** @type {Error} */ (err).message;
		}
	}

	/** @param {number} k */
	function setN(k) {
		n = k;
		shaded = Array(8).fill(false);
		typed = '';
	}

	if (typed) applyTyped();

	const ones = $derived([...Array(count).keys()].filter((m) => shaded[m]));
	const terms = $derived(minimize(n, ones));
	const setTex = $derived.by(() => {
		if (!terms.length) return '\\varnothing';
		if (terms.length === 1 && terms[0].mask === 0) return 'U';
		return terms
			.map((t) => {
				const l = termLiterals(t, names).map((x) => (x.neg ? `${x.name}^c` : x.name));
				const s = l.join(' \\cap ');
				return terms.length > 1 && l.length > 1 ? `(${s})` : s;
			})
			.join(' \\cup ');
	});
	const logicTex = $derived.by(() => {
		if (!terms.length) return '0';
		if (terms.length === 1 && terms[0].mask === 0) return '1';
		return terms.map((t) => termLiterals(t, names).map((x) => (x.neg ? `\\overline{${x.name}}` : x.name)).join('')).join(' + ');
	});

	/** region m as nested groups: clip for "in", mask for "out" */
	const regionLayers = (/** @type {number} */ m) => names.map((_, k) => (inSet(m, k) ? `url(#${uid}-in${k})` : `url(#${uid}-out${k})`));
</script>

<DemoFrame {caption}>
	<div class="row">
		<button class="chip" class:on={n === 2} onclick={() => setN(2)}>2 sets</button>
		<button class="chip" class:on={n === 3} onclick={() => setN(3)}>3 sets</button>
		<button class="chip" onclick={() => (shaded = shaded.map((s, m) => (m < count ? !s : false)))}>Complement</button>
		<button class="chip" onclick={() => (shaded = Array(8).fill(false))}>Clear</button>
	</div>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
	<svg viewBox="0 0 360 270" width="420" onclick={click} role="img" aria-label="Venn diagram">
		<defs>
			{#each circles as c, k}
				<clipPath id="{uid}-in{k}"><circle cx={c.cx} cy={c.cy} r={c.r} /></clipPath>
				<mask id="{uid}-out{k}">
					<rect x="0" y="0" width="360" height="270" fill="white" />
					<circle cx={c.cx} cy={c.cy} r={c.r} fill="black" />
				</mask>
			{/each}
		</defs>
		<rect x="5" y="5" width="350" height="260" rx="8" class="universe" />
		{#each Array(count) as _, m}
			{#if shaded[m]}
				{@const L = regionLayers(m)}
				{#if n === 3}
					<g clip-path={L[0].includes('-in') ? L[0] : undefined} mask={L[0].includes('-out') ? L[0] : undefined}>
						<g clip-path={L[1].includes('-in') ? L[1] : undefined} mask={L[1].includes('-out') ? L[1] : undefined}>
							<g clip-path={L[2].includes('-in') ? L[2] : undefined} mask={L[2].includes('-out') ? L[2] : undefined}>
								<rect x="5" y="5" width="350" height="260" rx="8" class="fill" />
							</g>
						</g>
					</g>
				{:else}
					<g clip-path={L[0].includes('-in') ? L[0] : undefined} mask={L[0].includes('-out') ? L[0] : undefined}>
						<g clip-path={L[1].includes('-in') ? L[1] : undefined} mask={L[1].includes('-out') ? L[1] : undefined}>
							<rect x="5" y="5" width="350" height="260" rx="8" class="fill" />
						</g>
					</g>
				{/if}
			{/if}
		{/each}
		{#each circles as c, k}
			<circle cx={c.cx} cy={c.cy} r={c.r} class="outline" />
			<text x={c.lx} y={c.ly} class="setname">{names[k]}</text>
		{/each}
		{#each Object.entries(labelPos) as [m, pos]}
			<text x={pos[0]} y={pos[1]} class="region">{bits(Number(m))}</text>
		{/each}
		<text x="345" y="22" class="setname small" text-anchor="end">U</text>
	</svg>
	<div class="out">
		<div><span class="muted">Set expression:</span> <Tex math={setTex} /></div>
		<div><span class="muted">In logic notation:</span> <Tex math={logicTex} /></div>
	</div>
	<form
		class="row"
		onsubmit={(e) => {
			e.preventDefault();
			applyTyped();
		}}
	>
		<label for="{uid}-expr" class="muted">Or type one:</label>
		<input id="{uid}-expr" class="expr" bind:value={typed} placeholder={n === 3 ? "e.g. (A + B)C'" : "e.g. A B'"} spellcheck="false" autocomplete="off" />
		<button class="btn small" type="submit">Shade it</button>
	</form>
	<p class="muted small">Type <span class="mono">A + B</span> for a union, <span class="mono">AB</span> for an intersection, <span class="mono">A'</span> for a complement.</p>
	{#if typedError}<p class="err">{typedError}</p>{/if}
</DemoFrame>

<style>
	svg {
		cursor: pointer;
	}
	.universe {
		fill: #fbfaf7;
		stroke: #2b3445;
		stroke-width: 1.5;
	}
	.fill {
		fill: #7fb2ea;
		opacity: 0.75;
	}
	.outline {
		fill: none;
		stroke: #2b3445;
		stroke-width: 2;
	}
	.setname {
		font: 700 18px var(--font-ui);
		fill: #2b3445;
		text-anchor: middle;
	}
	.setname.small {
		font-size: 14px;
	}
	.region {
		font: 11px var(--font-mono);
		fill: #6b7280;
		text-anchor: middle;
		pointer-events: none;
	}
	.out {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 2rem;
		justify-content: center;
		margin: 0.5rem 0;
		font-size: 1.05rem;
	}
	.small {
		font-size: 0.8rem;
		margin: 0;
	}
</style>
