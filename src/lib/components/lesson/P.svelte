<!--
	@component
	The value of a param expression, as text, in a parameterised <Exercise>.

	A <P e="s" /> cm square of cardboard; the cut is <P e="x" /> cm, so the base is <P e="s - 2*x" /> cm.

	Props:
	- e       math.js expression over the exercise's params
	- digits  at most this many decimal places (default: as many as needed, without float noise)
	- fixed   exactly this many decimal places (0.20, not 0.2)
	- money   an amount of money: whole numbers as they are (20), others with 2 decimals (0.20, 8.40)
	For maths, use <M t={'...'} /> instead.
-->
<script>
	import { dev } from '$app/env';
	import { formatValue } from '#lib/utils/params.js';
	import { findExerciseContext } from './context.js';

	/** @type {{ e: string, digits?: number, fixed?: number, money?: boolean }} */
	let { e, digits = undefined, fixed = undefined, money = false } = $props();
	const ctx = findExerciseContext();

	const text = $derived.by(() => {
		const values = ctx?.variant.values;
		if (!values) {
			if (dev) console.error(`<P e="${e}">: used outside an <Exercise> with params.`);
			return e;
		}
		try {
			// a real minus sign reads better in text than a hyphen
			return formatValue(e, values, digits, fixed ?? (money ? 'money' : undefined)).replace(/^-/, '−');
		} catch (err) {
			if (dev) console.error(`<P e="${e}">: ${/** @type {Error} */ (err).message}`);
			return '?';
		}
	});
</script>

<span class="param">{text}</span>
