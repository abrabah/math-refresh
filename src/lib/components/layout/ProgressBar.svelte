<!-- @component A thin progress bar. `value` is between 0 and 1. -->
<script>
	let { value = 0, color = 'var(--accent)', height = 6 } = $props();
</script>

<div class="bar" style:height="{height}px" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin="0" aria-valuemax="100">
	<div class="fill" style:width="{Math.round(value * 100)}%" style:background={color}></div>
</div>

<style>
	.bar {
		width: 100%;
		background: var(--bg-muted);
		border-radius: 999px;
		overflow: hidden;
	}
	.fill {
		height: 100%;
		border-radius: 999px;
		transition: width 0.4s ease;
	}
</style>
