<!--
	@component
	Lists every ordered arrangement (permutation) of k items chosen from n,
	grouped by which items were chosen (the combination). Each group has k!
	members, which is why C(n, k) = P(n, k) / k!.
-->
<script>
	import { Slider, Tex, colors } from '#components';

	const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
	let n = $state(4);
	let k = $state(2);
	const kk = $derived(Math.min(k, n));

	/** all k-subsets of items, in lexicographic order @param {string[]} items @param {number} r @returns {string[][]} */
	function subsets(items, r) {
		if (r === 0) return [[]];
		if (items.length < r) return [];
		const [first, ...rest] = items;
		return [...subsets(rest, r - 1).map((s) => [first, ...s]), ...subsets(rest, r)];
	}
	/** all orderings @param {string[]} items @returns {string[][]} */
	function perms(items) {
		if (items.length <= 1) return [items];
		return items.flatMap((x, i) => perms([...items.slice(0, i), ...items.slice(i + 1)]).map((p) => [x, ...p]));
	}
	const fact = (/** @type {number} */ m) => (m <= 1 ? 1 : m * fact(m - 1));

	const groups = $derived(subsets(letters.slice(0, n), kk).map((s) => ({ set: s, orders: perms(s) })));
	const nP = $derived(fact(n) / fact(n - kk));
	const nC = $derived(groups.length);
</script>

<figure class="demo">
	<div class="controls">
		<Slider label="items n" bind:value={n} min={2} max={6} step={1} digits={0} />
		<Slider label="chosen k" bind:value={k} min={1} max={3} step={1} digits={0} />
	</div>
	<div class="summary">
		<Tex math={`P(${n}, ${kk}) = \\frac{${n}!}{${n - kk}!} = ${nP} \\text{ ordered}`} />
		<Tex math={`\\div\\ ${kk}! = ${fact(kk)}`} />
		<Tex math={`= \\binom{${n}}{${kk}} = ${nC} \\text{ unordered}`} />
	</div>
	<div class="grid">
		{#each groups as g (g.set.join(''))}
			<div class="group">
				<span class="set" style:color={colors.purple}><Tex math={`\\{${g.set.join(',')}\\}`} /></span>
				<span class="orders">
					{#each g.orders as o (o.join(''))}
						<span class="chip">{o.join('')}</span>
					{/each}
				</span>
			</div>
		{/each}
	</div>
	<figcaption>Each row is one combination (a set, order ignored). The chips are its k! orderings, each one a permutation.</figcaption>
</figure>

<style>
	.demo {
		margin: 1.5rem 0;
		padding: 0.6rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
	}
	.summary {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.8rem;
		align-items: center;
		margin: 0.5rem 0;
	}
	.grid {
		max-height: 300px;
		overflow-y: auto;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: 0.3rem 1rem;
		font-family: var(--font-mono);
		font-size: 0.85rem;
	}
	.group {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.15rem 0;
		border-bottom: 1px dashed var(--border);
	}
	.set {
		min-width: 4.5rem;
	}
	.orders {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
	}
	.chip {
		padding: 0 0.35rem;
		border-radius: 4px;
		background: rgba(61, 125, 216, 0.12);
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
