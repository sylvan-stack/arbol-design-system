import type { Meta, StoryObj } from '@storybook/svelte-vite';
import SubscriptionCardFrame from './SubscriptionCardFrame.svelte';
import {
  subscriptionKey, type SubscriptionRecord, type SubscriptionView, type SubscriptionWindow,
} from '../sections/seqoya-subscriptions';

// Fictional accounts and readings; none is a real provider allowance.
const read = '2026-11-11T16:00:00Z';
const created = '2026-10-01T09:00:00Z';
const connected: SubscriptionView = { connected: true };

function used(window: SubscriptionWindow & { usedPercent: number }): SubscriptionWindow {
  return { observedAt: read, ...window, remainingPercent: 100 - window.usedPercent };
}

function account(record: Partial<SubscriptionRecord> & Pick<SubscriptionRecord, 'id' | 'family'>): SubscriptionRecord {
  return {
    label: '', auth: 'vendor_login', state: 'signed_in', createdAt: created, checkedAt: read, userScore: 0.5,
    ...record,
  };
}

const claudeFiveHour = used({ label: 'Five hours', windowMinutes: 300, resetsAt: '2026-11-11T18:12:00Z',
  remainingMinutes: 132, usedPercent: 37, source: 'Oh My CPA' });
const claudeWeekly = used({ label: 'Seven days', windowMinutes: 10_080, resetsAt: '2026-11-16T09:00:00Z',
  remainingMinutes: 4 * 1440 + 17 * 60, usedPercent: 47, source: 'Oh My CPA' });
const claude = account({
  id: 'anthropic', family: 'anthropic', label: 'Writing account',
  metrics: { windows: [claudeFiveHour, claudeWeekly] },
});

const meta = {
  title: 'Sections/Seqoya/Subscription Card',
  component: SubscriptionCardFrame,
  tags: ['autodocs'],
  args: { driver: 'claude', subscription: claude, view: connected },
  parameters: { docs: { description: { component:
    'One Seqoya subscription card per story, with fictional data. Each timed allowance window is one row: '
    + '**Sections / Seqoya / Allowance Clock** with the window length and the share of its time left, then the remaining-allowance bar '
    + 'with the time left and reset; its tooltip carries the reset, expiry and source. Pay-as-you-go API cards show only the balance '
    + 'since the last top-up. Available limit resets and **Open in** close the card. Detailed statistics live in the CLI Proxy. '
    + 'The full list is **Pages / Seqoya / Subscriptions**.',
  } } },
} satisfies Meta<typeof SubscriptionCardFrame>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TimedWindows: Story = {
  parameters: { docs: { description: { story:
    'Five-hour and seven-day windows read from the CLI Proxy. Reading the clock against the bar shows the pace. '
    + 'Hover Edit to rename (a name containing “fail” shows the save error). Option-click the user score to edit it. '
    + 'Open in Claude Code confirms the handoff on the card.',
  } } },
};

export const LimitResets: Story = {
  args: {
    driver: 'codex',
    subscription: account({
      id: 'chatgpt', family: 'chatgpt', label: 'Project account',
      metrics: {
        windows: [used({ label: 'Weekly', windowMinutes: 10_080, resetsAt: '2026-11-13T18:00:00Z',
          remainingMinutes: 3_000, usedPercent: 61, source: 'Codex local quota evidence' })],
        limitResets: { count: 2, observedAt: read, entries: [
          { label: 'Full reset', expiresAt: '2026-11-30T17:00:00Z' },
          { label: 'Limit reset', expiresAt: 0 },
          { label: 'Expired reset', expiresAt: '2026-11-01T00:00:00Z', expired: true },
        ] },
      },
    }),
  },
  parameters: { docs: { description: { story:
    'Available limit resets are listed with their expiry. Expired resets are counted out and hidden.',
  } } },
};

export const NextAllowances: Story = {
  args: {
    subscription: account({
      id: 'anthropic', family: 'anthropic', label: 'Writing account',
      metrics: {
        windows: [
          { label: 'Five hours', windowMinutes: 300, next: 'projected', pendingStart: true, usedPercent: 0, remainingPercent: 100 },
          used({ label: 'Seven days', windowMinutes: 10_080, next: 'projected', resetsAt: '2026-11-18T09:00:00Z',
            remainingMinutes: 9_660, usedPercent: 0 }),
        ],
      },
    }),
  },
  parameters: { docs: { description: { story:
    'After a window ends, a five-hour window waits for the next use with an empty clock, and a weekly window rolls forward by whole weeks at 0% used. '
    + 'Both are marked as next allowances.',
  } } },
};

export const MonthlyMembership: Story = {
  args: {
    driver: 'pi',
    subscription: account({
      id: 'kimi-coding', family: 'kimi-coding', label: 'Kimi Code',
      metrics: {
        windows: [
          used({ label: 'Five hours', windowMinutes: 300, resetsAt: '2026-11-11T19:00:00Z', remainingMinutes: 180, usedPercent: 20 }),
          used({ label: 'Monthly, Kimi Code', windowMinutes: 44_640, resetsAt: '2026-11-27T23:59:59Z',
            expiresAt: '2026-11-27T23:59:59Z', terminal: true, remainingMinutes: 23_520, usedPercent: 10 }),
        ],
      },
    }),
  },
  parameters: { docs: { description: { story:
    'The monthly membership credits expire at their refresh; the tooltip names the expiry.',
  } } },
};

