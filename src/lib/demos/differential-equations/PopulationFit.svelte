<!--
	@component
	Fit exponential and logistic growth to the US census by hand.
	Filled dots: 1790–1950 (the data a 1950s modeller had). Hollow dots: what happened next.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt } from './ode.js';

	const P0 = 3.9;
	const years = [
		1790, 1800, 1810, 1820, 1830, 1840, 1850, 1860, 1870, 1880, 1890, 1900, 1910, 1920, 1930, 1940,
		1950
	];
	const pops = [
		3.9, 5.3, 7.2, 9.6, 12.9, 17.1, 23.2, 31.4, 38.6, 50.2, 62.9, 76.0, 92.0, 105.7, 122.8, 131.7,
		150.7
	];
	const laterYears = [1960, 1970, 1980, 1990, 2000, 2010, 2020];
	const laterPops = [179.3, 203.2, 226.5, 248.7, 281.4, 308.7, 331.4];

	let r = $state(0.025);
	let K = $state(300);
	let showExp = $state(true);
	let showLater = $state(false);

	const logistic = (/** @type {number} */ y) =>
		K / (1 + ((K - P0) / P0) * Math.exp(-r * (y - 1790)));
	const expo = (/** @type {number} */ y) => P0 * Math.exp(r * (y - 1790));

	// sum of squared log-errors on 1790–1950, as a fit score
	const score = $derived(
		years.reduce((s, y, i) => s + (Math.log(logistic(y)) - Math.log(pops[i])) ** 2, 0)
	);

	/** @param {any} board */
	function setup(board) {
		years.forEach((y, i) =>
			board.create('point', [y, pops[i]], {
				name: '',
				size: 3,
				color: colors.ink,
				fixed: true,
				showInfobox: false
			})
		);
		laterYears.forEach((y, i) =>
			board.create('point', [() => (showLater ? y : -1e4), laterPops[i]], {
				name: '',
				size: 3,
				fillColor: '#fff',
				strokeColor: colors.ink,
				fixed: true,
				showInfobox: false
			})
		);
		board.create('functiongraph', [logistic, 1790, 2025], { strokeColor: colors.blue });
		board.create(
			'functiongraph',
			[(/** @type {number} */ y) => (showExp ? expo(y) : NaN), 1790, 2025],
			{ strokeColor: colors.red, dash: 2 }
		);
		board.create('functiongraph', [() => K, 1790, 2025], {
			strokeColor: colors.blue,
			dash: 1,
			strokeWidth: 1,
			strokeOpacity: 0.6
		});
		board.create('text', [1795, () => K + 12, 'K'], {
			fontSize: 13,
			color: colors.blue,
			fixed: true
		});
		board.create('text', [1795, 380, 'millions'], { fontSize: 12, fixed: true });
	}
</script>

<JSXBoard
	bbox={[1770, 410, 2030, -30]}
	height={360}
	{setup}
	deps={[r, K, showExp, showLater]}
	caption="US population (millions). Blue: logistic model. Dashed red: exponential model with the same r."
>
	<Slider label="r" tex bind:value={r} min={0.01} max={0.05} step={0.0005} digits={4} />
	<Slider label="K" tex bind:value={K} min={100} max={500} step={1} />
	<div class="row">
		<label><input type="checkbox" bind:checked={showExp} /> exponential</label>
		<label><input type="checkbox" bind:checked={showLater} /> reveal 1960–2020</label>
		<span class="score"><Tex math={`\\text{misfit (1790–1950)} = ${fmt(score, 3)}`} /></span>
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		font-size: 0.9rem;
		margin-top: 0.3rem;
	}
	.score {
		margin-left: auto;
	}
</style>
