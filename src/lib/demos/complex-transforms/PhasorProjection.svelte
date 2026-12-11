<!--
	@component
	Two rotating phasors: voltage V (blue) and current I (red). Each sinusoid is the real part
	of its rotating phasor, so its horizontal position traces the waveform, which scrolls
	downward like a chart recorder. Pause to see the frozen phasor diagram.
-->
<script>
	import { onDestroy } from 'svelte';
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let wt = $state(0); // ωt in radians
	let playing = $state(false);
	let phiV = $state(0); // voltage phase, degrees
	let lag = $state(45); // how far current lags voltage, degrees
	const Vm = 2;
	const Im = 1.3;

	/** @type {number | undefined} */
	let raf;
	/** @type {number | undefined} */
	let last;
	function tick(/** @type {number} */ now) {
		if (last !== undefined) wt += ((now - last) / 1000) * 1.5;
		last = now;
		raf = requestAnimationFrame(tick);
	}
	function toggle() {
		playing = !playing;
		if (playing) {
			last = undefined;
			raf = requestAnimationFrame(tick);
		} else if (raf !== undefined) cancelAnimationFrame(raf);
	}
	function reset() {
		wt = 0;
	}
	onDestroy(() => {
		if (raf !== undefined) cancelAnimationFrame(raf);
	});

	const rad = (/** @type {number} */ d) => (d * Math.PI) / 180;
	const phiI = $derived(phiV - lag);
	const y0 = -2.4; // top of the time trace
	const sc = 0.45; // vertical units per radian of ωt

	/** @param {any} board */
	function setup(board) {
		const hidden = (/** @type {any[]} */ xy) => board.create('point', xy, { visible: false, fixed: true });
		const O = hidden([0, 0]);
		board.create('circle', [O, Vm], { strokeColor: '#c9cfd8', strokeWidth: 1, fixed: true });
		board.create('circle', [O, Im], { strokeColor: '#e3e7ee', strokeWidth: 1, fixed: true });
		board.create('segment', [hidden([-2.6, y0]), hidden([2.6, y0])], { strokeColor: '#c9cfd8', fixed: true });
		board.create('text', [2.7, y0 - 0.3, 'now'], { fixed: true, fontSize: 12, strokeColor: colors.gray });
		board.create('text', [2.7, y0 - 4, 'earlier ↓'], { fixed: true, fontSize: 12, strokeColor: colors.gray });

		/** @param {number} amp @param {() => number} phase @param {string} color @param {string} name */
		const phasor = (amp, phase, color, name) => {
			const tip = board.create('point', [() => amp * Math.cos(wt + rad(phase())), () => amp * Math.sin(wt + rad(phase()))], {
				name,
				fixed: true,
				size: 4,
				color
			});
			board.create('arrow', [O, tip], { strokeColor: color, strokeWidth: 3 });
			const foot = board.create('point', [() => tip.X(), y0], { fixed: true, size: 3, color, name: '' });
			board.create('segment', [tip, foot], { strokeColor: color, dash: 2, strokeWidth: 1 });
			board.create(
				'curve',
				[
					(/** @type {number} */ u) => amp * Math.cos(u + rad(phase())),
					(/** @type {number} */ u) => y0 - (wt - u) * sc,
					() => wt - 4 * Math.PI,
					() => wt
				],
				{ strokeColor: color, strokeWidth: 2.5 }
			);
		};
		phasor(Vm, () => phiV, colors.blue, 'V');
		phasor(Im, () => phiI, colors.red, 'I');
	}
</script>

<JSXBoard bbox={[-4.2, 2.4, 4.2, -8.4]} height={520} axis={false} {setup} deps={[wt, phiV, lag]} caption="Each waveform is the horizontal shadow (real part) of a rotating arrow. The phase difference between the waveforms is the fixed angle between the arrows.">
	<div class="row">
		<button class="btn small" onclick={toggle}>{playing ? 'Pause' : 'Play'}</button>
		<button class="btn small ghost" onclick={reset}>Reset to t = 0</button>
	</div>
	<Slider label="\varphi_V" tex bind:value={phiV} min={-180} max={180} step={5} digits={0} unit="°" />
	<Slider label="current lag" bind:value={lag} min={-90} max={90} step={5} digits={0} unit="°" />
	<div class="readout">
		<Tex math={`v(t) = ${Vm}\\cos(\\omega t ${phiV < 0 ? '-' : '+'} ${Math.abs(phiV)}^\\circ),\\quad i(t) = ${Im}\\cos(\\omega t ${phiI < 0 ? '-' : '+'} ${Math.abs(phiI)}^\\circ) \\;\\Longleftrightarrow\\; \\mathbf V = ${Vm}\\angle ${phiV}^\\circ,\\ \\mathbf I = ${Im}\\angle ${phiI}^\\circ`} />
		<div class="note">{lag > 0 ? 'Current lags voltage (inductive load).' : lag < 0 ? 'Current leads voltage (capacitive load).' : 'In phase (resistive load).'}</div>
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 0.3rem;
	}
	.readout {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		overflow-x: auto;
	}
	.note {
		font-size: 0.85rem;
		color: var(--text-muted);
		margin-top: 0.2rem;
	}
</style>
