<script lang="ts">
  import { untrack } from 'svelte';
  import BrowserWindow from '../components/BrowserWindow.svelte';
  import Button from '../components/Button.svelte';
  import { browserTabLimit, type BrowserControlState, type BrowserControlAction, type BrowserProfileCard, type BrowserTab } from '../sections/browser-control';
  type Variant = 'private' | 'shared' | 'agent' | 'taking' | 'unresponsive' | 'crashed' | 'unavailable' | 'no-agents' | 'busy' | 'error'
    | 'loading' | 'empty' | 'concurrent' | 'long-label' | 'selecting' | 'opening-profile' | 'profile-failed' | 'seven-tabs'
    | 'long-title' | 'agent-crashed' | 'host-lost' | 'many-profiles';
  let { variant = 'private' }: { variant?: Variant } = $props();
  const pageTitles = ['Workspace', 'Support center', 'Library', 'Subscription usage', 'Release notes', 'Team calendar', 'Reading list'];
  const fresh = (tab: string): BrowserTab => ({ tab, generation: 1, controller: { kind: 'user' }, handoff: 'idle', inputReady: true, pageAvailability: 'ready', visibleTo: [] });
  function example(): BrowserControlState {
    const attachments = [{ id: 'example-agent', label: 'Example agent' }, { id: 'example-observer', label: 'Example observer' }];
    const agent = { kind: 'agent' as const, client: attachments[0].id, label: attachments[0].label };
    const tab = fresh('example-tab-1');
    if (!['private', 'no-agents', 'opening-profile', 'profile-failed', 'seven-tabs', 'long-title', 'host-lost'].includes(variant)) tab.visibleTo = ['example-agent'];
    if (['agent', 'selecting', 'agent-crashed', 'many-profiles'].includes(variant)) tab.controller = agent;
    if (variant === 'long-label') tab.controller = { ...agent, label: 'Example agent with a long nonsecret display label for a narrow window' };
    if (['unresponsive', 'crashed', 'unavailable'].includes(variant)) { tab.pageAvailability = variant as BrowserTab['pageAvailability']; tab.inputReady = false; }
    if (variant === 'agent-crashed') { tab.pageAvailability = 'crashed'; tab.inputReady = false; }
    if (variant === 'taking') { tab.handoff = 'taking'; tab.pageAvailability = 'unavailable'; tab.inputReady = false; }
    const tabs = ['empty', 'loading'].includes(variant) ? [] : [tab];
    const titles: Record<string, string> = { 'example-tab-1': pageTitles[0], 'example-tab-2': pageTitles[1] };
    if (variant === 'concurrent') tabs.push({ ...fresh('example-tab-2'), controller: agent, visibleTo: ['example-agent'] });
    if (variant === 'selecting') tabs.push(fresh('example-tab-2'));
    if (variant === 'seven-tabs') for (let i = 2; i <= browserTabLimit; i++) { tabs.push(fresh(`example-tab-${i}`)); titles[`example-tab-${i}`] = pageTitles[i - 1]; }
    if (variant === 'long-title') titles['example-tab-1'] = 'Quarterly planning notes for the studio workspace and its shared calendars';
    const profiles: BrowserProfileCard[] = [
      { id: 'studio', name: 'Studio account', tabs: [] },
      { id: 'personal', name: 'Personal account', tabs: [{ tab: 'personal-tab-1',
        title: variant === 'long-title' ? 'A separate personal draft with a title too long for its card' : 'Workspace' }] },
      { id: 'usage', name: 'Usage plan', tabs: [] },
      { id: 'archive', name: 'Archive', unavailable: true, tabs: [] },
    ];
    if (variant === 'many-profiles') for (let i = 1; i <= 8; i++)
      profiles.splice(-1, 0, { id: `client-${i}`, name: `Client ${i}`, tabs: [{ tab: `client-${i}-tab`, title: pageTitles[i % pageTitles.length] }] });
    return { tabs, selected: tabs[0]?.tab ?? '', titles, attachments: variant === 'no-agents' ? [] : attachments,
      connection: variant === 'loading' ? 'loading' : variant === 'host-lost' ? 'unavailable' : 'ready',
      problem: variant === 'error' ? 'The request was refused. Read the current state before trying again.' :
        variant === 'host-lost' ? 'Browser state is unavailable. Close and reopen this window.' : '',
      profiles, profile: 'studio', opening: variant === 'opening-profile' ? 'usage' : undefined,
      profileMessage: variant === 'profile-failed' ? 'Could not load or change the Browser profiles.' : '' };
  }
  let model = $state<BrowserControlState>(untrack(example));
  let nativeBusy = $state(untrack(() => variant === 'busy'));
  let next = 2;
  let note = $state('A fictional unsaved note');
  let feedback = $state('');
  let recovering = $state(false);
  /** The tabs of the profiles that are open but not shown. */
  const parked: Record<string, Pick<BrowserControlState, 'tabs' | 'selected' | 'titles'>> = {};
  let openTimer: ReturnType<typeof setTimeout> | undefined;
  const current = $derived(model.tabs.find(tab => tab.tab === model.selected));
  function showProfile(id: string, tab?: string) {
    const cards = model.profiles ?? [];
    const from = cards.find(card => card.id === model.profile), target = cards.find(card => card.id === id);
    model.opening = undefined;
    if (!from || !target || from === target) return;
    parked[from.id] = { tabs: model.tabs, selected: model.selected, titles: model.titles };
    from.tabs = model.tabs.map(entry => ({ tab: entry.tab, title: model.titles?.[entry.tab] || 'New tab' }));
    const shown = parked[id] ?? { tabs: target.tabs.map(entry => fresh(entry.tab)), selected: target.tabs[0]?.tab ?? '',
      titles: Object.fromEntries(target.tabs.map(entry => [entry.tab, entry.title])) };
    model.tabs = shown.tabs; model.titles = shown.titles;
    model.selected = tab && shown.tabs.some(entry => entry.tab === tab) ? tab : shown.selected;
    model.profile = id; model.pending = false; model.selecting = false; model.profileMessage = ''; recovering = false;
  }
  function action({ method, params }: BrowserControlAction) {
    model.problem = ''; feedback = '';
    if (method === 'open_profile') {
      const id = params.profile;
      if (!id || model.opening) return;
      if (parked[id]) { showProfile(id, params.tab); return; }
      model.opening = id; model.profileMessage = '';
      openTimer = setTimeout(() => showProfile(id, params.tab), 450);
      return;
    }
    const target = model.tabs.find(tab => tab.tab === params.tab);
    if (target && method !== 'select' && params.controlGeneration !== target.generation) { model.problem = 'Control changed. Read the current state.'; return; }
    if (method === 'select' && target) { model.selected = target.tab; return; }
    if (method === 'new_tab') {
      if (model.tabs.length >= browserTabLimit) return;
      const tab = fresh(`example-created-${next++}`);
      model.tabs.push(tab); model.selected = tab.tab;
      if (params.url) model.titles = { ...model.titles, [tab.tab]: URL.parse(params.url)?.hostname || 'New tab' };
      return;
    }
    if (!target) return;
    if (method === 'close_tab') { model.tabs = model.tabs.filter(tab => tab.tab !== target.tab); model.selected = model.tabs[0]?.tab ?? ''; model.pending = false; recovering = false; return; }
    if (method === 'share' && params.client && target.controller.kind === 'user') { target.visibleTo = [...new Set([...target.visibleTo, params.client])]; return; }
    if (method === 'stop_sharing') {
      target.visibleTo = target.visibleTo.filter(id => id !== params.client);
      if (target.controller.kind !== 'agent' || target.controller.client !== params.client) return;
    }
    if (method === 'take' || method === 'stop_sharing') {
      target.generation++; target.controller = { kind: 'user' }; target.handoff = 'taking'; target.inputReady = false; target.pageAvailability = 'unavailable'; return;
    }
    if (method === 'return') {
      if (nativeBusy) { model.problem = 'Finish or cancel the interaction, then Return control. The owner and generation have not changed.'; return; }
      const client = model.attachments.find(entry => entry.id === params.client);
      if (!client || !target.visibleTo.includes(client.id)) return;
      target.generation++; target.controller = { kind: 'agent', client: client.id, label: client.label };
      feedback = 'Local preview: the agent needs a fresh snapshot before page input.'; return;
    }
    if (method === 'recover') {
      recovering = true;
      target.generation++; target.controller = { kind: 'user' }; target.inputReady = false;
      target.pageAvailability = 'unavailable'; model.pending = true; feedback = 'Local recovery pending. No interrupted action is replayed.'; return;
    }
    if (method === 'user_navigate' && params.url) model.titles = { ...model.titles, [target.tab]: URL.parse(params.url)?.hostname || 'New tab' };
    feedback = 'Local preview only: navigation and history do not contact a website.';
  }
  function completeLocalTransition() {
    if (!current) return;
    if (recovering) { note = ''; recovering = false; }
    current.handoff = 'idle'; current.inputReady = true; current.pageAvailability = 'ready'; model.pending = false;
    feedback = 'Local preview transition completed.';
  }
  $effect(() => () => clearTimeout(openTimer));
