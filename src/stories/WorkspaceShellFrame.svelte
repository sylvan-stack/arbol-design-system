<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import WorkspaceShell from '../patterns/WorkspaceShell.svelte';

  let props: ComponentProps<typeof WorkspaceShell> = $props();
  // Local story state: choosing a Trunk changes only this preview.
  let selected = $state<string>();
  const trunkSelector = {
    load: async () => ['trivial', 'research'],
    select: async (trunk: string) => { selected = trunk; },
  };
</script>

<WorkspaceShell {...props} trunk={selected ?? props.trunk} trunkSelector={props.trunkSelector ?? trunkSelector} />
