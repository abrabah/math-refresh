<!--
	@component
	A static gate-level circuit diagram (no switches, no lamps), for figures in lessons and
	exercises. Takes the same layout objects as CircuitSim (see circuits.js), plus a few extras
	(see circuitFigures.js for examples):

	circuit = {
		width, height,
		inputs:  [{ id: 'A', x, y, label? }],          wire starts at x + 16, label ends at x + 8
		gates:   [{ id: 'g1', type: 'NAND', x, y, in: ['A', 'B'], via?: [x1, x2], label? }],
		outputs: [{ id: 'F', x, y, from: 'g1', label?, via? }],
		boxes?:  [{ x, y, w, h, label, ins: [{ label, y, from, via? }], outs: [{ id, label, y }] }],
		wires?:  [{ d: 'M … ' }],                       extra hand-drawn wires
		notes?:  [{ x, y, text, cls?, anchor? }]        annotations, e.g. what a wire carries
	}

	Labels and notes understand "~X" for X with a bar over it ("~AB" is Ā·B, "~(A+B)" bars the group).
	Single letters (with an optional subscript) are set as italic variables.
	Junction dots appear wherever wires of one signal leave a point in three or more directions.
-->
<script>
	import { Figure } from '#components';
	import GateShape from './GateShape.svelte';
	import { inputPinOffsets, PIN_IN_X, PIN_OUT_X, COLD } from './gates.js';
	import Rich from './Rich.svelte';

	let { circuit, alt, caption = undefined, width = undefined } = $props();

	const boxes = $derived(circuit.boxes ?? []);

	/** @param {string} id */
	function sourcePoint(id) {
		const inp = circuit.inputs.find((/** @type {any} */ i) => i.id === id);
		if (inp) return [inp.x + 16, inp.y];
		const g = circuit.gates.find((/** @type {any} */ g) => g.id === id);
		if (g) return [g.x + PIN_OUT_X, g.y];
		for (const b of boxes) {
			const o = b.outs?.find((/** @type {any} */ o) => o.id === id);
			if (o) return [b.x + b.w, o.y];
		}
		throw new Error(`CircuitDiagram: unknown source ${id}`);
	}

	/** Polyline from a source to (dx, dy), turning at x = via. */
	function route(/** @type {string} */ src, /** @type {number} */ dx, /** @type {number} */ dy, /** @type {number | null | undefined} */ via) {
		const [sx, sy] = sourcePoint(src);
		if (Math.abs(sy - dy) < 0.5) return [[sx, sy], [dx, dy]];
		const mx = via ?? (sx + dx) / 2;
		return [[sx, sy], [mx, sy], [mx, dy], [dx, dy]];
	}

	const wires = $derived.by(() => {
		/** @type {{ src: string, pts: number[][] }[]} */
		const list = [];
		for (const g of circuit.gates) {
			const pins = inputPinOffsets(g.in.length);
			g.in.forEach((/** @type {string} */ s, /** @type {number} */ i) =>
				list.push({ src: s, pts: route(s, g.x + PIN_IN_X, g.y + pins[i], g.via?.[i]) })
			);
		}
		for (const b of boxes) for (const i of b.ins ?? []) if (i.from) list.push({ src: i.from, pts: route(i.from, b.x, i.y, i.via) });
		for (const o of circuit.outputs) list.push({ src: o.from, pts: route(o.from, o.x - 8, o.y, o.via) });
		return list;
	});

	const dots = $derived.by(() => {
		/** @type {number[][]} */
		const out = [];
		const near = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) < 0.5;
		for (const src of new Set(wires.map((w) => w.src))) {
			const group = wires.filter((w) => w.src === src);
			const segs = group.flatMap((w) => w.pts.slice(1).map((p, i) => [...w.pts[i], ...p]));
			const seen = new Set();
			for (const [px, py] of group.flatMap((w) => w.pts)) {
				if (seen.has(`${px},${py}`)) continue;
				seen.add(`${px},${py}`);
				const dirs = new Set();
				for (const [x1, y1, x2, y2] of segs) {
					const on =
						(near(x1, x2) && near(px, x1) && py >= Math.min(y1, y2) - 0.5 && py <= Math.max(y1, y2) + 0.5) ||
						(near(y1, y2) && near(py, y1) && px >= Math.min(x1, x2) - 0.5 && px <= Math.max(x1, x2) + 0.5);
					if (!on) continue;
					for (const [ex, ey] of [[x1, y1], [x2, y2]]) {
						if (near(ex, px) && near(ey, py)) continue;
						dirs.add(near(ex, px) ? (ey > py ? 'd' : 'u') : ex > px ? 'r' : 'l');
					}
				}
				if (dirs.size >= 3) out.push([px, py]);
			}
		}
		return out;
	});

	const isVar = (/** @type {string} */ s) => /^~?[A-Za-z][₀-₉]?$/.test(s);
	const path = (/** @type {number[][]} */ pts) => 'M ' + pts.map((p) => p.join(' ')).join(' L ');
</script>

<Figure {alt} {caption} width={width ?? circuit.width}>
	<svg viewBox="0 0 {circuit.width} {circuit.height}">
		{#each wires as w}
			<path d={path(w.pts)} fill="none" stroke={COLD} stroke-width="2.5" />
		{/each}
		{#each circuit.wires ?? [] as w}
			<path d={w.d} fill="none" stroke={COLD} stroke-width="2.5" />
		{/each}
		{#each [...dots, ...(circuit.dots ?? [])] as [x, y]}
			<circle cx={x} cy={y} r="3.5" fill={COLD} stroke="none" />
		{/each}
		{#each circuit.gates as g}
			<GateShape type={g.type} x={g.x} y={g.y} inputs={g.in.length} label={g.label ?? ''} />
		{/each}
		{#each boxes as b}
			<rect x={b.x} y={b.y} width={b.w} height={b.h} rx="4" fill="#fff" class="ink" />
			{#if b.label}<text x={b.x + b.w / 2} y={b.y + b.h / 2 + 5} text-anchor="middle" class="small muted">{b.label}</text>{/if}
			{#each b.ins ?? [] as i}
				<text x={b.x + 7} y={i.y + 5} class:var={isVar(i.label)}><Rich text={i.label} /></text>
			{/each}
			{#each b.outs ?? [] as o}
				<text x={b.x + b.w - 7} y={o.y + 5} text-anchor="end" class:var={isVar(o.label)}><Rich text={o.label} /></text>
			{/each}
		{/each}
		{#each circuit.inputs as inp}
			<circle cx={inp.x + 16} cy={inp.y} r="3.5" fill="#fff" stroke="#2b3445" stroke-width="1.5" />
			<text x={inp.x + 8} y={inp.y + 5} text-anchor="end" class:var={isVar(inp.label ?? inp.id)}><Rich text={inp.label ?? inp.id} /></text>
		{/each}
		{#each circuit.outputs as o}
			<circle cx={o.x - 8} cy={o.y} r="3.5" fill="#fff" stroke="#2b3445" stroke-width="1.5" />
			<text x={o.x} y={o.y + 5} class:var={isVar(o.label ?? o.id)}><Rich text={o.label ?? o.id} /></text>
		{/each}
		{#each circuit.notes ?? [] as n}
			<text x={n.x} y={n.y} text-anchor={n.anchor ?? 'middle'} class={n.cls ?? 'small blue'}><Rich text={n.text} /></text>
		{/each}
	</svg>
</Figure>