</script>

<section class="browser-preview" aria-label="Arbol Browser local design preview"
  oncopycapture={(event) => event.preventDefault()} oncutcapture={(event) => event.preventDefault()}>
  <p class="boundary">Local design preview · Fictional data. Native input exclusion, IPC authentication, page health and profile storage are supplied by the production host.</p>
  <BrowserWindow state={model} onaction={action} height={variant === 'many-profiles' ? 320 : 468}>
    <div class="page">
      {#if current}<h2>Fictional document</h2><p>The production page stays live in its own native view. This preview provides no native input gate.</p>
        <label>Example note <input bind:value={note} disabled={current.controller.kind !== 'user' || current.handoff !== 'idle' || !current.inputReady} /></label>
      {:else}<h2>No open tabs</h2><p>Use New tab when the browser is available.</p>{/if}
    </div>
  </BrowserWindow>
  <div class="preview-controls">
    {#if variant === 'selecting'}
      <Button label="Begin local selection" disabled={model.selecting || model.pending || current?.handoff !== 'idle'} onclick={() => { model.selecting = true; feedback = 'Local selection pending: every action aimed at a tab is fenced.'; }} />
      <Button label="Begin ordinary local pending" disabled={model.selecting || model.pending || current?.handoff !== 'idle'} onclick={() => { model.pending = true; feedback = 'Ordinary local pending: an eligible Take control and Close tab remain available.'; }} />
      {#if model.selecting}<Button label="Complete local selection" onclick={() => { model.selected = model.tabs[1]?.tab ?? model.selected; model.selecting = false; feedback = 'Local trusted selection synchronized.'; }} />{/if}
    {/if}
    {#if current?.handoff === 'taking' || model.pending}<Button label="Complete local transition" onclick={completeLocalTransition} />{/if}
    {#if nativeBusy}<Button label="Finish local interaction" onclick={() => (nativeBusy = false)} />{/if}
    {#if model.opening && variant === 'opening-profile'}<Button label="Complete local profile opening" onclick={() => showProfile(model.opening!)} />{/if}
    {#if model.connection !== 'ready'}<Button label="Reset local preview" onclick={() => { model = example(); model.connection = 'ready'; model.problem = ''; }} />{/if}
    {#if feedback}<p role="status">{feedback}</p>{/if}
  </div>
</section>

<style>
  .browser-preview { border: 1px solid var(--border); border-radius: var(--radius-md); overflow: hidden; background: var(--panel); color: var(--text); }
  .boundary { margin: 0; padding: 12px 16px; font-size: 12px; color: var(--muted); }
  .page { padding: 24px; }
  .page h2 { margin: 0 0 12px; font-size: 16px; }
  label { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  input { min-height: 30px; padding: 4px 7px; font: inherit; color: var(--text); background: var(--inset); border: 1px solid var(--border); border-radius: 6px; max-width: 100%; }
  input:focus-visible { outline: 2px solid var(--focus); outline-offset: -2px; }
  .preview-controls { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 16px; }
</style>
