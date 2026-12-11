<script>
	import LessonView from '#lib/components/layout/LessonView.svelte';
	import LessonSidebar from '#lib/components/layout/LessonSidebar.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>{data.lesson.title} · {data.module.title} · Math Refresh</title>
	<meta name="description" content={data.lesson.description} />
</svelte:head>

<div class="layout" style="--accent: {data.module.color}">
	<aside>
		<LessonSidebar module={data.module} current={data.lesson.path} />
	</aside>
	<!-- {#key} gives every lesson a fresh component, so exercise numbering restarts -->
	<div class="main">
		{#key data.lesson.path}
			<LessonView lesson={data.lesson} module={data.module} component={data.component} />
		{/key}
	</div>
</div>

<style>
	.layout {
		display: grid;
		grid-template-columns: 270px minmax(0, 1fr);
		gap: 3rem;
		max-width: 1200px;
		margin: 0 auto;
		padding: 2rem 1.5rem;
	}
	.main {
		min-width: 0;
	}
	aside {
		position: sticky;
		top: calc(var(--header-height) + 1.5rem);
		align-self: start;
		max-height: calc(100vh - var(--header-height) - 3rem);
		overflow-y: auto;
		padding-right: 0.5rem;
	}
	@media (max-width: 960px) {
		.layout {
			grid-template-columns: 1fr;
			gap: 1rem;
		}
		aside {
			position: static;
			max-height: none;
			order: 2;
			border-top: 1px solid var(--border);
			padding-top: 1.5rem;
		}
	}
</style>
