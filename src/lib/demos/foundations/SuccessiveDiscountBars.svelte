<!--
	@component
	Static diagram: a price as a bar, cut by p % and then by p % again. The second cut is
	p % of the smaller price, so the total cut is less than 2p %.

	<SuccessiveDiscountBars p={20} />
-->
<script>
	import { Figure } from '#components';

	let { p = 20 } = $props();

	const x0 = 150; // left end of the bars
	const L = 380; // drawn length of 100 %
	const bh = 32; // bar height
	const ys = [20, 80, 140];
	const after1 = $derived(100 - p);
	const after2 = $derived((after1 * (100 - p)) / 100);
	const cut2 = $derived(after1 - after2);
	const X = (/** @type {number} */ pct) => x0 + (pct / 100) * L;
	const fmt = (/** @type {number} */ v) => (Math.round(v * 100) / 100).toString();
</script>

<Figure
	alt="Three bars. The first is the full price, 100 %. The second has {p} % cut off the end, leaving {after1} %. The third cuts {p} % of that smaller bar, which is only {fmt(cut2)} %, leaving {fmt(after2)} %. A bracket underneath marks the total cut: {fmt(100 - after2)} %, not {2 * p} %."
	caption="The second {p} % is taken from the smaller price, so it removes less."
	width={560}
>
	<svg viewBox="0 0 560 226">
		<!-- labels -->
		<text x="0" y={ys[0] + 21}>price</text>
		<text x="0" y={ys[1] + 21}>{p} % off</text>
		<text x="0" y={ys[2] + 14}>{p} % off again</text>
		<text x="0" y={ys[2] + 32} class="small muted">({p} % of {after1})</text>

		<!-- row 1: the full price -->
		<rect x={x0} y={ys[0]} width={L} height={bh} class="fill-blue blue" />
		<text x={X(50)} y={ys[0] + 21} text-anchor="middle">100 %</text>

		<!-- row 2: first cut -->
		<rect x={x0} y={ys[1]} width={X(after1) - x0} height={bh} class="fill-blue blue" />
		<rect x={X(after1)} y={ys[1]} width={X(100) - X(after1)} height={bh} class="fill-red red dash" />
		<text x={X(after1 / 2)} y={ys[1] + 21} text-anchor="middle">{after1} %</text>
		<text x={(X(after1) + X(100)) / 2} y={ys[1] + 21} text-anchor="middle" class="red">−{p} %</text>

		<!-- row 3: second cut, from the smaller bar -->
		<rect x={x0} y={ys[2]} width={X(after2) - x0} height={bh} class="fill-blue blue" />
		<rect x={X(after2)} y={ys[2]} width={X(after1) - X(after2)} height={bh} class="fill-red red dash" />
		<rect x={X(after1)} y={ys[2]} width={X(100) - X(after1)} height={bh} fill="none" class="muted dash" />
		<text x={X(after2 / 2)} y={ys[2] + 21} text-anchor="middle">{fmt(after2)} %</text>
		<text x={(X(after2) + X(after1)) / 2} y={ys[2] + 21} text-anchor="middle" class="red">−{fmt(cut2)} %</text>

		<!-- total cut -->
		<path d="M{X(after2)},{ys[2] + bh + 10} v8 H{X(100)} v-8" fill="none" class="ink" stroke-width="1.5" />
		<text x={(X(after2) + X(100)) / 2} y={ys[2] + bh + 40} text-anchor="middle">cut {fmt(100 - after2)} %, not {2 * p} %</text>
	</svg>
</Figure>
