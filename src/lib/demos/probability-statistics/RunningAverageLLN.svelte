<!--
	@component
	Law of large numbers: several independent runs of die rolls (or coin flips),
	plotting the running average against the number of rolls on a log scale.
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Slider, colors, series } from '#components';

	const MAX = 10000;
	let runs = $state(4);
	let game = $state('die');
	/** @type {{ x: number[], y: number[] }[]} */
	let paths = $state([]);

	const target = $derived(game === 'die' ? 3.5 : 0.5);

	function roll() {
		return game === 'die' ? 1 + Math.floor(Math.random() * 6) : Math.random() < 0.5 ? 1 : 0;
	}

	function simulate() {
		const out = [];
		for (let r = 0; r < runs; r++) {
			const x = [];
			const y = [];
			let total = 0;
			for (let n = 1; n <= MAX; n++) {
				total += roll();
				// thin out the points on a log scale
				if (n <= 100 || n % Math.ceil(n / 100) === 0) {
					x.push(n);
					y.push(total / n);
				}
			}
			out.push({ x, y });
		}
		paths = out;
	}
	// re-run whenever the game or the number of runs changes (effects only run in the browser)
	$effect(() => {
		runs;
		game;
		untrack(simulate);
	});

	const data = $derived([
		...paths.map((p, i) => ({
			type: 'scatter',
			mode: 'lines',
			x: p.x,
			y: p.y,
			name: `run ${i + 1}`,
			line: { color: series[i % series.length], width: 1.6 }
		})),
		{
			type: 'scatter',
			mode: 'lines',
			x: [1, MAX],
			y: [target, target],
			name: 'expected value',
			line: { color: colors.ink, dash: 'dash', width: 1.5 }
		}
	]);
	const layout = $derived({
		xaxis: { title: { text: 'number of rolls n (log scale)' }, type: 'log' },
		yaxis: { title: { text: 'running average' }, range: game === 'die' ? [1, 6] : [0, 1] },
		legend: { orientation: 'h', y: -0.25 }
	});
</script>

<Plotly {data} {layout} height={380} caption="Each coloured line is a separate experiment. Early averages swing wildly; later they all hug the expected value.">
	<div class="row">
		<label><input type="radio" bind:group={game} value="die" /> die (expected 3.5)</label>
		<label><input type="radio" bind:group={game} value="coin" /> coin, fraction of heads (expected 0.5)</label>
		<button onclick={simulate}>Run again</button>
	</div>
	<Slider label="runs" bind:value={runs} min={1} max={6} step={1} />
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		font-size: 0.9rem;
	}
	button {
		margin-left: auto;
		padding: 0.25rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
		font: inherit;
	}
</style>
