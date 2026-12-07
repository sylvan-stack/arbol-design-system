<script lang="ts">
  import { onMount, tick, type Snippet } from 'svelte';
  import { browserControls, browserTabLimit, type BrowserControlState, type BrowserControlAction, type BrowserMethod, type BrowserProfileCard } from '../sections/browser-control';
  /** The signed Browser's window in the sidebar-cards layout. Controlled: it draws `state` and reports what the person asks for. */
  let { state: model, onaction, foreground = false, height = 468, children }: {
    state: BrowserControlState; onaction: (action: BrowserControlAction) => void;
    foreground?: boolean; height?: number; children?: Snippet;
  } = $props();
  const profileColors = ['#d7a479', '#dcb464', '#b8c56d', '#92c18d', '#70bdaf', '#7ac0d4',
    '#8caee5', '#9fa0e8', '#be9cdd', '#d59ac5', '#de92a3', '#de9c83'];
  /** The second to seventh tab. The first tab's marker takes its profile's colour. */
  const tabColors = ['#dcb464', '#92c18d', '#7ac0d4', '#9fa0e8', '#d59ac5', '#de9c83'];
  let root = $state<HTMLElement>();
  let address = $state('');
  let client = $state('');
  let confirmation = $state<{ tab: string; generation: number } | null>(null);
  let confirmRegion = $state<HTMLDivElement>();
  let recoverTrigger = $state<HTMLButtonElement>();
  const recipient = $derived(model.attachments.some(entry => entry.id === client) ? client : model.attachments[0]?.id ?? '');
  const controls = $derived(browserControls(model, recipient));
  const confirming = $derived(controls.offersRecovery && !!confirmation &&
    confirmation.tab === controls.tab?.tab && confirmation.generation === controls.tab?.generation);
  const cards = $derived<BrowserProfileCard[]>(model.profiles?.length ? model.profiles : [{ id: 'default', name: 'Default', tabs: [] }]);
  const current = $derived(model.profile ?? cards[0].id);
  const ownTabs = $derived(model.tabs.map(tab => ({ tab: tab.tab, title: model.titles?.[tab.tab] || 'New tab' })));
  const full = $derived(model.tabs.length >= browserTabLimit);
  /** The control that has keyboard focus, so that the window can tell when it leaves. */
  let held: EventTarget | null = null;
  /** The selected tab's title takes focus when the control that had it leaves the window, or New tab without a tab. */
  function keepFocus() {
    if (!(held instanceof Node) || held.isConnected) return;
    held = null;
    if (document.activeElement && document.activeElement !== document.body) return;
    (root?.querySelector<HTMLElement>('.tab-title[aria-current="page"]') ?? root?.querySelector<HTMLElement>('.rail-heading button'))?.focus();
  }
  onMount(() => {
    if (foreground) root?.focus({ preventScroll: true });
    if (!root) return;
    const section = root, watcher = new MutationObserver(keepFocus);
    const took = (event: FocusEvent) => { held = event.target; };
    // Focus that the person moves away stops counting once the control is seen to remain in the window.
    const gave = ({ target }: FocusEvent) => setTimeout(() => {
      if (held === target && target instanceof Node && target.isConnected && document.activeElement !== target) held = null;
    });
    section.addEventListener('focusin', took); section.addEventListener('focusout', gave);
    watcher.observe(section, { childList: true, subtree: true });
    return () => { watcher.disconnect(); section.removeEventListener('focusin', took); section.removeEventListener('focusout', gave); };
  });
  function act(method: BrowserMethod, extra: BrowserControlAction['params'] = {}) {
    if (model.selecting) return;
    const target = controls.tab;
    onaction({ method, params: ['new_tab', 'select'].includes(method) ? extra :
      { tab: target?.tab, controlGeneration: target?.generation, ...extra } });
  }
  function openProfile(card: BrowserProfileCard, tab?: string) {
    if (card.unavailable || model.opening) return;
    onaction({ method: 'open_profile', params: tab === undefined ? { profile: card.id } : { profile: card.id, tab } });
  }
  async function confirmRecovery() {
    if (!controls.tab) return;
    confirmation = { tab: controls.tab.tab, generation: controls.tab.generation };
    await tick(); confirmRegion?.querySelector('button')?.focus();
  }
  async function cancelRecovery() {
    confirmation = null; await tick(); recoverTrigger?.focus();
  }
  function navigate(event: SubmitEvent) {
    event.preventDefault();
    const draft = address.trim();
    if (!draft) return;
    const url = /^[a-z][a-z0-9+.-]*:/i.test(draft) ? draft : 'https://' + draft;
    if (!controls.tab) { if (controls.available) act('new_tab', { url }); }
    else if (controls.navigate) act('user_navigate', { url });
  }
