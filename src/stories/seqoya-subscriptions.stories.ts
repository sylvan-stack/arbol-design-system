import type { Meta, StoryObj } from '@storybook/svelte-vite';
import SubscriptionListFrame from './SubscriptionListFrame.svelte';
import { configuredSubscriptionRoster, subscriptionKey, type ConfiguredSubscriptionCard, type SubscriptionView } from '../sections/seqoya-subscriptions';
import { exampleListing } from '../fixtures/seqoya-subscriptions';

const loaded: SubscriptionView = { connected: true, listing: exampleListing };
function rosterFixture(): SubscriptionView {
  const find = (driver: string, id: string) => exampleListing.drivers.find(entry => entry.driver === driver)
    ?.subscriptions?.find(account => account.id === id);
  function proxyWindow(label: string, windowMinutes: number, remainingMinutes: number, remainingPercent: number) {
    return { label, windowMinutes, remainingMinutes, remainingPercent, source: 'Oh My CPA',
      resetsAt: new Date(Date.now() + remainingMinutes * 60_000).toISOString() };
  }
  const orderedCards = configuredSubscriptionRoster.map(([id, displayName]): ConfiguredSubscriptionCard => {
    const driver = id === 'codex' ? 'codex' : 'pi';
    const account = id === 'codex' ? find(driver, 'chatgpt') : ['minimax', 'deepseek'].includes(id) ? find(driver, id) : undefined;
    if (account) return { driver, subscription: account, displayName };
    if (id === 'codex-api-credits') return { driver: 'unavailable', displayName, availability: 'unverified',
      unavailableMessage: 'No verified monthly API credit balance or expiry.',
      subscription: { id, family: id, auth: 'unknown', label: displayName, state: 'unknown' } };
    const windows = id === 'claude' ? [proxyWindow('Five hours', 300, 132, 63), proxyWindow('Seven days', 10_080, 3_600, 46),
      proxyWindow('Seven days · Fable', 10_080, 2_900, 72)]
      : id === 'kimi' ? [proxyWindow('Five hours', 300, 180, 85), proxyWindow('Monthly, Kimi Code', 43_200, 12_000, 55)]
        : [proxyWindow('Seven days', 10_080, 4_400, 52)];
    return { driver: 'proxy', displayName, subscription: { id, family: id, label: displayName,
      auth: 'proxy', state: 'signed_in', metrics: { windows } } };
  });
  return { ...loaded, orderedCards, listing: { drivers: exampleListing.drivers.map(entry => entry.driver === 'claude'
    ? { driver: 'claude', error: { message: 'The Driver is unavailable.' } } : entry) } };
}
const fixedRoster = rosterFixture();

const meta = {
  title: 'Pages/Seqoya/Subscriptions',
  component: SubscriptionListFrame,
  tags: ['autodocs'],
  args: { view: loaded, loaded },
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: `
The full Seqoya Lab workspace with **Subscriptions** selected: shared header, navigation, provider tabs, refresh, and the subscription grid. The preview uses fictional data and never contacts a Driver, the CLI Proxy, or Arbol Browser.

### Read the page

- A timed row has a clock for **time left** and a bar for **allowance left**. The text gives the reset; its tooltip adds source and expiry when known.
- An API balance has no clock. Its bar needs enough balance and refill evidence to establish a starting point. Missing evidence is not zero usage.
- A verified CLI Proxy credential feeds its Driver card. The fixed roster never expands. When a configured slot can be supplied by an unbound proxy credential, it is read-only and does not inherit another account's score, reset grants, or Browser profile.

### Review the behavior

- **Default** shows the seven configured cards in their fixed order: Codex, Claude Code, Old Codex, Codex API Credits, Kimi Code, Minimax, and DeepSeek. The Claude Driver is unavailable, but its quota stays on the Claude Code card. Monthly Codex API Credits remain explicitly unavailable without verified readings. Try Refresh or Option-click a user score; changes stay in the preview.
- **Opening Usage** and **Opened Usage** show the Browser handoff states. In Storybook, Open in reports that the real handoff requires the native App.
- **Loading**, **Unavailable**, **Disconnected**, and **Old Codex Unavailable** show how the same seven positions are preserved when data is incomplete.

See the Seqoya design contract for the maintained rules, and **Sections / Seqoya / Subscription Card** for individual card variants.
`.trim() } },
  },
} satisfies Meta<typeof SubscriptionListFrame>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { view: fixedRoster, loaded: fixedRoster } };
const codexAccount = fixedRoster.orderedCards![0].subscription;
const codexKey = subscriptionKey('codex', codexAccount.id);

function unread(message: string): ConfiguredSubscriptionCard[] {
  return configuredSubscriptionRoster.map(([id, displayName]) => ({
    driver: 'unavailable', displayName, availability: 'unverified', unavailableMessage: message,
    subscription: { id, family: id, label: displayName, auth: 'unknown', state: 'unknown' },
  }));
}

export const OpeningUsage: Story = {
  args: { view: { ...fixedRoster, usageOpening: codexKey }, loaded: fixedRoster },
  parameters: { docs: { description: { story: 'Seqoya shows this state while the signed Browser prepares the bound dashboard.' } } },
};
export const OpenedUsage: Story = { args: { view: { ...fixedRoster, usageOpened: {
  key: codexKey, createdAt: codexAccount.createdAt, family: codexAccount.family,
} }, loaded: fixedRoster } };
export const Loading: Story = {
  args: { view: { connected: true, loading: true, orderedCards: unread('Waiting for a reading.') }, loaded: fixedRoster },
};
export const Unavailable: Story = {
  args: { view: { connected: true, error: 'The backend did not answer in time.',
    orderedCards: unread('No verified reading.') }, loaded: fixedRoster },
};
export const Disconnected: Story = { args: { view: { ...fixedRoster, connected: false }, loaded: fixedRoster } };
export const OldCodexUnavailable: Story = {
  args: { view: { ...fixedRoster, orderedCards: fixedRoster.orderedCards?.map(card => card.displayName === 'Old Codex'
    ? { ...card, availability: 'unverified', unavailableMessage: 'No separate Old Codex quota could be verified.' }
    : card) }, loaded: fixedRoster },
};
