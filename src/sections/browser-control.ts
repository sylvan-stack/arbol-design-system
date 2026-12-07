export type BrowserMethod = 'new_tab' | 'select' | 'share' | 'stop_sharing' | 'take' | 'return' | 'recover' | 'close_tab' | 'user_navigate' | 'back' | 'forward' | 'reload' | 'close_window' | 'open_profile';
export interface BrowserTab {
  tab: string;
  generation: number;
  controller: { kind: 'user' } | { kind: 'agent'; client: string; label: string };
  handoff: 'idle' | 'taking';
  inputReady: boolean;
  pageAvailability: 'ready' | 'unresponsive' | 'crashed' | 'unavailable';
  visibleTo: string[];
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
  attachments: { id: string; label: string }[];
  connection: 'loading' | 'ready' | 'unavailable';
  pending?: boolean;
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
  params: { tab?: string; controlGeneration?: number; client?: string; url?: string; profile?: string };
}
export const browserTabLimit = 7;
const availability = { ready: 'Page ready', unresponsive: 'Page unresponsive', crashed: 'Page crashed', unavailable: 'Page unavailable' } as const;
/** Presentation only. Native quiescence, authority and actual readiness belong to the host. */
export function browserControls(state: BrowserControlState, client: string) {
  const tab = state.tabs.find(entry => entry.tab === state.selected);
  const connected = state.connection === 'ready';
  const idle = tab?.handoff === 'idle', user = tab?.controller.kind === 'user';
  const available = connected && !state.pending && !state.selecting;
  const recipient = state.attachments.some(entry => entry.id === client);
  const agents = state.attachments.length > 0;
  return { tab, connected, available,
    navigate: available && !!user && !!idle,
    newTab: available && state.tabs.length < browserTabLimit,
    share: available && !!user && !!idle && recipient && !tab!.visibleTo.includes(client),
    returnControl: available && !!user && !!idle && recipient && tab!.visibleTo.includes(client) && tab!.inputReady && tab!.pageAvailability === 'ready',
    take: connected && !state.selecting && !!tab && !user && !!idle,
    closeTab: connected && !state.selecting && !!tab,
    recover: available && !!user && !!idle && tab!.pageAvailability !== 'ready',
    /** The label of the agent that controls the selected tab. It is drawn on one line, apart from the words after it. */
    agentLabel: tab && tab.handoff !== 'taking' && tab.controller.kind === 'agent' ? tab.controller.label : '',
    /** Who controls the selected tab, in fixed words. Under agent control they follow the agent's label. */
    owner: !tab ? 'No open tabs' : tab.handoff === 'taking' ? 'Taking control…' :
      tab.controller.kind === 'agent' ? 'controls this tab' : 'Private',
    /** Whether the page is available, apart from who controls it. */
    availability: tab ? availability[tab.pageAvailability] : '',
    warning: !!tab && tab.pageAvailability !== 'ready',
    /** Whether page input is ready, apart from the other two facts. */
    input: !tab ? '' : tab.inputReady ? 'Input ready' : 'Input unavailable',
    /** What the window is waiting for, if anything. */
    status: state.connection === 'loading' ? 'Connecting to browser…' : !connected ? 'Browser state unavailable' :
      state.selecting ? 'Selecting tab…' : '',
    /** Take control is offered whenever an agent controls the selected tab. */
    offersTake: !!tab && !user,
    /** The chooser, Share and Return control are offered while the person controls a tab and an agent is connected. */
    offersSharing: !!tab && !!user && agents,
    /** Recover page is offered while the person controls a tab whose page is not ready. */
    offersRecovery: !!tab && !!user && tab.pageAvailability !== 'ready',
    /** Whether the Tab actions group has anything to offer. */
    actions: !!tab && (tab.visibleTo.length > 0 || (!!user && (agents || tab.pageAvailability !== 'ready'))),
  };
}