</script>

<section class="browser-window" data-theme="redwood" aria-label="Arbol Browser window" tabindex="-1" bind:this={root} style:height="{height}px">
  <header class="toolbar" aria-label="Browser toolbar">
    <span class="window-controls" aria-hidden="true"><i></i><i></i><i></i></span>
    <div class="history">
      <button class="icon" type="button" aria-label="Back" title="Back" disabled={!controls.navigate || !model.history?.back} onclick={() => act('back')}><span aria-hidden="true">←</span></button>
      <button class="icon" type="button" aria-label="Forward" title="Forward" disabled={!controls.navigate || !model.history?.forward} onclick={() => act('forward')}><span aria-hidden="true">→</span></button>
      <button class="icon" type="button" aria-label="Reload" title="Reload" disabled={!controls.navigate} onclick={() => act('reload')}><span aria-hidden="true">↻</span></button>
    </div>
    <form class="address" onsubmit={navigate}>
      <input type="text" inputmode="url" aria-label="Address" placeholder="Enter address" autocomplete="off" spellcheck={false}
        bind:value={address} disabled={!controls.available || (!!controls.tab && !controls.navigate)} />
    </form>
  </header>
  <div class="body">
    <aside class="rail" aria-label="Browser navigation">
      <div class="cards">
        <div class="rail-heading">
          <strong>Profiles</strong>
          <button class="icon" type="button" aria-label="New tab" disabled={!controls.newTab}
            title={full ? 'Close a tab before opening an eighth tab in this profile' : 'New tab'} onclick={() => act('new_tab')}>+</button>
        </div>
        <nav aria-label="Browser profiles" aria-busy={model.opening !== undefined}>
          {#each cards as card, index (card.id)}
            {@const own = card.id === current}
            {@const name = card.unavailable ? card.name + ' (unavailable)' : card.name}
            {@const tabs = own ? ownTabs : card.tabs}
            <section class="profile-card" class:current={own} style:--profile-color={profileColors[index % profileColors.length]}>
              <button class="card-name" class:opening={card.id === model.opening} type="button" title={name}
                disabled={card.unavailable} aria-disabled={model.opening ? 'true' : undefined} aria-current={own ? 'true' : undefined}
                onclick={() => { if (!own) openProfile(card); }}><span>{name}</span></button>
              {#if card.id === model.opening}<p class="status opening-status" role="status">Opening profile…</p>{/if}
              {#if tabs.length}
                <div class="tabs" role="group" aria-label={'Open tabs in ' + card.name}>
                  {#each tabs as item, slot (item.tab)}
                    <div class="tab-row" style:--tab-color={slot ? tabColors[slot - 1] : undefined}>
                      <button class="tab-title" type="button" title={item.title} dir="auto"
                        aria-current={own && item.tab === model.selected ? 'page' : undefined}
                        aria-disabled={own && !controls.available ? 'true' : undefined}
                        onclick={() => {
                          if (!own) openProfile(card, item.tab);
                          else if (controls.available && item.tab !== model.selected) act('select', { tab: item.tab });
                        }}><span>{item.title}</span></button>
                      {#if own}
                        <button class="icon close" type="button" aria-label={'Close tab: ' + item.title} title="Close tab"
                          aria-disabled={controls.closeTab ? undefined : 'true'}
                          onclick={() => { if (controls.closeTab) act('close_tab', { tab: item.tab, controlGeneration: model.tabs.find(tab => tab.tab === item.tab)?.generation }); }}>×</button>
                      {/if}
                    </div>
                  {/each}
                </div>
              {/if}
            </section>
          {/each}
        </nav>
      </div>
      <div class="tab-state">
        <div class="facts" role="status" aria-live="polite">
          <strong>{#if controls.agentLabel}<span class="agent-label" dir="auto" title={controls.agentLabel}>{controls.agentLabel}</span>{' '}{/if}<span class="owner-text">{controls.owner}</span></strong>
          {#if controls.tab}<span class:warning={controls.warning}>{controls.availability}</span><span>{controls.input}</span>{/if}
          {#if controls.status}<span>{controls.status}</span>{/if}
        </div>
        {#if controls.offersTake}<button class="primary" type="button" disabled={!controls.take} onclick={() => act('take')}>Take control</button>{/if}
        {#if model.profileMessage}<p class="message" role="status">{model.profileMessage}</p>{/if}
        {#if model.problem}<p class="problem" role="alert">{model.problem}</p>{/if}
        {#if controls.actions}
          <details>
            <summary>Tab actions</summary>
            <div class="actions">
              {#if controls.offersSharing}
                <select aria-label="Agent" value={recipient} onchange={(event) => (client = event.currentTarget.value)} disabled={!controls.available}>
                  {#each model.attachments as entry (entry.id)}<option value={entry.id}>{entry.label}</option>{/each}
                </select>
                <button type="button" disabled={!controls.share} onclick={() => act('share', { client: recipient })}>Share</button>
                <button type="button" disabled={!controls.returnControl} onclick={() => act('return', { client: recipient })}>Return control</button>
              {/if}
              {#if controls.offersRecovery}<button type="button" bind:this={recoverTrigger} disabled={!controls.recover} onclick={confirmRecovery}>Recover page</button>{/if}
              {#each controls.tab?.visibleTo ?? [] as grant (grant)}
                <button type="button" disabled={!controls.available} onclick={() => act('stop_sharing', { client: grant })}>Stop sharing with {model.attachments.find(entry => entry.id === grant)?.label ?? 'disconnected agent'}</button>
              {/each}
              {#if confirming}
                <div bind:this={confirmRegion} class="recovery" role="group" aria-label="Confirm recovery">
                  <p>Recovery discards unsaved page state. Interrupted actions will not be replayed.</p>
                  <button type="button" onclick={cancelRecovery}>Keep page</button>
                  <button type="button" disabled={!controls.recover} onclick={() => { confirmation = null; act('recover'); }}>Recover and discard page state</button>
                </div>
              {/if}
            </div>
          </details>
        {/if}
      </div>
    </aside>
    <main class="page" aria-label="Fictional website">{@render children?.()}</main>
  </div>
</section>

<style>
  /* The window is denser than the Arbol workspaces and always drawn in Redwood with the system font. */
  .browser-window {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--canvas);
    color: var(--text);
    font: 13px -apple-system, BlinkMacSystemFont, sans-serif;
  }
  .toolbar {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: none;
    height: 48px;
    /* 14 + 58 + 10: the first 82 pixels belong to the window controls. */
    padding: 0 12px 0 14px;
    background: var(--panel);
    border-bottom: 1px solid var(--border);
  }
  .window-controls { display: flex; gap: 7px; width: 58px; flex: none; }
  .window-controls i { width: 12px; height: 12px; border-radius: 50%; background: var(--negative, #ff5f57); }
  .window-controls i:nth-child(2) { background: var(--warning, #febc2e); }
  .window-controls i:nth-child(3) { background: var(--positive, #28c840); }
  .history { display: flex; align-items: center; gap: 2px; }
  .address { flex: 1; min-width: 0; }
  .address input { width: 100%; height: 30px; }
  .body { display: grid; grid-template-columns: 216px minmax(0, 1fr); flex: 1; min-height: 0; }
  @container (max-width: 719px) { .body { grid-template-columns: 168px minmax(0, 1fr); } }
  .rail { display: flex; flex-direction: column; min-height: 0; background: var(--panel); border-right: 1px solid var(--border); }
  .cards { flex: 1; min-height: 0; padding: 8px; overflow-x: hidden; overflow-y: auto; }
  .page { min-width: 0; overflow: auto; background: var(--canvas); }
  .rail-heading, .tab-row { display: flex; align-items: center; justify-content: space-between; }
  .rail-heading { margin-bottom: 4px; padding-left: 7px; }
  nav { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
  button, input, select {
    border: 1px solid transparent;
    border-radius: 6px;
    background: transparent;
    color: inherit;
    padding: 4px 7px;
    font: inherit;
  }
  input, select { min-width: 0; border-color: var(--border); background: var(--inset); }
  button, summary { cursor: pointer; }
  button:hover:enabled:not([aria-disabled='true']), summary:hover { background: var(--inset); }
  button:disabled, button[aria-disabled='true'], input:disabled, select:disabled { opacity: .55; cursor: default; }
  :is(button, input, select, summary):focus-visible, .browser-window:focus-visible { outline: 2px solid var(--focus); outline-offset: -2px; }
  .icon { display: grid; place-items: center; width: 28px; height: 28px; flex: none; padding: 0; font-size: 17px; line-height: 1; }
  .close { width: 24px; height: 24px; font-size: 15px; }
  .profile-card {
    min-width: 0;
    padding: 3px;
    border: 1px solid color-mix(in srgb, var(--profile-color) 38%, var(--border));
    border-inline-start: 3px solid var(--profile-color);
    border-radius: 7px;
    background: color-mix(in srgb, var(--profile-color) 8%, var(--panel));
  }
  .profile-card.current { background: color-mix(in srgb, var(--profile-color) 17%, var(--panel)); }
  .card-name { display: flex; align-items: center; gap: 6px; width: 100%; min-width: 0; min-height: 30px; text-align: left; }
  .card-name::before { content: ''; width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--profile-color); }
  .card-name:is([aria-current='true'], .opening) { font-weight: 600; }
  .card-name.opening { background: var(--inset); opacity: 1; }
  .card-name span, .tab-title span { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .tabs { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; margin: 2px 0 3px 7px; padding-inline-start: 3px; }
  .tab-row { min-height: 28px; gap: 2px; border-radius: 6px; }
  .tab-row:has([aria-current='page']) { background: var(--inset); }
  .tab-title { display: flex; align-items: center; gap: 6px; flex: 1; min-width: 0; min-height: 28px; text-align: left; }
  .tab-title::before { content: ''; width: 4px; height: 12px; flex: none; border-radius: 2px; background: var(--tab-color, var(--profile-color)); }
  .tab-title[aria-current='page'] { box-shadow: inset 2px 0 var(--profile-color); }
  .tab-row:nth-child(even) .tab-title { background: color-mix(in srgb, var(--profile-color) 10%, var(--panel)); }
  .status { margin: 6px 4px; color: var(--muted); overflow-wrap: anywhere; }
  /* The state of the selected tab stays in view at the foot of the sidebar while the cards scroll. */
  .tab-state { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; flex: none; max-height: 60%; padding: 8px; overflow-y: auto; border-top: 1px solid var(--border); }
  .facts { display: flex; flex-wrap: wrap; gap: 2px 10px; margin: 0 4px; color: var(--muted); overflow-wrap: anywhere; }
  .facts strong { flex-basis: 100%; min-width: 0; color: var(--text); font-weight: 600; }
  /* An agent's label takes one line and ends in an ellipsis. The words after it stay whole, beside it or below it. */
  .agent-label { display: inline-block; max-width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; vertical-align: bottom; }
  .owner-text { white-space: nowrap; }
  .facts .warning { color: var(--warning); }
  .primary { width: 100%; min-height: 30px; background: var(--accent); color: var(--action-ink); font-weight: 600; }
  .primary:hover:enabled { background: var(--accent); filter: brightness(1.08); }
  /* On the accent the focus colour is too faint, so the ring of Take control stands outside it, on the panel. */
  .primary:focus-visible { outline-offset: 2px; }
  /* Messages stand below Take control, where their length cannot move the button. */
  .message { margin: 0 4px; color: var(--muted); overflow-wrap: anywhere; }
  .problem { margin: 0 4px; color: var(--failure); overflow-wrap: anywhere; }
  summary { border-radius: 6px; padding: 6px; }
  .actions { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; margin-top: 4px; }
  .actions button { text-align: left; }
  .recovery { display: grid; gap: 2px; margin-top: 4px; padding: 6px; border: 1px solid var(--border); border-radius: 6px; }
  .recovery p { margin: 0 0 4px; color: var(--muted); overflow-wrap: anywhere; }
  .opening-status { margin-inline-start: 16px; }
</style>
