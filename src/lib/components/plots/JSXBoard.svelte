<!--
	@component
	A JSXGraph drawing board (https://jsxgraph.org) — the base for interactive geometry and graphs.
	JSXGraph only runs in the browser, so it is loaded after the page mounts.

	Pass a `setup` function that draws on the board:

	<JSXBoard bbox={[-1, 5, 5, -1]} setup={(board) => {
		const p = board.create('point', [1, 1], { name: 'P' });
		board.create('functiongraph', [(x) => x * x]);
	}} />

	`setup` may return a function; it is called once after setup and again every time `deps` changes
	(handy for redrawing when a Svelte slider changes). Alternatively use
	`bind:board` and call `board.update()` yourself.

	Docs: https://jsxgraph.org/docs/  Examples: https://jsxgraph.org/share/
-->
<script>
	import { onMount } from 'svelte';
	// jsxgraph does not export its stylesheet, so it is imported by path
	import '/node_modules/jsxgraph/distrib/jsxgraph.css';
	import { colors } from './palette.js';
	import { getLessonContext, inExercise } from '../lesson/context.js';

	let {
		bbox = [-5, 5, 5, -5],
		height = 340,
		axis = true,
		grid = false,
		keepAspectRatio = false,
		setup = undefined,
		deps = undefined,
		caption = undefined,
		board = $bindable(),
		attributes = {},
		children = undefined
	} = $props();

	/** @type {HTMLDivElement} */
	let container;
	/** @type {(() => void) | void} */
	let onChange;

	// On the review page only the exercise is shown, so lesson figures outside it are not drawn.
	const hidden = !!getLessonContext()?.review && !inExercise();

	onMount(() => {
		if (hidden) return;
		let destroyed = false;
		/** @type {any} */
		let JXG;
		import('jsxgraph').then((mod) => {
			if (destroyed) return;
			JXG = mod.default;
			applyTheme(JXG);
			board = JXG.JSXGraph.initBoard(container, {
				boundingbox: bbox,
				axis,
				grid,
				keepAspectRatio,
				showCopyright: false,
				showNavigation: false,
				pan: { enabled: false },
				zoom: { enabled: false },
				...attributes
			});
			onChange = setup?.(board, JXG);
			onChange?.(); // first pass, so demos need no separate initial draw
			board.update();
		});
		return () => {
			destroyed = true;
			if (board && JXG) JXG.JSXGraph.freeBoard(board);
		};
	});

	// Re-run the update function whenever `deps` changes.
	$effect(() => {
		JSON.stringify(deps); // track deeply
		if (board) {
			onChange?.();
			board.update();
		}
	});

	// Changing `bbox` after creation rescales the visible area.
	$effect(() => {
		const box = bbox;
		if (board && JSON.stringify(board.getBoundingBox()) !== JSON.stringify(box)) board.setBoundingBox(box, keepAspectRatio);
	});

	let themed = false;
	/** Light, calm defaults for all JSXGraph elements. @param {any} JXG */
	function applyTheme(JXG) {
		if (themed) return;
		themed = true;
		const o = JXG.Options;
		o.text.fontSize = 14;
		o.text.cssDefaultStyle = 'font-family: var(--font-ui);';
		o.point.fillColor = colors.blue;
		o.point.strokeColor = colors.blue;
		o.point.size = 3;
		o.line.strokeColor = colors.ink;
		o.curve.strokeWidth = 2.5;
		o.functiongraph = { ...(o.functiongraph ?? {}), strokeColor: colors.blue, strokeWidth: 2.5 };
		o.axis.strokeColor = '#9aa3b2';
		o.axis.ticks.strokeColor = '#c9cfd8';
		o.axis.ticks.label = { ...(o.axis.ticks.label ?? {}), fontSize: 12, strokeColor: '#6b7280' };
		o.grid = { ...(o.grid ?? {}), strokeColor: '#e3e7ee' };
	}
</script>

{#if !hidden}
<figure class="plot">
	<div bind:this={container} class="jxgbox board" style:height="{height}px"></div>
	{#if children}<div class="controls">{@render children()}</div>{/if}
	{#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>
{/if}

<style>
	.plot {
		margin: 1.5rem 0;
		padding: 0.6rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
	}
	.board {
		width: 100%;
		border: none;
		border-radius: 8px;
		background: #fff;
	}
	.controls {
		padding: 0.5rem 0.4rem 0.2rem;
		font-family: var(--font-ui);
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
