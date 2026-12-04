<script lang="ts">
  import Button from '../components/Button.svelte';
  import Switch from '../components/Switch.svelte';
  import TextField from '../components/TextField.svelte';
  import ConfirmAction from '../patterns/ConfirmAction.svelte';

  let { initial = 'populated' }: { initial?: 'populated' | 'empty' | 'unreadable' } = $props();
  const examples = () => [
    { key: 'sample_compact_view', enabled: false },
    { key: 'sample_preview', enabled: true },
  ];
  let flags = $state<{ key: string; enabled: boolean }[]>([]);
  let failed = $state(false);
  let draft = $state('');
  let removing = $state('');
  $effect(() => {
    flags = initial === 'populated' ? examples() : [];
    failed = initial === 'unreadable';
    draft = '';
    removing = '';
  });
  const validation = $derived(!draft ? '' : !/^[a-z][a-zA-Z0-9_-]{0,63}$/.test(draft)
    ? 'Start with a lowercase letter. Use up to 64 letters, digits, hyphens or underscores.'
    : flags.some(flag => flag.key === draft) ? 'This key already exists.' : '');

  function add(event: SubmitEvent) {
    event.preventDefault();
    if (!draft || validation) return;
    flags = [...flags, { key: draft, enabled: false }].sort((a, b) => a.key < b.key ? -1 : 1);
    draft = '';
  }
</script>

<section class="panel stack">
  <header class="row spread">
    <div><h2>Feature flags</h2><code>~/.arbol/appconfig/Arbol:Local:Features.json</code></div>
    <Button label="Reload" onclick={() => { if (failed) { flags = examples(); failed = false; } }} />
  </header>
  {#if failed}
    <p role="alert">Could not read the flag profile.</p>
  {:else}
    {#each flags as flag (flag.key)}
      <div class="row spread">
        <Switch label={flag.key} bind:checked={flag.enabled} />
        <Button label="Remove" title={'Remove ' + flag.key} onclick={() => removing = flag.key} />
      </div>
    {:else}
      <p>No flags yet. Add a key below to create your first flag.</p>
    {/each}
    <hr class="rule" />
    <form class="row" onsubmit={add}>
      <TextField label="New flag key" bind:value={draft} error={validation} />
      <Button type="submit" label="Add flag" disabled={!draft || !!validation} />
    </form>
    <p class="small muted">New flags start off. Changes save to the profile immediately.</p>
  {/if}
</section>
{#if removing}
  <ConfirmAction title="Remove flag?" description={'Remove ‘' + removing + '’ and its attributes from this profile?'}
    action="Remove" oncancel={() => removing = ''} onconfirm={() => {
      flags = flags.filter(flag => flag.key !== removing);
      removing = '';
    }} />
{/if}
