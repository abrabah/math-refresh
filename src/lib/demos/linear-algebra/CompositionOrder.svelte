<!--
	@component
	Composition of two linear maps: "first S, then T" has matrix TS. Swapping the order
	usually gives a different picture. The letter F shows orientation clearly.
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';
	import { texMatrix } from './spaces-linalg.js';

	/** @type {Record<string, number[][]>} */
	const maps = {
		'Rotate 90°': [
			[0, -1],
			[1, 0]
		],
		'Reflect in x-axis': [
			[1, 0],
			[0, -1]
		],
		'Shear (x → x + y)': [
			[1, 1],
			[0, 1]
		],
		'Stretch x by 2': [
			[2, 0],
			[0, 1]
		],
		'Project onto x-axis': [
			[1, 0],
			[0, 0]
		]
	};
	const names = Object.keys(maps);

	let first = $state('Rotate 90°');
	let second = $state('Reflect in x-axis');

	const mul = (/** @type {number[][]} */ X, /** @type {number[][]} */ Y) =>
		X.map((row) => [0, 1].map((j) => row[0] * Y[0][j] + row[1] * Y[1][j]));
	const AB = $derived(mul(maps[second], maps[first])); // first, then second
	const BA = $derived(mul(maps[first], maps[second])); // second, then first

	// letter F as polylines
	const strokes = [
		[
			[0, 0],
			[0, 2],
			[1.2, 2]
		],
		[
			[0, 1],
			[0.8, 1]
		]
	];

	/** @param {any} board */
	function setup(board) {
		/** @param {() => number[][]} M @param {string} col @param {object} style */
		const drawF = (M, col, style) => {
			for (const st of strokes) {
				const curve = board.create('curve', [[], []], { strokeColor: col, strokeWidth: 4, highlight: false, ...style });
				curve.updateDataArray = function () {
					const m = M();
					this.dataX = st.map(([x, y]) => m[0][0] * x + m[0][1] * y);
					this.dataY = st.map(([x, y]) => m[1][0] * x + m[1][1] * y);
				};
			}
		};
		drawF(() => [[1, 0], [0, 1]], colors.gray, { dash: 2, strokeWidth: 2 });
		drawF(() => AB, colors.blue, {});
		drawF(() => BA, colors.red, { strokeOpacity: 0.75 });
	}
</script>

<JSXBoard bbox={[-3, 3, 3, -3]} height={360} keepAspectRatio {setup} deps={[first, second]} caption="Grey dashed: the original F. Blue: first map, then second. Red: the other order.">
	<div class="pick">
		<label>First <select bind:value={first}>{#each names as n (n)}<option>{n}</option>{/each}</select></label>
		<label>then <select bind:value={second}>{#each names as n (n)}<option>{n}</option>{/each}</select></label>
	</div>
	<div class="readout">
		<span class="blue"><Tex math={`\\text{first, then second} = ${texMatrix(maps[second])}${texMatrix(maps[first])} = ${texMatrix(AB)}`} /></span>
		<span class="red"><Tex math={`\\text{reverse order} = ${texMatrix(maps[first])}${texMatrix(maps[second])} = ${texMatrix(BA)}`} /></span>
	</div>
</JSXBoard>

<style>
	.pick {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		font-size: 0.9rem;
	}
	select {
		margin-left: 0.3rem;
		font: inherit;
		padding: 0.15rem 0.3rem;
	}
	.readout {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		margin-top: 0.6rem;
		overflow-x: auto;
	}
	.blue {
		color: #3d7dd8;
	}
	.red {
		color: #e05d5d;
	}
</style>
