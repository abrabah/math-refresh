<!--
	@component
	Bit-level explorer for IEEE 754 floating-point numbers (64-bit double or 32-bit single).
	Type a number or click a bit to flip it; the sign, exponent and fraction fields are
	decoded and the exact value actually stored in memory is shown.
-->
<script>
	import { Tex, colors } from '#components';

	let { start = 0.1 } = $props();

	let prec = $state(64);
	let value = $state(start);
	let text = $state(String(start));

	const E = $derived(prec === 64 ? 11 : 8);
	const F = $derived(prec === 64 ? 52 : 23);
	const bias = $derived(prec === 64 ? 1023 : 127);

	/** @param {number} v @param {number} p */
	function toBits(v, p) {
		const dv = new DataView(new ArrayBuffer(8));
		if (p === 64) dv.setFloat64(0, v);
		else dv.setFloat32(0, v);
		const bits = [];
		for (let i = 0; i < p / 8; i++) {
			const byte = dv.getUint8(i);
			for (let b = 7; b >= 0; b--) bits.push((byte >> b) & 1);
		}
		return bits;
	}

	/** @param {number[]} bits @param {number} p */
	function fromBits(bits, p) {
		const dv = new DataView(new ArrayBuffer(8));
		for (let i = 0; i < p / 8; i++) {
			let byte = 0;
			for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
			dv.setUint8(i, byte);
		}
		return p === 64 ? dv.getFloat64(0) : dv.getFloat32(0);
	}

	const bits = $derived(toBits(value, prec));
	const signBit = $derived(bits[0]);
	const expField = $derived(bits.slice(1, 1 + E).reduce((a, b) => a * 2 + b, 0));
	const fracBits = $derived(bits.slice(1 + E));
	const fracBig = $derived(fracBits.reduce((a, b) => a * 2n + BigInt(b), 0n));
	const kind = $derived(
		expField === 2 ** E - 1 ? (fracBig === 0n ? 'inf' : 'nan') : expField === 0 ? (fracBig === 0n ? 'zero' : 'sub') : 'normal'
	);
	const unbiased = $derived(kind === 'normal' ? expField - bias : 1 - bias);

	/** Exact decimal expansion of the stored number (BigInt arithmetic, no rounding). */
	const exact = $derived.by(() => {
		if (kind === 'inf') return signBit ? '-Infinity' : 'Infinity';
		if (kind === 'nan') return 'NaN';
		const m = kind === 'normal' ? fracBig + (1n << BigInt(F)) : fracBig;
		const k = F - unbiased; // value = m / 2^k
		let s;
		if (k <= 0) s = (m << BigInt(-k)).toString();
		else {
			const digits = (m * 5n ** BigInt(k)).toString().padStart(k + 1, '0');
			const ip = digits.slice(0, digits.length - k);
			const fp = digits.slice(digits.length - k).replace(/0+$/, '');
			s = fp ? `${ip}.${fp}` : ip;
		}
		return (signBit ? '-' : '') + s;
	});
	const exactShown = $derived(exact.length > 90 ? exact.slice(0, 90) + '…' : exact);
	const ulp = $derived(kind === 'normal' || kind === 'sub' || kind === 'zero' ? 2 ** (unbiased - F) : NaN);

	const formula = $derived.by(() => {
		const sgn = signBit ? '-' : '+';
		if (kind === 'inf') return `${sgn}\\infty \\quad(\\text{exponent all ones, fraction } 0)`;
		if (kind === 'nan') return `\\text{NaN} \\quad(\\text{exponent all ones, fraction} \\neq 0)`;
		const lead = kind === 'normal' ? '1' : '0';
		const fracVal = Number(fracBig) / 2 ** F;
		const sig = (kind === 'normal' ? 1 + fracVal : fracVal).toPrecision(prec === 64 ? 17 : 9);
		return `(-1)^{${signBit}} \\times ${lead}.\\text{f}_2 \\times 2^{${unbiased}} = ${sgn}\\,${sig} \\times 2^{${unbiased}}`;
	});

	/** @param {number} i */
	function flip(i) {
		const b = [...bits];
		b[i] = 1 - b[i];
		value = fromBits(b, prec);
		text = String(value);
	}

	/** @param {number} v */
	function setValue(v) {
		value = prec === 64 ? v : Math.fround(v);
		text = String(v);
	}

	function onText() {
		const v = Number(text.replace(/\s/g, ''));
		value = prec === 64 ? v : Math.fround(v);
	}

	/** @param {number} p */
	function setPrec(p) {
		prec = p;
		const v = Number(text);
		value = p === 64 ? (Number.isNaN(v) ? value : v) : Math.fround(Number.isNaN(v) ? value : v);
	}

	const presets = [
		['0.1', 0.1],
		['0.2', 0.2],
		['0.1 + 0.2', 0.1 + 0.2],
		['0.3', 0.3],
		['1', 1],
		['1/3', 1 / 3],
		['2^53', 2 ** 53],
		['-0', -0],
		['huge', Number.MAX_VALUE],
		['tiny', Number.MIN_VALUE],
		['∞', Infinity],
		['NaN', NaN]
	];

	/** @param {number} i */
	const fieldOf = (i) => (i === 0 ? 'sign' : i <= E ? 'exp' : 'frac');
	const fieldColor = { sign: colors.red, exp: colors.green, frac: colors.blue };
