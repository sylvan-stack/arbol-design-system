<script lang="ts">
  import { onMount } from 'svelte';
  import { mountProfileNavigation } from '../components/browser-profile-navigation.mjs';
  import '../components/browser-profile-navigation.css';
  import BrowserWindow from '../components/BrowserWindow.svelte';
  import type { BrowserControlAction, BrowserControlState } from '../sections/browser-control';

  type Tab = { id: number; site: string; note: string; past?: string[]; future?: string[] };
  type Profile = { id: string; name: string; selected: number | null; tabs: Tab[]; home?: string; workspaceAccount?: string; unavailable?: true };
  type Request = { type: string; value?: string | number; profile: string; tab: number | null };
  const browserIcon = new URL('../assets/ArbolBrowser.png', import.meta.url).href;
  let { presentation = 'preview', foreground = false }: {
    presentation?: 'preview' | 'signed' | 'starting'; foreground?: boolean;
  } = $props();

  let frame = $state<HTMLDivElement>();
  let browserWindow = $state<HTMLElement>();
  let fixture = $state<HTMLElement>();
  let profiles = $state<Profile[]>([
    { id: 'default', name: 'Default', selected: 1, tabs: [{ id: 1, site: 'library.example', note: '' }] },
    { id: 'studio', name: 'Studio account', selected: 2, workspaceAccount: 'Studio', tabs: [
      { id: 2, site: 'workspace.example', note: 'A draft in Studio' },
      { id: 3, site: 'support.example', note: '' },
    ] },
    { id: 'personal', name: 'Personal account', selected: 4, workspaceAccount: 'Personal', tabs: [
      { id: 4, site: 'workspace.example', note: 'A separate personal draft' },
    ] },
    { id: 'empty', name: 'Research', selected: null, tabs: [] },
    { id: 'usage', name: 'Usage plan', selected: null, tabs: [], home: 'usage.example' },
    { id: 'archive', name: 'Archive', selected: null, tabs: [], unavailable: true },
  ]);
  let selected = $state('studio');
  let opening = $state<string>();
  const openedProfiles = new Set(['studio', 'default']);
  let openTimer: ReturnType<typeof setTimeout> | undefined;
  let requested = $state('studio');
  let profileStatus = $state('');
  let active = $derived(profiles.find(profile => profile.id === selected)!);
  let tab = $derived(active.tabs.find(item => item.id === active.selected));
  let destination = $derived(profiles.find(profile => profile.id === requested));
  let nextTab = 4;
  let revision = 0;

  onMount(() => {
    if (foreground) browserWindow?.focus({ preventScroll: true });
    if (presentation === 'signed') return () => clearTimeout(openTimer);
    if (presentation !== 'preview' || !frame || !fixture) return;
    const navigation = mountProfileNavigation(frame, { onAction });
    navigation.page.append(fixture);
    function publish() {
      navigation.update({ revision: ++revision, profile: active.id, tab: active.selected, profiles });
    }
    function newTab(site = '') {
      const tab = { id: ++nextTab, site, note: '' };
      active.tabs.push(tab);
      active.selected = tab.id;
    }
    function onAction(request: Request) {
      if (request.profile !== active.id || request.tab !== active.selected)
        return { error: 'The active profile or tab changed. Try again.' };
      switch (request.type) {
        case 'select-profile':
          selectProfile(profiles.find(profile => profile.id === request.value));
          break;
        case 'select-tab':
          if (active.tabs.some(tab => tab.id === request.value)) active.selected = Number(request.value);
          break;
        case 'new-tab': newTab(); break;
        case 'close-tab':
          active.tabs = active.tabs.filter(tab => tab.id !== request.value);
          if (active.selected === request.value) active.selected = active.tabs[0]?.id ?? null;
          break;
        case 'navigate': {
          let address;
          try { address = new URL(String(request.value)); }
          catch { return { error: 'Enter an HTTP or HTTPS address.' }; }
          if (!['https:', 'http:'].includes(address.protocol)) return { error: 'Enter an HTTP or HTTPS address.' };
          if (tab) { tab.site = address.hostname; tab.note = ''; }
          else newTab(address.hostname);
          break;
        }
      }
      publish();
      return { ok: true };
    }
    publish();
  });

  const titles: Record<string, string> = {
    'library.example': 'Library',
    'workspace.example': 'Workspace',
    'support.example': 'Support center',
    'usage.example': 'Subscription usage',
  };
  function tabTitle(item: Tab) {
    return titles[item.site] ?? (item.site || 'New tab');
  }
  function openTab(site = '') {
    if (active.tabs.length >= 7) return;
    const id = ++nextTab;
    active.tabs.push({ id, site, note: '' });
    active.selected = id;
  }
  function selectProfile(profile: Profile | undefined) {
    if (!profile || profile.unavailable) return;
    selected = profile.id;
    profileStatus = '';
    if (!profile.tabs.length && profile.home) {
      const id = ++nextTab;
      profile.tabs.push({ id, site: profile.home, note: '' });
      profile.selected = id;
    }
  }
  function openProfile(profile: Profile, target?: number) {
    if (opening || profile.unavailable) return;
    if (profile.id === selected || openedProfiles.has(profile.id)) {
      if (target !== undefined) profile.selected = target;
      selectProfile(profile);
      return;
    }
    profileStatus = '';
    opening = profile.id;
    openTimer = setTimeout(() => {
      openedProfiles.add(profile.id);
      if (target !== undefined) profile.selected = target;
      selectProfile(profile);
      opening = undefined;
    }, 450);
  }
  function closeTab(id: number) {
    active.tabs = active.tabs.filter(item => item.id !== id);
    if (active.selected === id) active.selected = active.tabs[0]?.id ?? null;
  }
  function navigate(address: string) {
    const url = URL.parse(address);
    if (!url || !['https:', 'http:'].includes(url.protocol) || !url.hostname || url.username || url.password) {
      profileStatus = 'Enter an HTTP or HTTPS address.';
      return;
    }
    profileStatus = '';
    if (!tab) { openTab(url.hostname); return; }
    tab.past = [...(tab.past ?? []), tab.site];
    tab.future = [];
    tab.site = url.hostname;
    tab.note = '';
  }
  function moveHistory(direction: 'past' | 'future') {
    const site = tab?.[direction]?.pop();
    if (!tab || site === undefined) return;
    const other = direction === 'past' ? 'future' : 'past';
    tab[other] = [...(tab[other] ?? []), tab.site];
    tab.site = site;
    tab.note = '';
  }
  function reload() {
    if (tab) tab.note = '';
  }
  /** The signed window draws this state. Every tab is private and ready: control states are in Components/Browser Window. */
  const windowState = $derived<BrowserControlState>({
    tabs: active.tabs.map(item => ({ tab: String(item.id), generation: 1, controller: { kind: 'user' }, handoff: 'idle',
      inputReady: true, pageAvailability: 'ready', visibleTo: [] })),
    selected: String(active.selected ?? ''),
    attachments: [],
    connection: 'ready',
    titles: Object.fromEntries(active.tabs.map(item => [String(item.id), tabTitle(item)])),
    history: { back: !!tab?.past?.length, forward: !!tab?.future?.length },
    profiles: profiles.map(profile => ({ id: profile.id, name: profile.name, unavailable: profile.unavailable,
      tabs: profile.tabs.map(item => ({ tab: String(item.id), title: tabTitle(item) })) })),
    profile: selected,
    opening,
    profileMessage: profileStatus,
  });
  function windowAction({ method, params }: BrowserControlAction) {
    switch (method) {
      case 'open_profile': {
        const profile = profiles.find(entry => entry.id === params.profile);
        if (profile) openProfile(profile, params.tab === undefined ? undefined : Number(params.tab));
        break;
      }
      case 'select': active.selected = Number(params.tab); break;
      case 'new_tab': if (params.url) navigate(params.url); else openTab(); break;
      case 'close_tab': closeTab(Number(params.tab)); break;
      case 'user_navigate': navigate(params.url ?? ''); break;
      case 'back': moveHistory('past'); break;
      case 'forward': moveHistory('future'); break;
      case 'reload': reload(); break;
    }
  }

