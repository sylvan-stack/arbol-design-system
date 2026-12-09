<script lang="ts">
  import { untrack } from 'svelte';

  type Example = 'populated' | 'empty' | 'individual' | 'group-off' | 'group-on' | 'selection-mode' | 'unreadable';
  type Row = { child?: boolean; dimmed?: boolean; key?: string; detail?: string; selectable?: boolean };
  let { initial = 'populated', temporaryBuild = false }: { initial?: Example; temporaryBuild?: boolean } = $props();
  const tooltipID = $props.id();
  const modes = ['Off', 'Individual', 'On'] as const;
  const outlineKey = 'arbol_builds__temporary_outline';
  const promotionTestsKey = 'arbol_builds__limit_promotion_tests';
  const groups = [
    { id: 'builds', label: 'Builds', rules: [
      { key: outlineKey, label: 'Show temporary Build outline', enabled: true,
        detail: 'Outlines preview and candidate windows in orange.' },
      { key: promotionTestsKey, label: 'Keep stable promotion test-free by default', enabled: true,
        detail: 'Sets the default for arbol-builds promote. Off selects the candidate’s unit tests.' },
      { key: 'arbol_builds__require_stable_install_paths', label: 'Require stable installation locations', enabled: true,
        detail: 'Requires physical destinations in arbol-builds release and promote. Off allows supported aliases within the same managed area.' },
    ] },
  ] as const;
  type GroupID = (typeof groups)[number]['id'];
  type GroupMode = (typeof modes)[number];

  let groupModes = $state<Record<GroupID, GroupMode>>({ builds: 'Individual' });
  let rules = $state<Record<string, boolean>>({});
  let outlined = $derived(temporaryBuild && (groupModes.builds === 'Individual'
    ? rules[outlineKey] : groupModes.builds === 'On'));
  let flags = $state([
    { key: 'sample_compact_view', enabled: false },
    { key: 'sample_preview', enabled: true },
  ]);
  let selecting = $state(false);
  let selected = $state<string[]>([]);
  let selectedKeys = $derived(initial === 'unreadable' ? [] : [
    ...groups.flatMap(group => group.rules.map(rule => rule.key)),
    ...flags.map(flag => flag.key),
  ].filter(key => selected.includes(key)));

  function toggleSelection(key: string) {
    selecting = true;
    selected = selected.includes(key)
      ? selected.filter(selectedKey => selectedKey !== key)
      : [...selected, key];
  }

  function cancelSelection() {
    selecting = false;
    selected = [];
  }

  function setSelected(enabled: boolean) {
    for (const key of selectedKeys) {
      if (key in rules) rules[key] = enabled;
      const flag = flags.find(flag => flag.key === key);
      if (flag) flag.enabled = enabled;
    }
  }

  function copyCodes() {
    navigator.clipboard?.writeText(selectedKeys.join(',')).catch(() => {});
  }

  function reset(example: Example) {
    groupModes = { builds: example === 'group-off' ? 'Off' : example === 'group-on' ? 'On' : 'Individual' };
    rules = Object.fromEntries(groups.flatMap(group => group.rules.map(rule => [rule.key, rule.enabled])));
    if (['individual', 'group-off', 'group-on'].includes(example)) rules[promotionTestsKey] = false;
    flags = example === 'empty' ? [] : [
      { key: 'sample_compact_view', enabled: false },
      { key: 'sample_preview', enabled: true },
    ];
    selecting = example === 'selection-mode';
    selected = selecting ? [promotionTestsKey, 'sample_preview'] : [];
  }

  // The reset reads state it has just written, so only a new example may run it again.
  $effect(() => {
    const example = initial;
    untrack(() => reset(example));
  });

</script>

