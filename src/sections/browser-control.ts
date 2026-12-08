export type BrowserMethod = 'new_tab' | 'select' | 'recover' | 'close_tab' | 'keep_tab' | 'user_navigate' | 'back' | 'forward' | 'reload' | 'close_window' | 'open_profile';
export interface BrowserTab {
  tab: string;
  inputReady: boolean;
  pageAvailability: 'ready' | 'unresponsive' | 'crashed' | 'unavailable';
  /** The names of the agents at work in the tab, the one that began first in front. Without a name no agent is at work. */
  agents?: string[];
  /** The agent that asked first to close the tab. While it is named, the window shows the hint with Leave tab open. */
  closing?: string;
}
/** A tab in the card of a profile that is not selected: its title, the agents at work in it and the agent about to close it. */
export interface BrowserCardTab {
  tab: string;
  title: string;
  agents?: string[];
  closing?: string;
}
/** One card of the profile sidebar. `tabs` holds the tabs of a profile that is not selected. */
export interface BrowserProfileCard {
  id: string;
  instance?: string;
  name: string;
  unavailable?: boolean;
  tabs: BrowserCardTab[];
}
export interface BrowserControlState {
  /** The tabs of the selected profile. */
  tabs: BrowserTab[];
  selected: string;
  connection: 'loading' | 'ready' | 'unavailable';
  /** A request of the window is under way. */
  pending?: boolean;
  /** The person's own tab selection, new tab or tab close is under way. */
  selecting?: boolean;
  problem?: string;
  /** Page titles of the selected profile's tabs, by tab. A tab without one reads New tab. */
  titles?: Record<string, string>;
  /** History of the selected tab. */
  history?: { back: boolean; forward: boolean };
  /** Saved profile names in sidebar order; may arrive after live window state. */
  profiles?: BrowserProfileCard[];
  /** When supplied separately, these are the authoritative tab rows, even before a profile is in the catalogue. */
  profileTabs?: { id: string; instance: string; tabs: BrowserCardTab[] }[];
  /** The selected profile. */
  profile?: string;
  /** The profile whose session is starting. */
  opening?: string;
  /** Why a profile could not be opened or listed. */
  profileMessage?: string;
}
export interface BrowserControlAction {
  method: BrowserMethod;
  params: { tab?: string; url?: string; profile?: string };
}
function defaultProfileName(id: string): string {
  if (/^seqoya-[0-9a-f]{32}$/.test(id)) return `Seqoya · ${id.slice(-8)}`;
  return id.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

/** Never let a stale catalogue hide the Keep button on a live tab. Labels
 * belong to an incarnation; a reused profile ID must not inherit the old one. */
export function browserProfileCards(state: BrowserControlState): BrowserProfileCard[] {
  const live = new Map(state.profileTabs?.map(member => [member.id, member]));
  const cards = (state.profiles ?? []).map(card => {
    const member = live.get(card.id);
    if (!member) return state.profileTabs ? { ...card, tabs: [] } : card;
    live.delete(card.id);
    return { ...member, name: member.instance === card.instance ? card.name : defaultProfileName(member.id) };
  });
  for (const member of live.values()) cards.push({ ...member, name: defaultProfileName(member.id) });
  const id = state.profile ?? 'default';
  return cards.length ? cards : [{ id, name: defaultProfileName(id), tabs: [] }];
}

export const browserTabLimit = 7;
/** The sign that an agent is at work in a tab, in words. Nothing while no agent is at work. */
export function agentSign(agents: string[] = []) {
  if (!agents.length) return undefined;
  const words = agents.length === 1 ? 'is working in this tab' : `and ${agents.length - 1} more are working in this tab`;
  const text = `${agents[0]} ${words}`;
  return {
    /** The first agent's name. It is shown on one line and cut with an ellipsis when it does not fit. */
    name: agents[0],
    /** The words after the name. They are never cut. */
    words,
    /** The whole sentence. */
    text,
    /** The sentence and, below it, every name when several agents are at work. */
    tooltip: agents.length === 1 ? text : [text, ...agents].join('\n'),
  };
}
const availability = { ready: 'Page ready', unresponsive: 'Page unresponsive', crashed: 'Page crashed', unavailable: 'Page unavailable' } as const;
/** The hint before an agent closes a tab, in words. Nothing while no agent is about to close it. */
export function closingHint(agent?: string) {
  if (!agent) return undefined;
  const words = 'is about to close this tab', text = `${agent} ${words}`;
  return { name: agent, words, text, tooltip: text };
}
/** Presentation only. Whether a page is ready and what a request does belong to the host. */
export function browserControls(state: BrowserControlState) {
  const tab = state.tabs.find(entry => entry.tab === state.selected);
  const connected = state.connection === 'ready';
  const available = connected && !state.pending && !state.selecting;
  const failed = !!tab && tab.pageAvailability !== 'ready';
  return { tab, connected, available,
    /** The sign's words for the selected tab, the first line of its state. */
    sign: agentSign(tab?.agents),
    /** The hint's words for the selected tab. They stand in place of the sign's words. */
    closing: closingHint(tab?.closing),
    /** Leave tab open does not wait for another request of the window. */
    keepTab: connected,
    /** Back, Forward, Reload and the Address field work for every selected tab. */
    navigate: available && !!tab,
    newTab: available && state.tabs.length < browserTabLimit,
    /** Closing a tab waits only for the person's own tab selection. */
    closeTab: connected && !state.selecting && !!tab,
    recover: available && failed,
    /** Said in place of the facts while no tab is open. */
    empty: tab ? '' : 'No open tabs',
    /** Whether the page is available. */
    availability: tab ? availability[tab.pageAvailability] : '',
    warning: failed,
    /** Whether page input is ready, apart from the page's availability. */
    input: !tab ? '' : tab.inputReady ? 'Input ready' : 'Input unavailable',
    /** What the window is waiting for, if anything. */
    status: state.connection === 'loading' ? 'Connecting to browser…' : !connected ? 'Browser state unavailable' :
      state.selecting ? 'Selecting tab…' : '',
    /** Recover page is offered while the selected tab's page is not ready. */
    offersRecovery: failed,
  };
}
