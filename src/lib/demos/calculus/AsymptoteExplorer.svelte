<!--
	@component
	Asymptotes of f(x) = (a x^m + 1) / (x² − 4). Change the degree m of the numerator and its
	leading coefficient a, and zoom out to see the dominant terms take over.
	Vertical asymptotes at x = ±2 (unless the numerator also vanishes there: then it is a hole).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let m = $state(2);
	let a = $state(1);
	let W = $state(8);

	const num = (/** @type {number} */ x) => a * x ** m + 1;
	const f = (/** @type {number} */ x) => num(x) / (x * x - 4);
	const H = $derived(m === 3 ? Math.max(8, Math.abs(a) * W * 1.3) : 6);
	const holeAt = (/** @type {number} */ x0) => Math.abs(num(x0)) < 1e-9;

	const behaviour = $derived.by(() => {
		if (a === 0 || m < 2) return { tex: '\\lim_{x\\to\\pm\\infty} f(x) = 0', asym: 'y = 0' };
		if (m === 2) return { tex: `\\lim_{x\\to\\pm\\infty} f(x) = ${a}`, asym: `y = ${a}` };
		return {
			tex: `f(x) \\to ${a > 0 ? '+' : '-'}\\infty \\text{ as } x \\to +\\infty`,
			asym: `y = ${a}x \\text{ (slant)}`
		};
	});

	const numTex = $derived.by(() => {
		if (a === 0) return '1';
		if (m === 0) return `${a} + 1`;
		const coef = a === 1 ? '' : a === -1 ? '-' : String(a);
		return `${coef}${m === 1 ? 'x' : `x^${m}`} + 1`;
	});

	/** @param {any} board */
	function setup(board) {
		const g = (/** @type {number} */ x) => f(x);
		const eps = 1e-6;
		board.create('functiongraph', [g, () => -W * 1.2, -2 - eps], {
			strokeColor: colors.blue,
			highlight: false
		});
		board.create('functiongraph', [g, -2 + eps, 2 - eps], {
			strokeColor: colors.blue,
			highlight: false
		});
		board.create('functiongraph', [g, 2 + eps, () => W * 1.2], {
			strokeColor: colors.blue,
			highlight: false
		});
		// the horizontal or slant asymptote
		board.create(
			'functiongraph',
			[(/** @type {number} */ x) => (a === 0 || m < 2 ? 0 : m === 2 ? a : a * x)],
			{
				strokeColor: colors.red,
				dash: 2,
				strokeWidth: 2,
				highlight: false
			}
		);
		const vLeft = board.create(
			'line',
			[
				[-2, 0],
				[-2, 1]
			],
			{ strokeColor: colors.purple, dash: 2, strokeWidth: 1.5, fixed: true, highlight: false }
		);
		const vRight = board.create(
			'line',
			[
				[2, 0],
				[2, 1]
			],
			{ strokeColor: colors.purple, dash: 2, strokeWidth: 1.5, fixed: true, highlight: false }
		);
		const hole = {
			name: '',
			fixed: true,
			size: 4,
			fillColor: '#fff',
			strokeColor: colors.blue,
			highlight: false
		};
		// value of the cancelled function at the hole, by a symmetric average
		const holeY = (/** @type {number} */ x0) => (f(x0 - 1e-5) + f(x0 + 1e-5)) / 2;
		const hLeft = board.create('point', [-2, () => holeY(-2)], hole);
		const hRight = board.create('point', [2, () => holeY(2)], hole);
		const refresh = () => {
			vLeft.setAttribute({ visible: !holeAt(-2) });
			vRight.setAttribute({ visible: !holeAt(2) });
			hLeft.setAttribute({ visible: holeAt(-2) });
			hRight.setAttribute({ visible: holeAt(2) });
			board.setBoundingBox([-W, H, W, -H], false);
		};
		refresh();
		return refresh;
	}
</script>

<JSXBoard
	bbox={[-8, 6, 8, -6]}
	height={360}
	{setup}
	deps={[m, a, W]}
	caption="Blue: f. Dashed red: the horizontal or slant asymptote. Dashed purple: vertical asymptotes."
>
	<div class="formula"><Tex math={`f(x) = \\dfrac{${numTex}}{x^2 - 4}`} /></div>
	<Slider
		label={'m \\text{ (degree of top)}'}
		tex
		bind:value={m}
		min={0}
		max={3}
		step={1}
		digits={0}
	/>
	<Slider label="a" tex bind:value={a} min={-3} max={3} step={0.5} digits={1} />
	<Slider label={'\\text{view } \\pm W'} tex bind:value={W} min={4} max={60} step={1} digits={0} />
	<div class="readout">
		<Tex math={behaviour.tex} />
		<span class="red"><Tex math={`\\text{asymptote: } ${behaviour.asym}`} /></span>
		<Tex math={`f(${W}) \\approx ${f(W).toFixed(3)}`} />
	</div>
	{#if holeAt(2) || holeAt(-2)}
		<p class="note">
			The top is also zero at x = {holeAt(2) ? 2 : -2}, so the factor cancels: that point is a hole,
			not a vertical asymptote.
		</p>
	{/if}
</JSXBoard>

<style>
	.formula {
		margin-bottom: 0.3rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.red {
		color: #e05d5d;
	}
	.note {
		margin: 0.4rem 0 0;
		font-size: 0.9rem;
		color: var(--text-muted);
	}
</style>
