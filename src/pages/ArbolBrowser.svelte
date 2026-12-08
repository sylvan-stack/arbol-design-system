<script lang="ts">
  import { untrack } from 'svelte';
  import BrowserWindow from '../components/BrowserWindow.svelte';
  import Button from '../components/Button.svelte';
  import { browserTabLimit, type BrowserControlState, type BrowserControlAction, type BrowserProfileCard, type BrowserTab } from '../sections/browser-control';
  type Variant = 'ready' | 'selecting' | 'unresponsive' | 'crashed' | 'unavailable' | 'error' | 'loading' | 'empty'
    | 'agent' | 'elsewhere' | 'long-name' | 'closing' | 'opening-profile' | 'profile-failed' | 'seven-tabs' | 'long-title' | 'host-lost' | 'many-profiles';
  let { variant = 'ready' }: { variant?: Variant } = $props();
  const pageTitles = ['Workspace', 'Support center', 'Library', 'Subscription usage', 'Release notes', 'Team calendar', 'Reading list'];
  const agent = 'Example agent';
  const longName = 'Example agent with a long nonsecret display label for a narrow window';
  const fresh = (tab: string, agents: string[] = [], closing?: string): BrowserTab => ({ tab, inputReady: true, pageAvailability: 'ready', agents, closing });
  function example(): BrowserControlState {
    const tab = fresh('example-tab-1');
    if (['unresponsive', 'crashed', 'unavailable'].includes(variant)) { tab.pageAvailability = variant as BrowserTab['pageAvailability']; tab.inputReady = false; }
    const tabs = ['empty', 'loading'].includes(variant) ? [] : [tab];
    const titles: Record<string, string> = { 'example-tab-1': pageTitles[0], 'example-tab-2': pageTitles[1] };
    if (['agent', 'crashed', 'closing'].includes(variant)) tab.agents = [agent];
    if (variant === 'long-name') tab.agents = [longName, 'Example observer'];
    if (variant === 'many-profiles') tab.agents = [longName];
    if (['closing', 'many-profiles'].includes(variant)) tab.closing = tab.agents?.[0];
    if (['selecting', 'agent', 'long-name', 'closing'].includes(variant)) tabs.push(fresh('example-tab-2'));
    if (variant === 'elsewhere') tabs.push(fresh('example-tab-2', [agent]));
    if (variant === 'seven-tabs') for (let i = 2; i <= browserTabLimit; i++) { tabs.push(fresh(`example-tab-${i}`)); titles[`example-tab-${i}`] = pageTitles[i - 1]; }
    if (variant === 'long-title') titles['example-tab-1'] = 'Quarterly planning notes for the studio workspace and its shared calendars';
    const profiles: BrowserProfileCard[] = [
      { id: 'studio', name: 'Studio account', tabs: [] },
      { id: 'personal', name: 'Personal account', tabs: [{ tab: 'personal-tab-1',
        agents: ['elsewhere', 'closing'].includes(variant) ? [agent] : [], closing: variant === 'closing' ? agent : undefined,
        title: variant === 'long-title' ? 'A separate personal draft with a title too long for its card' : 'Workspace' }] },
      { id: 'usage', name: 'Usage plan', tabs: [] },
      { id: 'archive', name: 'Archive', unavailable: true, tabs: [] },
    ];
    if (variant === 'many-profiles') for (let i = 1; i <= 8; i++)
      profiles.splice(-1, 0, { id: `client-${i}`, name: `Client ${i}`, tabs: [{ tab: `client-${i}-tab`, title: pageTitles[i % pageTitles.length] }] });
    return { tabs, selected: tabs[0]?.tab ?? '', titles,
      connection: variant === 'loading' ? 'loading' : variant === 'host-lost' ? 'unavailable' : 'ready',
      problem: variant === 'error' ? 'The request was refused. Read the current state before trying again.' :
        variant === 'host-lost' ? 'Browser state is unavailable. Close and reopen this window.' : '',
      profiles, profile: 'studio', opening: variant === 'opening-profile' ? 'usage' : undefined,
      profileMessage: variant === 'profile-failed' ? 'Could not load or change the Browser profiles.' : '' };
  }
  let model = $state<BrowserControlState>(untrack(example));
  let catalogueLoaded = $state(false);
  // The host can report a tab in a newly opened profile before the catalogue
  // supplies its label. Loading that label must not dismiss or reset a hint.
  const presented = $derived.by(() => {
    if (variant !== 'closing') return model;
    const profiles = model.profiles ?? [];
    return { ...model,
      profiles: profiles.filter(card => catalogueLoaded || card.id !== 'personal')
        .map(card => ({ ...card, instance: `sample-${card.id}`, tabs: [] })),
      profileTabs: profiles.filter(card => !card.unavailable && (card.id === model.profile || card.tabs.length))
        .map(card => ({ id: card.id, instance: `sample-${card.id}`, tabs: card.tabs })),
    };
  });
  let next = 2;
  let note = $state('A fictional unsaved note');
  let feedback = $state('');
  let recovering = $state(false);
  /** The tabs of the profiles that are open but not shown. */
  const parked: Record<string, Pick<BrowserControlState, 'tabs' | 'selected' | 'titles'>> = {};
  let openTimer: ReturnType<typeof setTimeout> | undefined;
  const current = $derived(model.tabs.find(tab => tab.tab === model.selected));
  /** Every tab that the window knows, in the selected profile and in the cards of the others. */
  const everyTab = () => [...model.tabs, ...(model.profiles ?? []).filter(card => card.id !== model.profile).flatMap(card => card.tabs)];
  const hinted = $derived(everyTab().some(tab => tab.closing));
  /** The local stand-in for the host's 10 seconds: every tab that an agent is about to close closes. */
  function passLocalHint() {
    model.tabs = model.tabs.filter(tab => !tab.closing);
    if (!model.tabs.some(tab => tab.tab === model.selected)) model.selected = model.tabs[0]?.tab ?? '';
    for (const card of model.profiles ?? []) card.tabs = card.tabs.filter(tab => !tab.closing);
    feedback = 'Local preview: no one pressed Leave tab open, and the tabs closed.';
  }
  function reset() {
    for (const id in parked) delete parked[id];
    model = example(); model.connection = 'ready'; model.problem = ''; catalogueLoaded = false;
  }
  function showProfile(id: string, tab?: string) {
    const cards = model.profiles ?? [];
    const from = cards.find(card => card.id === model.profile), target = cards.find(card => card.id === id);
    model.opening = undefined;
    if (!from || !target || from === target) return;
    parked[from.id] = { tabs: model.tabs, selected: model.selected, titles: model.titles };
    from.tabs = model.tabs.map(entry => ({ tab: entry.tab, title: model.titles?.[entry.tab] || 'New tab', agents: entry.agents, closing: entry.closing }));
    const shown = parked[id] ?? { tabs: target.tabs.map(entry => fresh(entry.tab, entry.agents, entry.closing)), selected: target.tabs[0]?.tab ?? '',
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
    if (method === 'keep_tab') {
      const tabs = params.profile === model.profile ? model.tabs : model.profiles?.find(card => card.id === params.profile)?.tabs;
      const kept = tabs?.find(tab => tab.tab === params.tab);
      if (!kept?.closing) return;
      kept.closing = undefined;
      const parkedTab = params.profile && parked[params.profile]?.tabs.find(tab => tab.tab === params.tab);
      if (parkedTab) parkedTab.closing = undefined;
      feedback = 'Local preview: the tab stays open. In the production window no agent can close it afterwards.';
      return;
    }
    const target = model.tabs.find(tab => tab.tab === params.tab);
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
    if (method === 'recover') {
      recovering = true;
      target.inputReady = false; target.pageAvailability = 'unavailable'; model.pending = true;
      feedback = 'Local recovery pending. No interrupted action is replayed.'; return;
    }
    if (method === 'user_navigate' && params.url) model.titles = { ...model.titles, [target.tab]: URL.parse(params.url)?.hostname || 'New tab' };
    feedback = 'Local preview only: navigation and history do not contact a website.';
  }
  function completeLocalRequest() {
    if (!current) return;
    if (recovering) { note = ''; recovering = false; }
    current.inputReady = true; current.pageAvailability = 'ready'; model.pending = false;
    feedback = 'Local preview request completed.';
  }
  $effect(() => () => clearTimeout(openTimer));
</script>

<section class="browser-preview" aria-label="Arbol Browser local design preview"
  oncopycapture={(event) => event.preventDefault()} oncutcapture={(event) => event.preventDefault()}>
  <p class="boundary">Local design preview · Fictional data. The input block of a page that is not ready, IPC authentication, page health and profile storage are supplied by the production host.</p>
  <BrowserWindow state={presented} onaction={action} height={variant === 'many-profiles' ? 320 : variant === 'closing' ? 620 : 468}>
    <div class="page">
      {#if current}<h2>Fictional document</h2><p>The production page stays live in its own native view. This preview provides no native input gate.</p>
        <label>Example note <input bind:value={note} disabled={!current.inputReady} /></label>
      {:else}<h2>No open tabs</h2><p>Use New tab when the browser is available.</p>{/if}
    </div>
  </BrowserWindow>
  <div class="preview-controls">
    {#if variant === 'selecting'}
      <Button label="Begin local selection" disabled={model.selecting || model.pending} onclick={() => { model.selecting = true; feedback = 'Local selection pending: closing a tab and Recover page wait until it has finished.'; }} />
      <Button label="Begin ordinary local pending" disabled={model.selecting || model.pending} onclick={() => { model.pending = true; feedback = 'Ordinary local pending: Close tab remains available.'; }} />
      {#if model.selecting}<Button label="Complete local selection" onclick={() => { model.selected = model.tabs[1]?.tab ?? model.selected; model.selecting = false; feedback = 'Local trusted selection synchronized.'; }} />{/if}
    {/if}
    {#if variant === 'agent' && current}
      {#if current.agents?.length}<Button label="End local agent work" onclick={() => { current.agents = []; feedback = 'Local agent work ended. The production window keeps the sign for 30 seconds after the agent’s last call.'; }} />
      {:else}<Button label="Begin local agent work" onclick={() => { current.agents = [agent]; feedback = 'Local agent work began.'; }} />{/if}
    {/if}
    {#if model.pending}<Button label="Complete local request" onclick={completeLocalRequest} />{/if}
    {#if model.opening && variant === 'opening-profile'}<Button label="Complete local profile opening" onclick={() => showProfile(model.opening!)} />{/if}
    {#if variant === 'closing' && !catalogueLoaded}<Button label="Load profile names" onclick={() => { catalogueLoaded = true; }} />{/if}
    {#if variant === 'closing' && hinted}<Button label="Let the local 10 seconds pass" onclick={passLocalHint} />{/if}
    {#if model.connection !== 'ready' || (variant === 'closing' && !hinted)}<Button label="Reset local preview" onclick={reset} />{/if}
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
