<!--
	@component
	A right triangle with adjustable angle θ and hypotenuse. Shows the three side lengths
	and the live ratios sin θ, cos θ and tan θ, with θ in degrees and radians.
	Changing the hypotenuse rescales the triangle but leaves the ratios unchanged.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let deg = $state(35);
	let hyp = $state(4);

	const rad = $derived((deg * Math.PI) / 180);
	const opp = $derived(hyp * Math.sin(rad));
	const adj = $derived(hyp * Math.cos(rad));

	/** @param {any} board */
	function setup(board) {
		const r = () => (deg * Math.PI) / 180;
		const A = board.create('point', [0, 0], { name: '', fixed: true, size: 2, color: colors.ink });
		const B = board.create('point', [() => hyp * Math.cos(r()), 0], { name: '', fixed: true, size: 2, color: colors.ink });
		const C = board.create('point', [() => hyp * Math.cos(r()), () => hyp * Math.sin(r())], {
			name: '',
			fixed: true,
			size: 2,
			color: colors.ink
		});
		board.create('segment', [A, B], { strokeColor: colors.green, strokeWidth: 4 });
		board.create('segment', [B, C], { strokeColor: colors.red, strokeWidth: 4 });
		board.create('segment', [A, C], { strokeColor: colors.blue, strokeWidth: 4 });
		board.create('angle', [B, A, C], { radius: 0.7, name: 'θ', fillColor: colors.gold, strokeColor: colors.gold, fillOpacity: 0.3 });
		board.create('angle', [C, B, A], { radius: 0.4, name: '', fillColor: colors.gray, strokeColor: colors.gray, fillOpacity: 0.2 });
		const label = { fontSize: 14, fixed: true, anchorX: 'middle', anchorY: 'middle' };
		board.create('text', [() => (hyp * Math.cos(r())) / 2, -0.3, 'adjacent'], { ...label, strokeColor: colors.green });
		board.create('text', [() => hyp * Math.cos(r()) + 0.15, () => (hyp * Math.sin(r())) / 2, 'opposite'], {
			...label,
			anchorX: 'left',
			strokeColor: colors.red
		});
		board.create('text', [() => (hyp * Math.cos(r())) / 2 - 0.45, () => (hyp * Math.sin(r())) / 2 + 0.3, 'hypotenuse'], {
			...label,
			anchorX: 'right',
			strokeColor: colors.blue
		});
	}
</script>

<JSXBoard
	bbox={[-1.5, 5.6, 7, -0.9]}
	height={360}
	keepAspectRatio
	{setup}
	deps={[deg, hyp]}
	caption="Change θ and the hypotenuse. The side lengths change, but for a fixed angle the ratios do not."
>
	<Slider label="\theta" tex bind:value={deg} min={1} max={89} step={1} unit="°" />
	<Slider label={'\\text{hyp}'} tex bind:value={hyp} min={1} max={5.5} step={0.1} />
	<div class="readout">
		<div>
			<Tex math={`\\theta = ${deg}^\\circ = ${rad.toFixed(4)}\\text{ rad}`} />
		</div>
		<div>
			<Tex
				math={`\\color{${colors.red}}{\\text{opp} = ${opp.toFixed(2)}} \\quad \\color{${colors.green}}{\\text{adj} = ${adj.toFixed(2)}} \\quad \\color{${colors.blue}}{\\text{hyp} = ${hyp.toFixed(2)}}`}
			/>
		</div>
		<div>
			<Tex
				math={`\\sin\\theta = \\tfrac{\\text{opp}}{\\text{hyp}} = ${Math.sin(rad).toFixed(4)} \\quad \\cos\\theta = \\tfrac{\\text{adj}}{\\text{hyp}} = ${Math.cos(rad).toFixed(4)} \\quad \\tan\\theta = \\tfrac{\\text{opp}}{\\text{adj}} = ${Math.tan(rad).toFixed(4)}`}
			/>
		</div>
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
		overflow-x: auto;
	}
</style>
