<!--
	@component
	Static block diagram of a 4:1 multiplexer with what is wired to each data input and to the two
	select lines.

	<MuxBlock data={['0', '1', '1', '0']} selects={['A', 'B']} out="F" alt="…" />
	<MuxBlock data={['C', '~C', '0', '1']} … />     "~C" is C with a bar

	- data      what feeds D₀ … D₃ (top to bottom)
	- selects   what feeds S₁ and S₀
	- out       name of the output
-->
<script>
	import { Figure } from '#components';
	import Rich from './Rich.svelte';

	let { data, selects, out = 'Y', alt, caption = undefined, width = 340 } = $props();

	const L = 150; // left edge of the block
	const Rt = 240; // right edge
	const ys = [60, 95, 130, 165];
	const bottomY = (/** @type {number} */ x) => 215 - ((x - L) * 35) / (Rt - L);
	const sx = [190, 222];
	const subs = ['₀', '₁', '₂', '₃'];
	const isVar = (/** @type {string} */ s) => /^~?[A-Za-z]$/.test(s);
</script>

<Figure {alt} {caption} {width}>
	<svg viewBox="0 0 330 258">
		<!-- the block -->
		<path d="M {L} 30 L {Rt} 65 L {Rt} 180 L {L} 215 Z" fill="#fff" class="ink" />
		<text x={(L + Rt) / 2} y="20" text-anchor="middle" class="small muted">4:1 mux</text>
		<!-- data inputs -->
		{#each data as d, i}
			<line x1="80" y1={ys[i]} x2={L} y2={ys[i]} stroke="#9aa3b2" stroke-width="2.5" />
			<text x="70" y={ys[i] + 6} text-anchor="end" class:var={isVar(d)} font-weight={isVar(d) ? 400 : 700}><Rich text={d} /></text>
			<text x={L + 7} y={ys[i] + 5} class="small muted"><tspan class="var" style="font-size: 14px">D</tspan>{subs[i]}</text>
		{/each}
		<!-- select lines -->
		{#each selects as s, k}
			<line x1={sx[k]} y1={bottomY(sx[k])} x2={sx[k]} y2="232" stroke="#9aa3b2" stroke-width="2.5" />
			<text x={sx[k]} y="251" text-anchor="middle" class:var={isVar(s)}><Rich text={s} /></text>
			<text x={sx[k]} y={bottomY(sx[k]) - 9} text-anchor="middle" class="small muted"><tspan class="var" style="font-size: 14px">S</tspan>{k === 0 ? '₁' : '₀'}</text>
		{/each}
		<!-- output -->
		<line x1={Rt} y1="122" x2="290" y2="122" stroke="#9aa3b2" stroke-width="2.5" />
		<text x="298" y="128" class="var">{out}</text>
	</svg>
</Figure>
