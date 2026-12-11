<!--
	@component
	A static illustration: an inline SVG diagram with a caption, styled like the interactive plots.
	Use it for set-ups that are easier to see than to read: a box folded from a sheet, a ladder
	against a wall, a circuit, a tree diagram. Write the SVG in a small component in
	src/lib/demos/<module>/ and wrap it:

	<Figure caption="Cut a square of side x from each corner, then fold up the flaps." alt="…">
		<svg viewBox="0 0 400 200">…</svg>
	</Figure>

	Inside the SVG, these classes are available (see the styles below):
	  .var          on <text> or <tspan>: an italic serif variable name, like x in the maths ( 20 − 2<tspan class="var">x</tspan> )
	  text.small    smaller labels
	  .ink .muted .blue .red .green .orange .purple .gold   stroke/fill colours from the palette
	  .fill-blue .fill-red .fill-green .fill-orange .fill-purple .fill-gold   soft fills
	  .dash         dashed stroke (fold lines, hidden edges, construction lines)
	Shapes are filled with ink by default (as in plain SVG): give outlines fill="none" or a fill-* class.
	Text is ink unless it has a colour class. Use Unicode for maths in labels: − × · ² ³ √ π θ ½.
	Arrowhead <marker> ids must be unique on the page (prefix them with the component name).

	Props:
	- caption   one line saying what to look at (optional)
	- alt       text description for screen readers (required)
	- width     maximum width in px (default 560); the figure scales down on narrow screens
-->
<script>
	let { caption = undefined, alt, width = 560, children } = $props();
</script>

<figure class="diagram">
	<div class="art" role="img" aria-label={alt} style:max-width="{width}px">
		{@render children?.()}
	</div>
	{#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>

<style>
	.diagram {
		margin: 1.5rem 0;
		padding: 0.9rem 0.6rem 0.6rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
	}
	.art {
		margin: 0 auto;
	}
	/* Defaults are inherited from <svg>, so stroke/fill attributes on a shape still win. */
	.art :global(svg) {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
		fill: #2b3445;
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
		font-family: var(--font-ui);
		font-size: 15px;
	}
	.art :global(text) {
		stroke: none;
	}
	.art :global(text.var),
	.art :global(tspan.var) {
		/* not the font shorthand, so a font-weight attribute (bold vectors) still applies */
		font-style: italic;
		font-family: var(--font-body);
		font-size: 17px;
	}
	.art :global(text.small) {
		font-size: 12.5px;
	}
	.art :global(.dash) {
		stroke-dasharray: 6 5;
		stroke-width: 1.5;
	}
	.art :global(.ink) { stroke: #2b3445; }
	.art :global(.muted) { stroke: #8a94a6; }
	.art :global(.blue) { stroke: #3d7dd8; }
	.art :global(.red) { stroke: #e05d5d; }
	.art :global(.green) { stroke: #2a9d8f; }
	.art :global(.orange) { stroke: #f4a261; }
	.art :global(.purple) { stroke: #7b61c9; }
	.art :global(.gold) { stroke: #d4a017; }
	.art :global(text.blue) { fill: #3d7dd8; stroke: none; }
	.art :global(text.red) { fill: #e05d5d; stroke: none; }
	.art :global(text.green) { fill: #2a9d8f; stroke: none; }
	.art :global(text.purple) { fill: #7b61c9; stroke: none; }
	.art :global(text.orange) { fill: #c96f2d; stroke: none; }
	.art :global(text.gold) { fill: #a87c0a; stroke: none; }
	.art :global(text.muted) { fill: #6b7280; stroke: none; }
	.art :global(.fill-blue) { fill: rgba(61, 125, 216, 0.14); }
	.art :global(.fill-red) { fill: rgba(224, 93, 93, 0.16); }
	.art :global(.fill-green) { fill: rgba(42, 157, 143, 0.16); }
	.art :global(.fill-orange) { fill: rgba(244, 162, 97, 0.2); }
	.art :global(.fill-purple) { fill: rgba(123, 97, 201, 0.14); }
	.art :global(.fill-gold) { fill: rgba(212, 160, 23, 0.18); }
	figcaption {
		margin-top: 0.5rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