{#snippet flagRow(title: string, enabled: boolean, onclick: () => void, row: Row = {})}
  {@const descriptionID = tooltipID + '-description-' + row.key}
  {@const keyID = tooltipID + '-' + row.key}
  <div class="flag-line" class:child={row.child}>
  {#if selecting && row.selectable && row.key}
    <input type="checkbox" aria-label={title} checked={selected.includes(row.key)}
      onchange={() => toggleSelection(row.key!)} />
  {/if}
  <button type="button" class="flag-row" class:dimmed={row.dimmed}
    role="switch" aria-checked={enabled} aria-label={title}
    aria-describedby={row.key ? (row.detail ? descriptionID + ' ' + keyID : keyID) : undefined}
    onclick={(event) => event.metaKey && row.selectable && row.key ? toggleSelection(row.key) : onclick()}>
    <span class="flag-label" class:detailed={row.detail}>
      <span>{title}</span>
      {#if row.detail}
        <span id={descriptionID} class="flag-description">
          {row.detail}
        </span>
      {/if}
    </span>
    <span class="track" class:on={enabled} aria-hidden="true"><span></span></span>
    {#if row.key}<span id={keyID} class="tooltip-text flag-key" role="tooltip">{row.key}</span>{/if}
  </button>
  </div>
{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<section class="flags-window" class:outlined
  onkeydown={(event) => { if (selecting && event.key === 'Escape') cancelSelection(); }}>
  <header>
    <span class="window-controls" aria-hidden="true"><i></i><i></i><i></i></span>
    <h2>Arbol Flags</h2>
  </header>
  {#if initial === 'unreadable'}
    <p role="alert">Could not read the flag profile.</p>
  {/if}
  <div class="rows">
    {#if initial !== 'unreadable'}
      {#each groups as group (group.id)}
        <div class="flag-row group">
          <span>{group.label}</span>
          <div class="group-mode" role="radiogroup" aria-label={group.label}>
            {#each modes as mode (mode)}
              <label class="segment">
                <input type="radio" name={tooltipID + '-' + group.id} value={mode} bind:group={groupModes[group.id]} />
                <span>{mode}</span>
              </label>
            {/each}
          </div>
        </div>
        {#each group.rules as rule (rule.key)}
          {@render flagRow(rule.label, rules[rule.key], () => rules[rule.key] = !rules[rule.key], {
            child: true, dimmed: groupModes[group.id] === 'Off', key: rule.key, detail: rule.detail,
            selectable: true,
          })}
        {/each}
      {/each}
    {/if}
    {#if initial !== 'unreadable'}
      {#each flags as flag (flag.key)}
        {@render flagRow(flag.key, flag.enabled, () => flag.enabled = !flag.enabled, {
          key: flag.key, selectable: true,
        })}
      {/each}
    {/if}
  </div>
  {#if selecting}
    <footer class="selection-bar">
      <button type="button" aria-keyshortcuts="Escape" onclick={cancelSelection}>Cancel</button>
      <span class="selection-spacer"></span>
      <button type="button" disabled={!selectedKeys.length} title="Copies the selected flag codes, separated by commas."
        onclick={copyCodes}>Copy Codes</button>
      <button type="button" disabled={!selectedKeys.length} onclick={() => setSelected(false)}>Disable Selected</button>
      <button type="button" disabled={!selectedKeys.length} onclick={() => setSelected(true)}>Enable Selected</button>
    </footer>
  {/if}
</section>

<style>
  .flags-window {
    inline-size: min(100%, 520px);
    min-block-size: 180px;
    background: var(--canvas);
    color: var(--text);
  }
  .flags-window.outlined { outline: 3px solid var(--temporary-build); outline-offset: -3px; }
  header {
    display: grid;
    place-items: center;
    min-block-size: 40px;
    position: relative;
  }
  h2 { font-size: 14px; font-weight: 600; margin: 0; }
  .window-controls { position: absolute; inset-inline-start: 14px; display: flex; gap: 7px; }
  .window-controls i { inline-size: 10px; block-size: 10px; border-radius: 50%; background: #ff5f57; }
  .window-controls i:nth-child(2) { background: #febc2e; }
  .window-controls i:nth-child(3) { background: #28c840; }
  .rows { display: grid; gap: 4px; padding: 8px 20px; }
  .flag-line { display: flex; align-items: center; gap: 8px; }
  .flag-line > .flag-row { flex: 1; min-inline-size: 0; }
  .flag-row {
    min-block-size: 34px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border: 0;
    background: transparent;
    color: inherit;
    text-align: start;
    font: inherit;
    padding: 0;
    cursor: pointer;
    position: relative;
  }
  .flag-row:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 4px; }
  .group { cursor: default; font-weight: 600; }
  input[type='checkbox'] { margin: 0; accent-color: var(--accent); }
  .group-mode {
    display: flex;
    padding: 2px;
    border-radius: 6px;
    background: color-mix(in srgb, var(--text) 10%, var(--canvas));
    font-size: 12px;
    font-weight: 400;
  }
  .segment { position: relative; cursor: pointer; }
  .segment input { position: absolute; opacity: 0; }
  .segment span { display: block; padding: 2px 9px; border-radius: 4px; }
  .segment input:checked + span { background: var(--canvas); box-shadow: 0 1px 3px #0002; }
  .segment input:focus-visible + span { outline: 2px solid var(--accent); }
  .child { padding-inline-start: 17px; }
  .flag-label { display: grid; gap: 3px; }
  .flag-label.detailed { padding-block: 5px; }
  .flag-description { color: var(--muted); font: 11px/15px system-ui, sans-serif; }
  .dimmed { color: var(--muted); }
  .dimmed .track { opacity: 0.6; }
  .dimmed .track.on { background: var(--muted); }
  .track {
    display: flex;
    align-items: center;
    flex: 0 0 38px;
    min-block-size: 22px;
    border-radius: 999px;
    padding: 0 3px;
    background: var(--muted);
    box-sizing: border-box;
  }
  .track span { block-size: 16px; inline-size: 16px; border-radius: 50%; background: #fff; }
  .track.on { background: #2eae52; justify-content: flex-end; }
  .flag-key {
    left: auto;
    inset-inline-start: 0;
    pointer-events: none;
    box-sizing: border-box;
    min-width: 0;
    inline-size: max-content;
    max-inline-size: 100%;
    overflow-wrap: anywhere;
    border-radius: 6px;
    padding: 4px 9px;
    font: 11px/16px monospace;
  }
  .flag-key::after {
    content: '';
    position: absolute;
    top: 100%;
    inset-inline-start: 12px;
    border-inline: 5px solid transparent;
    border-top: 5px solid var(--text);
  }
  .flag-row:hover .flag-key,
  .rows:not(:has([role='switch']:hover)) .flag-row:focus-visible .flag-key { display: block; }
  [role="alert"] { margin: 8px 20px; }
  .selection-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    min-block-size: 48px;
    padding: 0 20px;
    border-top: 1px solid var(--border);
  }
  .selection-spacer { flex: 1; }
  .selection-bar button {
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 3px 10px;
    background: var(--canvas);
    color: inherit;
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }
  .selection-bar button:disabled { opacity: 0.5; cursor: default; }
  .selection-bar button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
</style>
