export type BrowserMethod = 'new_tab' | 'select' | 'recover' | 'close_tab' | 'user_navigate' | 'back' | 'forward' | 'reload' | 'close_window' | 'open_profile';
export interface BrowserTab {
  tab: string;
  inputReady: boolean;
  pageAvailability: 'ready' | 'unresponsive' | 'crashed' | 'unavailable';
}
/** One card of the profile sidebar. `tabs` holds the titles of a profile that is not selected. */
export interface BrowserProfileCard {
  id: string;
  name: string;
  unavailable?: boolean;
  tabs: { tab: string; title: string }[];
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
  /** Every profile, in sidebar order. Without it the window shows one Default profile. */
  profiles?: BrowserProfileCard[];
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
export const browserTabLimit = 7;
const availability = { ready: 'Page ready', unresponsive: 'Page unresponsive', crashed: 'Page crashed', unavailable: 'Page unavailable' } as const;
/** Presentation only. Whether a page is ready and what a request does belong to the host. */
export function browserControls(state: BrowserControlState) {
  const tab = state.tabs.find(entry => entry.tab === state.selected);
  const connected = state.connection === 'ready';
  const available = connected && !state.pending && !state.selecting;
  const failed = !!tab && tab.pageAvailability !== 'ready';
  return { tab, connected, available,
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