</script>

<figure class="plot">
	<div class="top">
		<div class="prec">
			<button class:active={prec === 64} onclick={() => setPrec(64)}>64-bit double</button>
			<button class:active={prec === 32} onclick={() => setPrec(32)}>32-bit single</button>
		</div>
		<label class="input">
			Number:
			<input type="text" bind:value={text} onchange={onText} spellcheck="false" />
		</label>
	</div>
	<div class="presets">
		{#each presets as [label, v]}
			<button onclick={() => setValue(/** @type {number} */ (v))}>{label}</button>
		{/each}
	</div>

	<div class="bits" style:--n={prec}>
		{#each bits as b, i}
			<button
				class="bit"
				style:background={b ? fieldColor[fieldOf(i)] : '#fff'}
				style:color={b ? '#fff' : fieldColor[fieldOf(i)]}
				style:border-color={fieldColor[fieldOf(i)]}
				title={`bit ${prec - 1 - i} (${fieldOf(i)})`}
				onclick={() => flip(i)}>{b}</button
			>
		{/each}
	</div>
	<div class="legend">
		<span style:color={colors.red}>■ sign (1 bit)</span>
		<span style:color={colors.green}>■ exponent ({E} bits, bias {bias})</span>
		<span style:color={colors.blue}>■ fraction ({F} bits)</span>
	</div>

	<div class="readout">
		<div>
			Sign <b>{signBit}</b> · exponent field <b>{expField}</b>
			{#if kind === 'normal'}→ {expField} − {bias} = <b>{unbiased}</b>{:else if kind === 'sub' || kind === 'zero'}→ (all zeros: {kind === 'zero' ? 'zero' : 'subnormal'}){/if}
			· kind: <b>{kind === 'normal' ? 'normal' : kind === 'sub' ? 'subnormal' : kind}</b>
		</div>
		<div class="formula"><Tex math={formula} /></div>
		<div>Exact value stored: <code class="exact">{exactShown}</code></div>
		{#if Number.isFinite(ulp)}
			<div>Gap to the next {prec}-bit number (1 ulp): <code>{ulp.toExponential(4)}</code></div>
		{/if}
	</div>
	<figcaption>Click any bit to flip it. Try 0.1, 0.2 and 0.1 + 0.2, and compare with 0.3.</figcaption>
</figure>

<style>
	.plot {
		margin: 1.5rem 0;
		padding: 0.8rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
		font-family: var(--font-ui);
		font-size: 0.92rem;
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.6rem;
		align-items: center;
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.15rem 0.55rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button.active {
		background: var(--accent);
		color: #fff;
		border-color: var(--accent);
	}
	.prec {
		display: flex;
		gap: 0.3rem;
	}
	.input input {
		font-family: var(--font-mono);
		width: 14rem;
		padding: 0.2rem 0.4rem;
		border: 1px solid var(--border);
		border-radius: 6px;
	}
	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
		margin: 0.6rem 0;
	}
	.bits {
		display: grid;
		grid-template-columns: repeat(32, 1fr);
		gap: 2px;
		margin: 0.6rem 0 0.3rem;
	}
	.bit {
		padding: 0.15rem 0;
		font-family: var(--font-mono);
		font-size: 0.78rem;
		border-width: 1px;
		border-style: solid;
		border-radius: 3px;
		min-width: 0;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		font-size: 0.82rem;
	}
	.readout {
		margin-top: 0.6rem;
		display: grid;
		gap: 0.35rem;
	}
	.exact {
		word-break: break-all;
	}
	.formula {
		overflow-x: auto;
	}
	figcaption {
		margin-top: 0.5rem;
		font-size: 0.85rem;
		color: var(--text-muted);
		text-align: center;
	}
</style>
