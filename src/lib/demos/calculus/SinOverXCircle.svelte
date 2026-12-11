<!--
	@component
	The unit-circle proof that sin θ / θ → 1. Three nested shapes:
	triangle OAP (area ½ sin θ) ⊂ sector OAP (area ½ θ) ⊂ triangle OAT (area ½ tan θ).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let theta = $state(0.9);

	/** @param {any} board */
	function setup(board) {
		const O = board.create('point', [0, 0], {
			name: 'O',
			fixed: true,
			size: 2,
			color: colors.ink,
			label: { offset: [-14, -10] }
		});
		const A = board.create('point', [1, 0], {
			name: 'A',
			fixed: true,
			size: 2,
			color: colors.ink,
			label: { offset: [6, -10] }
		});
		const P = board.create('point', [() => Math.cos(theta), () => Math.sin(theta)], {
			name: 'P',
			fixed: true,
			size: 3,
			color: colors.red
		});
		const T = board.create('point', [1, () => Math.tan(theta)], {
			name: 'T',
			fixed: true,
			size: 3,
			color: colors.purple
		});
		const Q = board.create('point', [() => Math.cos(theta), 0], { visible: false });
		board.create('circle', [O, 1], {
			strokeColor: colors.gray,
			strokeWidth: 1,
			fixed: true,
			highlight: false
		});
		board.create('polygon', [O, A, T], {
			fillColor: colors.purple,
			fillOpacity: 0.12,
			borders: { strokeColor: colors.purple, strokeWidth: 1.5 },
			vertices: { visible: false },
			highlight: false
		});
		board.create('sector', [O, A, P], {
			fillColor: colors.blue,
			fillOpacity: 0.2,
			strokeColor: colors.blue,
			strokeWidth: 1.5,
			highlight: false
		});
		board.create('polygon', [O, A, P], {
			fillColor: colors.red,
			fillOpacity: 0.25,
			borders: { strokeColor: colors.red, strokeWidth: 1.5 },
			vertices: { visible: false },
			highlight: false
		});
		board.create('segment', [P, Q], {
			strokeColor: colors.red,
			dash: 2,
			strokeWidth: 1.5,
			highlight: false
		});
		board.create('text', [() => Math.cos(theta) + 0.03, () => Math.sin(theta) / 2, 'sin θ'], {
			fontSize: 13,
			color: colors.red,
			fixed: true
		});
		board.create('text', [1.04, () => Math.tan(theta) / 2, 'tan θ'], {
			fontSize: 13,
			color: colors.purple,
			fixed: true
		});
	}

	const s = $derived(Math.sin(theta));
	const t = $derived(Math.tan(theta));
</script>

<JSXBoard
	bbox={[-0.25, 1.75, 1.75, -0.25]}
	keepAspectRatio
	height={360}
	{setup}
	deps={theta}
	caption="Red triangle inside blue sector inside purple triangle, for every angle θ between 0 and π/2."
>
	<Slider
		label="\theta"
		tex
		bind:value={theta}
		min={0.02}
		max={1.0}
		step={0.01}
		digits={2}
		unit=" rad"
	/>
	<div class="readout">
		<span class="red"><Tex math={`\\tfrac12\\sin\\theta = ${(s / 2).toFixed(4)}`} /></span>
		<span class="blue"><Tex math={`\\tfrac12\\theta = ${(theta / 2).toFixed(4)}`} /></span>
		<span class="purple"><Tex math={`\\tfrac12\\tan\\theta = ${(t / 2).toFixed(4)}`} /></span>
	</div>
	<div class="readout">
		<Tex
			math={`\\cos\\theta = ${Math.cos(theta).toFixed(4)} \\;\\le\\; \\frac{\\sin\\theta}{\\theta} = ${(s / theta).toFixed(4)} \\;\\le\\; 1`}
		/>
	</div>
</JSXBoard>

<style>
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
	.blue {
		color: #3d7dd8;
	}
	.purple {
		color: #7b61c9;
	}
</style>
