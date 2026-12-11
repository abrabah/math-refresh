<!--
	@component
	Static Euler diagram for P → Q: the region "it rained" drawn inside "the ground is wet", with
	three sample days showing what can and can't be concluded. Used in the implication lesson.
-->
<script>
	import { Figure } from '#components';
</script>

<Figure
	alt="A large oval labelled Q: the ground is wet, containing a smaller circle labelled P: it rained. One day sits inside the rain circle. A second day, marked sprinkler, is inside the wet oval but outside the rain circle. A third day, marked dry ground, is outside the oval, and so outside the rain circle too."
	caption="If P then Q puts P inside Q. A wet day can sit outside P (the sprinkler); a dry day can't sit inside it."
	width={460}
>
	<svg viewBox="0 0 460 230">
		<rect x="1" y="1" width="458" height="228" rx="6" fill="none" class="muted" stroke-width="1.5" />
		<ellipse cx="200" cy="118" rx="165" ry="92" class="fill-blue blue" />
		<circle cx="150" cy="122" r="52" class="fill-red red" />

		<text x="292" y="62" text-anchor="middle" class="blue"><tspan class="var">Q</tspan>: ground is wet</text>
		<text x="150" y="104" text-anchor="middle" class="red"><tspan class="var">P</tspan>: it rained</text>

		<!-- sample days -->
		<circle cx="150" cy="138" r="5" class="ink" />
		<text x="150" y="160" text-anchor="middle" class="small">rainy day</text>
		<circle cx="280" cy="138" r="5" class="ink" />
		<text x="280" y="160" text-anchor="middle" class="small">sprinkler</text>
		<circle cx="410" cy="190" r="5" class="ink" />
		<text x="410" y="214" text-anchor="middle" class="small">dry ground</text>
	</svg>
</Figure>