</script>

{#if presentation === 'starting'}
  <section class="profile-example" aria-label="Arbol Browser window" tabindex="-1" bind:this={browserWindow}>
    <header class="browser-title"><img src={browserIcon} alt="" width="28" height="28" /> Arbol Browser</header>
    <div class="signed-profiles">
      <label>Profile
        <select bind:value={requested}>
          {#each profiles as profile (profile.id)}
            <option value={profile.id} disabled={profile.unavailable}>{profile.name}</option>
          {/each}
        </select>
      </label>
      <button type="button" disabled={!destination || destination.unavailable || !!profileStatus}
        onclick={() => { if (destination) profileStatus = `Opening ${destination.name}…`; }}>Open Profile</button>
    </div>
    <div class="startup-status" role="status">{profileStatus || 'Opening the subscription profile…'}</div>
  </section>
{:else if presentation === 'signed'}
  <BrowserWindow state={windowState} onaction={windowAction} {foreground}>{@render page()}</BrowserWindow>
{:else}
  <div class="profile-example" bind:this={frame}></div>
  <section bind:this={fixture} hidden={!tab} aria-label="Fictional website">{@render page()}</section>
{/if}

{#snippet page()}
<div class="fictional-profile-page">
  {#if tab}
    <h2>{presentation === 'signed' ? tabTitle(tab) : tab.site || 'New tab'}</h2>
    {#if presentation === 'signed' && tab.site === 'workspace.example' && active.workspaceAccount}
      <p>Signed in as {active.workspaceAccount}</p>
    {/if}
    <label>Fictional page draft
      <textarea bind:value={tab.note} rows="3"></textarea>
    </label>
  {/if}
</div>
{/snippet}

<style>
  .profile-example { border: 1px solid var(--border); border-radius: var(--radius-md); }
  .browser-title {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    color: var(--text);
    border-bottom: 1px solid var(--border);
    font-weight: 600;
  }
  .fictional-profile-page { padding: 24px; }
  .startup-status { padding: 0 12px 14px; color: var(--text); }
  h2 { margin: 0 0 16px; font-size: 18px; }
  label { display: grid; max-width: 360px; gap: 6px; }
  textarea { padding: 8px; color: var(--text); background: var(--canvas); border: 1px solid var(--border); border-radius: var(--radius-md); }
  textarea:focus-visible { outline: 2px solid var(--focus); }
  .signed-profiles { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 12px; }
  button, select { padding: 6px 8px; color: var(--text); background: var(--canvas); border: 1px solid var(--border); border-radius: var(--radius-md); }
  :is(button, select):focus-visible { outline: 2px solid var(--focus); outline-offset: -2px; }
</style>
