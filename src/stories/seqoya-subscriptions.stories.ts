import type { Meta, StoryObj } from '@storybook/svelte-vite';
import SubscriptionListFrame from './SubscriptionListFrame.svelte';
import { subscriptionKey, type SubscriptionView } from '../sections/seqoya-subscriptions';
import { exampleListing } from '../fixtures/seqoya-subscriptions';

const loaded: SubscriptionView = { connected: true, listing: exampleListing };
const meta = {
  title: 'Pages/Seqoya/Subscriptions',
  component: SubscriptionListFrame,
  tags: ['autodocs'],
  args: { view: loaded, loaded },
  parameters: { docs: { description: { component:
    'Each timed allowance is one row: a clock with the window length and the share of its time left, then the remaining-allowance bar with the time left and reset. '
    + 'API cards show only their balance since the last top-up. Limit resets and Open in close each card; detailed statistics live in the CLI Proxy.',
  } } },
} satisfies Meta<typeof SubscriptionListFrame>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
const codexAccount = exampleListing.drivers.find(({ driver }) => driver === 'codex')!.subscriptions![0];
const codexKey = subscriptionKey('codex', codexAccount.id);

export const OpeningUsage: Story = {
  args: { view: { ...loaded, usageOpening: codexKey } },
  parameters: { docs: { description: { story: 'Seqoya shows this state while the signed Browser prepares the bound dashboard. The native Browser comes forward when the dashboard is ready.' } } },
};
export const OpenedUsage: Story = { args: { view: { ...loaded, usageOpened: {
  key: codexKey, createdAt: codexAccount.createdAt, family: codexAccount.family,
} } } };

export const Loading: Story = { args: { view: { connected: true, loading: true } } };
export const Empty: Story = { args: { view: { connected: true, listing: { drivers: [] } } } };
export const Partial: Story = {
  args: { view: { connected: true, listing: {
    drivers: exampleListing.drivers.map((driver) => {
      if (driver.driver === 'codex') return { driver: 'codex', error: { message: 'The driver did not answer in time.' } };
      if (driver.driver !== 'pi') return driver;
      return {
        ...driver,
        subscriptions: driver.subscriptions?.map((subscription) => subscription.family === 'deepseek' ? {
          ...subscription, metrics: { ...subscription.metrics, windows: [],
            issues: ['The DeepSeek dashboard could not be reached. The last Browser balance is shown.'] },
        } : subscription.family === 'kimi-coding' ? {
          ...subscription, metrics: { windows: [], issues: ['This subscription has no matching Arbol Browser profile.'] },
        } : subscription),
      };
    }),
  } } },
};
export const DriverUnavailable: Story = {
  args: { view: { connected: true, listing: {
    drivers: exampleListing.drivers.map((driver) => {
      if (driver.driver === 'pi') return { driver: 'pi', error: { message: 'The driver is unavailable.' } };
      if (driver.driver === 'claude') return { ...driver, error: { message: 'The driver did not answer in time.' } };
      return driver;
    }),
  } } },
};
const nextWindows: SubscriptionView = { ...loaded, listing: {
  drivers: exampleListing.drivers.filter(({ driver }) => driver === 'pi').map((driver) => ({
    ...driver,
    subscriptions: driver.subscriptions?.filter(({ family }) => family === 'kimi-coding').map((account) => ({
      ...account,
      metrics: { windows: [
        { label: 'Monthly, Kimi Code', next: 'awaitingRenewal', windowMinutes: 43_200 },
        { label: 'Five hours', next: 'projected', pendingStart: true, windowMinutes: 300,
          usedPercent: 0, remainingPercent: 100, outputTokensUsed: 0, outputTokensRemaining: 1_280_000 },
        { label: 'Seven days', next: 'projected', windowMinutes: 10_080,
          resetsAt: (() => { const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); tomorrow.setHours(9, 51, 0, 0); return tomorrow.toISOString(); })(), remainingMinutes: 1440,
          usedPercent: 0, remainingPercent: 100, outputTokensUsed: 0,
          outputTokensRemaining: 403_200, outputTokensPerHour: 16_800 },
      ] },
    })),
  })),
} };
export const NextAllowances: Story = {
  args: { view: nextWindows },
  parameters: { docs: { description: { story: 'Hover or focus a Time remaining value for its reset tooltip. A five-hour window can stay pending until ordinary use starts it and a dashboard refresh reports the new window.' } } },
};
export const Unavailable: Story = {
  args: { view: { connected: true, error: 'The backend did not answer in time.' } },
};
export const Stale: Story = {
  args: { view: { ...loaded, error: 'The backend did not answer in time.' } },
};
export const Disconnected: Story = { args: { view: { ...loaded, connected: false } } };