export const AwaitingRenewal: Story = {
  args: {
    subscription: account({
      id: 'anthropic', family: 'anthropic', label: 'Writing account',
      metrics: {
        windows: [
          used({ label: 'Five hours', windowMinutes: 300, resetsAt: '2026-11-11T20:00:00Z', remainingMinutes: 240, usedPercent: 18 }),
          { label: 'Seven days', windowMinutes: 10_080, next: 'awaitingRenewal' },
        ],
      },
    }),
  },
  parameters: { docs: { description: { story: 'A window that ended without a known next grant is dimmed until it renews.' } } },
};

export const ApproximateReset: Story = {
  args: {
    subscription: account({
      id: 'anthropic', family: 'anthropic', label: 'Writing account',
      metrics: {
        windows: [
          used({ label: 'Five hours', windowMinutes: 300, resetsAt: '2026-11-11T20:00:00Z', remainingMinutes: 240, usedPercent: 18 }),
          used({ label: 'Seven days', windowMinutes: 10_080, resetsAt: '2026-11-16T09:00:00Z', remainingMinutes: 6_780,
            approximateReset: true, usedPercent: 42, source: 'Arbol Browser dashboard' }),
        ],
      },
    }),
  },
  parameters: { docs: { description: { story: 'A dashboard reset rounded by the provider is marked approximate.' } } },
};

const apiBasis = 'Sample model at 1.2 USD per million output tokens.';
export const ApiBalance: Story = {
  args: {
    driver: 'pi',
    subscription: account({
      id: 'minimax', family: 'minimax', label: 'MiniMax', auth: 'key',
      metrics: { windows: [], balance: { availableTokens: 16 / 1.2 * 1_000_000, usedTokens: 4 / 1.2 * 1_000_000,
        usedPercent: 20, paymentDate: '2026-11-10', estimateBasis: apiBasis } },
    }),
  },
  parameters: { docs: { description: { story:
    'Pay-as-you-go API cards have no clock: the bar shows the balance used since the last top-up.',
  } } },
};

const deepSeekBalance = account({
  id: 'deepseek', family: 'deepseek', label: 'DeepSeek', auth: 'key',
  metrics: { windows: [], balance: { availableTokens: 12.34 / 1.2 * 1_000_000, estimateBasis: apiBasis } },
  lastUsage: { fetchedAt: read, windows: [], extra: { balances: [{ currency: 'USD', amount: '12.34' }], apiAvailable: true } },
});
export const ApiBalanceWithoutTopUp: Story = {
  args: { driver: 'pi', subscription: deepSeekBalance },
  parameters: { docs: { description: { story: 'Without payment history the bar has no starting point.' } } },
};
export const ApiBalanceInsufficient: Story = {
  args: { driver: 'pi', subscription: { ...deepSeekBalance, lastUsage: {
    ...deepSeekBalance.lastUsage!, extra: { balances: [{ currency: 'USD', amount: '0.04' }], apiAvailable: false },
  } } },
};

export const NoReadings: Story = {
  args: {
    driver: 'pi',
    subscription: account({
      id: 'chatgpt', family: 'chatgpt', label: 'Sample ChatGPT',
      metrics: { windows: [], issues: [
        'No ChatGPT quota reading for Pi. Refresh Subscriptions or open ChatGPT.',
        'This subscription has no matching Arbol Browser profile.',
      ] },
    }),
    view: { ...connected, usageLinkErrors: { [subscriptionKey('pi', 'chatgpt')]: 'Opening this subscription’s usage requires the App.' } },
  },
};

export const SignedOut: Story = {
  args: { subscription: { ...claude, state: 'signed_out', metrics: { windows: [] },
    problem: { message: 'Sign in again with Claude Code to read usage.' } } },
};

export const OpeningUsage: Story = {
  args: { view: { ...connected, usageOpening: subscriptionKey('claude', 'anthropic') } },
};

export const Stale: Story = {
  args: { availability: 'stale' },
  parameters: { docs: { description: { story: 'The Driver could not list its accounts; the last card stays visible and its actions are suspended.' } } },
};

export const Unverified: Story = {
  args: { availability: 'unverified', subscription: account({ id: 'anthropic', family: 'anthropic', state: 'unknown', auth: 'unknown' }) },
  parameters: { docs: { description: { story: 'A known provider slot with no earlier list shows only its heading and an unavailable notice.' } } },
};

export const Disconnected: Story = {
  args: { view: { connected: false } },
};


export const ProxyCredentialWithoutDriverAccount: Story = {
  args: {
    driver: 'proxy',
    subscription: account({ id: 'example-proxy-credential', family: 'Kimi Code', label: 'Kimi Code · CLI Proxy',
      auth: 'proxy', metrics: { windows: [used({ label: 'Monthly, Kimi Code', windowMinutes: 43_200,
        remainingMinutes: 9_000, resetsAt: '2026-11-18T00:00:00Z', usedPercent: 34, source: 'Oh My CPA' })] } }),
  },
  parameters: { docs: { description: { story: 'An unmatched proxy credential has its own read-only quota card. '
    + 'It never inherits another account’s Browser profile, reset inventory or user score.' } } },
};

export const ScopedProxyQuota: Story = {
  args: {
    subscription: { ...claude, metrics: { windows: [claudeWeekly, used({ ...claudeWeekly,
      label: 'Seven days · Fable', usedPercent: 25 })] } },
  },
};
