<!--
	@component
	Series RLC impedance in the complex plane: Z = R + j(ωL − 1/(ωC)).
	The resistor pulls Z to the right, the inductor up, the capacitor down.
	Sweep the frequency through resonance and watch the phase angle change sign.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let R = $state(40); // ohms
	let L = $state(50); // mH
	let C = $state(50); // µF
	let f = $state(150); // Hz
	const Vs = 10; // source amplitude, volts

	const w = $derived(2 * Math.PI * f);
	const XL = $derived(w * L * 1e-3);
	const XC = $derived(1 / (w * C * 1e-6));
	const X = $derived(XL - XC);
	const Zmag = $derived(Math.hypot(R, X));
	const angle = $derived((Math.atan2(X, R) * 180) / Math.PI);
	const f0 = $derived(1 / (2 * Math.PI * Math.sqrt(L * 1e-3 * C * 1e-6)));

	/** @param {any} board */
	function setup(board) {
		const hidden = (/** @type {any} */ xy) => board.create('point', xy, { visible: false, fixed: true });
		const O = hidden([0, 0]);
		const A = hidden([() => R, 0]);
		const B = hidden([() => R, () => XL]);
		const Zp = board.create('point', [() => R, () => X], { name: 'Z', fixed: true, size: 4, color: colors.blue });
		board.create('arrow', [O, A], { strokeColor: colors.green, strokeWidth: 3, name: 'R' });
		board.create('arrow', [A, B], { strokeColor: colors.orange, strokeWidth: 3 });
		board.create('arrow', [B, Zp], { strokeColor: colors.purple, strokeWidth: 3 });
		board.create('arrow', [O, Zp], { strokeColor: colors.blue, strokeWidth: 3.5 });
		board.create('text', [() => R / 2, () => -0.06 * scale(), 'R'], { strokeColor: colors.green, fixed: true, anchorX: 'middle' });
		board.create('text', [() => R + 0.04 * scale(), () => XL / 2, 'jX<sub>L</sub>'], { strokeColor: colors.orange, fixed: true });
		board.create('text', [() => R + 0.04 * scale(), () => (XL + X) / 2, '−jX<sub>C</sub>'], { strokeColor: colors.purple, fixed: true });
		return () => {
			const M = scale();
			board.setBoundingBox([-0.25 * M, M, 1.5 * M, -M], false);
		};
	}
	function scale() {
		return 1.15 * Math.max(R, XL, XC, Math.abs(X), 10);
	}
</script>

<JSXBoard bbox={[-15, 60, 90, -60]} height={380} {setup} deps={[R, L, C, f]} caption="Impedance of a series RLC circuit. Green: resistance R. Orange: inductive reactance +jωL. Purple: capacitive reactance −j/(ωC). Blue: the total Z.">
	<Slider label="R" tex bind:value={R} min={1} max={100} step={1} digits={0} unit=" Ω" />
	<Slider label="L" tex bind:value={L} min={1} max={200} step={1} digits={0} unit=" mH" />
	<Slider label="C" tex bind:value={C} min={5} max={200} step={1} digits={0} unit=" µF" />
	<Slider label="f" tex bind:value={f} min={10} max={400} step={1} digits={0} unit=" Hz" />
	<div class="readout">
		<Tex math={`X_L = ${XL.toFixed(1)}\\,\\Omega,\\ X_C = ${XC.toFixed(1)}\\,\\Omega,\\quad Z = ${R} ${X < 0 ? '-' : '+'} j\\,${Math.abs(X).toFixed(1)}\\,\\Omega = ${Zmag.toFixed(1)}\\angle ${angle.toFixed(1)}^\\circ\\,\\Omega`} />
		<Tex math={`\\text{With a } ${Vs}\\text{ V source: } |I| = ${Vs}/${Zmag.toFixed(1)} = ${((Vs / Zmag) * 1000).toFixed(0)}\\text{ mA},\\quad \\text{resonance at } f_0 = \\tfrac{1}{2\\pi\\sqrt{LC}} = ${f0.toFixed(1)}\\text{ Hz}`} />
		<div class="note">{Math.abs(X) < 0.02 * Zmag ? 'At resonance: Z is purely resistive and the current is largest.' : X > 0 ? 'Inductive: current lags voltage.' : 'Capacitive: current leads voltage.'}</div>
	</div>
</JSXBoard>

<style>
	.readout {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		overflow-x: auto;
		display: grid;
		gap: 0.3rem;
	}
	.note {
		font-size: 0.85rem;
		color: var(--text-muted);
	}
</style>
