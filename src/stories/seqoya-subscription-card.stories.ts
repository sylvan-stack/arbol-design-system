import type { Meta, StoryObj } from '@storybook/svelte-vite';
import SubscriptionCardFrame from './SubscriptionCardFrame.svelte';
import {
  subscriptionKey, type SubscriptionRecord, type SubscriptionView, type SubscriptionWindow,
} from '../sections/seqoya-subscriptions';

// Fictional accounts and readings. Each figure follows the application's current arithmetic
// (see the Seqoya chapter); none is a real provider allowance or price.
const read = '2026-11-11T16:00:00Z';
const created = '2026-10-01T09:00:00Z';
const connected: SubscriptionView = { connected: true };

/** Mirrors the application's projection: shares of an estimated window total, spread over the time left. */
function estimated(
  window: SubscriptionWindow & { usedPercent: number; remainingMinutes: number }, total: number,
): SubscriptionWindow {
  const remaining = total * (100 - window.usedPercent) / 100;
  return {
    ...window, remainingPercent: 100 - window.usedPercent, outputTokensTotal: total,
    outputTokensUsed: total * window.usedPercent / 100, outputTokensRemaining: remaining,
    outputTokensPerHour: remaining / window.remainingMinutes * 60,
  };
}

function account(record: Partial<SubscriptionRecord> & Pick<SubscriptionRecord, 'id' | 'family'>): SubscriptionRecord {
  return {
    label: '', auth: 'vendor_login', state: 'signed_in', createdAt: created, checkedAt: read, userScore: 0.5,
    ...record,
  };
}

const claudeBasis = 'Local output from the observed workload, scaled by the provider’s reported used share. '
  + 'Other account usage can affect the estimate. Sampled 9 Nov, 18:20. 1,764,000 observed output equivalents ÷ 42% of the window.';
const claudeFiveHour = estimated({
  label: 'Five hours', windowMinutes: 300, resetsAt: '2026-11-11T20:00:00Z', remainingMinutes: 240,
  usedPercent: 18, observedAt: read, model: 'Claude workload', estimateBasis: claudeBasis,
}, 600_000);
const claudeWeekly = estimated({
  label: 'Seven days', windowMinutes: 10_080, resetsAt: '2026-11-16T09:00:00Z', remainingMinutes: 6_780,
  usedPercent: 42, observedAt: read, model: 'Claude workload', estimateBasis: claudeBasis,
}, 4_200_000);
const claudeModels: SubscriptionRecord['modelLabels'] = [{ model: 'Sample model', performance: 'Top', cost: 'Expensive' }];
const claudePrice = { label: 'Claude Pro', amount: 20, currency: 'USD', months: 1, source: 'list' } as const;

const claude = account({
  id: 'anthropic', family: 'anthropic', label: 'Writing account', modelLabels: claudeModels,
  metrics: {
    windows: [claudeFiveHour, claudeWeekly], price: claudePrice,
    estimatedTokenCost: {
      perMillion: 20 / (4_200_000 * 52 / 12) * 1_000_000, currency: 'USD', window: 'Seven days', windowsPerMonth: 52 / 12,
      basis: 'Claude Pro monthly list price of 20 USD ÷ (4,200,000 Claude workload output-token equivalents × 52/12 weeks per month) × 1 million. '
        + 'Assumes full use of the weekly allowance.',
    },
  },
});

const meta = {
  title: 'Sections/Seqoya/Subscription Card',
  component: SubscriptionCardFrame,
  tags: ['autodocs'],
  args: { driver: 'claude', subscription: claude, view: connected },
  parameters: { docs: { description: { component:
    'One Seqoya subscription card per story, with fictional data. The card only formats SubscriptionMetrics; '
    + 'Seqoya computes windows, capacities, prices and token costs before rendering. '
    + 'Each story names the evidence that produces its figures. The full list is **Pages / Seqoya / Subscriptions**.',
  } } },
} satisfies Meta<typeof SubscriptionCardFrame>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ClaudeTimedWindows: Story = {
  parameters: { docs: { description: { story:
    'Five-hour and seven-day windows with a calibrated window total. Token cost divides the monthly list price by the weekly total × 52/12. '
    + 'Hover Edit to rename (a name containing “fail” shows the save error). Option-click the user score to edit it. '
    + 'Open in Claude Code confirms the handoff on the card.',
  } } },
};

const codexCalibration = 'GPT-6.2 Sol calibration · 1.6M output tokens ÷ 25% of the weekly quota · '
  + 'rounding range 1.54M–1.67M · 30% cached input · 11 Nov, 15:30.';
export const CodexCalibrated: Story = {
  args: {
    driver: 'codex',
    subscription: account({
      id: 'chatgpt', family: 'chatgpt', label: 'Project account',
      modelLabels: [
        { model: 'Sample model A', performance: 'Top', cost: 'Expensive' },
        { model: 'Sample model B', performance: 'Top', cost: 'Expensive' },
      ],
      metrics: {
        windows: [estimated({
          label: 'Weekly', windowMinutes: 10_080, resetsAt: '2026-11-13T18:00:00Z', remainingMinutes: 3_000,
          usedPercent: 61, observedAt: '2026-11-11T15:30:00Z', source: 'Codex local quota evidence',
          calibrationDetail: codexCalibration, model: 'GPT-6.2 Sol', estimateBasis: codexCalibration,
        }, 6_400_000)],
        price: { label: 'ChatGPT Plus', amount: 20, currency: 'USD', months: 1, source: 'list' },
        estimatedTokenCost: {
          perMillion: 20 / (6_400_000 * 52 / 12) * 1_000_000, currency: 'USD', window: 'Weekly', windowsPerMonth: 52 / 12,
          basis: 'ChatGPT Plus monthly list price of 20 USD ÷ (6,400,000 GPT-6.2 Sol output-token equivalents × 52/12 weeks per month) × 1 million.',
        },
        limitResets: { count: 2, observedAt: read, entries: [
          { label: 'Full reset', expiresAt: '2026-11-30T17:00:00Z' },
          { label: 'Limit reset', expiresAt: 0 },
          { label: 'Expired reset', expiresAt: '2026-11-01T00:00:00Z', expired: true },
        ] },
      },
    }),
  },
  parameters: { docs: { description: { story:
    'The weekly total comes from the local Codex calibration: output tokens ÷ percentage points consumed. '
    + 'The calibration line shows its operands. Expired limit resets are counted out and hidden.',
  } } },
};

const proxyFive = 'Oh My CPA · 214 requests · 18,402,311 input · 96,870 output · 18,499,181 total tokens · 11 Nov, 16:05.';
const proxyWeek = 'Oh My CPA · 1,906 requests · 141,220,904 input · 1,183,400 output · 142,404,304 total tokens · 11 Nov, 16:05.';
export const CliProxyWindows: Story = {
  args: {
    subscription: account({
      id: 'anthropic', family: 'anthropic', label: 'Writing account', modelLabels: claudeModels,
      metrics: {
        windows: [
          { label: 'Five hours', windowMinutes: 300, resetsAt: '2026-11-11T18:12:00Z', remainingMinutes: 132,
            usedPercent: 37, remainingPercent: 63, observedAt: '2026-11-11T16:04:00Z', source: 'Oh My CPA',
            calibrationDetail: proxyFive },
          { ...estimated({ ...claudeWeekly, remainingMinutes: 6_780, usedPercent: 47, observedAt: '2026-11-11T16:04:00Z' }, 4_200_000),
            source: 'Oh My CPA', calibrationDetail: proxyWeek },
        ],
        price: claudePrice,
        estimatedTokenCost: claude.metrics!.estimatedTokenCost,
      },
    }),
  },
  parameters: { docs: { description: { story:
    'CLI Proxy readings replace the used share and reset of the matching window. The proxy’s request and token counts '
    + 'for the current cycle appear only as text. The seven-day total is kept from the same-cycle calibration; '
    + 'the five-hour window has none, so its token figures await an estimate.',
  } } },
};

export const NextAllowances: Story = {
  args: {
    subscription: account({
      id: 'anthropic', family: 'anthropic', label: 'Writing account', modelLabels: claudeModels,
      metrics: {
        windows: [
          { label: 'Five hours', windowMinutes: 300, next: 'projected', pendingStart: true,
            usedPercent: 0, remainingPercent: 100, outputTokensUsed: 0, outputTokensRemaining: 600_000, outputTokensTotal: 600_000 },
          estimated({ label: 'Seven days', windowMinutes: 10_080, next: 'projected', resetsAt: '2026-11-18T09:00:00Z',
            remainingMinutes: 9_660, usedPercent: 0, model: 'Claude workload', estimateBasis: claudeBasis }, 4_200_000),
        ],
        price: claudePrice, estimatedTokenCost: claude.metrics!.estimatedTokenCost,
      },
    }),
  },
  parameters: { docs: { description: { story:
    'After a window ends, a five-hour window waits for the next use, and a weekly window rolls forward by whole weeks at 0% used. '
    + 'Both are marked as estimated next allowances.',
  } } },
};

const kimiBasis = 'Local K3.1 Pro output between 10 Nov, 08:00 and 10 Nov, 12:30. Usage moved from 2% to 12% before the same reset. '
  + 'Other shared-account activity can affect this reference estimate. 666,667 observed output equivalents ÷ 10% of the window.';
export const KimiMonthlyMembership: Story = {
  args: {
    driver: 'pi',
    subscription: account({
      id: 'kimi-coding', family: 'kimi-coding', label: 'Kimi Code',
      modelLabels: [{ performance: 'Medium', cost: 'Moderate' }],
      metrics: {
        windows: [
          { label: 'Five hours', windowMinutes: 300, resetsAt: '2026-11-11T19:00:00Z', remainingMinutes: 180,
            usedPercent: 20, remainingPercent: 80, observedAt: read },
          estimated({ label: 'Monthly, Kimi Code', windowMinutes: 44_640, resetsAt: '2026-11-27T23:59:59Z',
            expiresAt: '2026-11-27T23:59:59Z', terminal: true, remainingMinutes: 23_520, usedPercent: 10,
            observedAt: read, model: 'Kimi Code K3.1 Pro', estimateBasis: kimiBasis }, 6_666_667),
        ],
        price: { label: 'Kimi Code membership', amount: 199, currency: 'CNY', months: 1, source: 'payment' },
        estimatedTokenCost: {
          perMillion: 199 / 6_666_667 * 1_000_000, currency: 'CNY', window: 'Monthly, Kimi Code', windowsPerMonth: 1,
          basis: 'Kimi Code membership 199 CNY paid for 1 month ÷ (6,666,667 Kimi Code K3.1 Pro output-token equivalents per month) × 1 million.',
        },
      },
    }),
  },
  parameters: { docs: { description: { story:
    'The monthly membership credits expire at their refresh, so the window is terminal and awaits renewal afterwards. '
    + 'A paid membership replaces the list price, and the monthly window prices the tokens.',
  } } },
};

export const ZaiUnverifiedTier: Story = {
  args: {
    driver: 'pi',
    subscription: account({
      id: 'zai', family: 'zai', label: 'Coding Plan', auth: 'key',
      modelLabels: [{ performance: 'Low', cost: 'Moderate' }],
      metrics: {
        windows: [
          { label: 'Five hours', windowMinutes: 300, resetsAt: '2026-11-11T21:00:00Z', remainingMinutes: 300,
            usedPercent: 17, remainingPercent: 83, observedAt: read },
          estimated({ label: 'Weekly', windowMinutes: 10_080, resetsAt: '2026-11-15T15:00:00Z', remainingMinutes: 5_400,
            usedPercent: 36, observedAt: read, source: 'Arbol Browser dashboard', model: 'GLM-5.3',
            estimateBasis: 'Coding Plan credit cap from the confirmed z.ai dashboard. 60,000 credits × 10,000 ÷ 24 at the published Standard output rate.',
          }, 60_000 * 10_000 / 24),
        ],
        tokenCostUnavailableReason: 'Priced tier unverified',
        limitResets: { count: 0, observedAt: read, entries: [] },
      },
    }),
  },
  parameters: { docs: { description: { story:
    'The weekly total converts the dashboard’s credit cap to output tokens. Without a matching paid tier the card shows no price, '
    + 'and the token cost names what is missing. A zero reset count is hidden.',
  } } },
};

export const MiniMaxBalance: Story = {
  args: {
    driver: 'pi',
    subscription: account({
      id: 'minimax', family: 'minimax', label: 'MiniMax', auth: 'key',
      modelLabels: [{ performance: 'High' }],
      metrics: {
        windows: [],
        balance: {
          availableTokens: 16 / 1.2 * 1_000_000, usedTokens: 4 / 1.2 * 1_000_000, usedPercent: 20, paymentDate: '2026-11-10',
          estimateBasis: 'Sample model at 1.2 USD per million output tokens. The 20 USD starting balance is estimated from the last payment. '
            + 'Cash balance read 11 Nov, 16:00.',
        },
        estimatedTokenCost: { perMillion: 1.2, currency: 'USD', basis: 'Sample model at 1.2 USD per million output tokens.' },
      },
    }),
  },
  parameters: { docs: { description: { story:
    'Pay-as-you-go cards convert the cash balance at the model’s output rate. Used tokens and the bar start at the last top-up.',
  } } },
};

const deepSeekBalance = account({
  id: 'deepseek', family: 'deepseek', label: 'DeepSeek', auth: 'key',
  modelLabels: [{ performance: 'Medium', cost: 'Cheap' }],
  metrics: {
    windows: [],
    balance: {
      availableTokens: 12.34 / 1.2 * 1_000_000,
      estimateBasis: 'Sample model at 1.2 USD per million output tokens. Based on the current reported balance.',
    },
    estimatedTokenCost: { perMillion: 1.2, currency: 'USD', basis: 'Sample model at 1.2 USD per million output tokens.' },
  },
  lastUsage: { fetchedAt: read, windows: [], extra: { balances: [{ currency: 'USD', amount: '12.34' }], apiAvailable: true } },
});
export const DeepSeekWithoutTopUp: Story = {
  args: { driver: 'pi', subscription: deepSeekBalance },
  parameters: { docs: { description: { story: 'Without payment history only the available estimate is known.' } } },
};
export const DeepSeekInsufficientBalance: Story = {
  args: { driver: 'pi', subscription: { ...deepSeekBalance, lastUsage: {
    ...deepSeekBalance.lastUsage!, extra: { balances: [{ currency: 'USD', amount: '0.04' }], apiAvailable: false },
  }, metrics: { windows: [], balance: { ...deepSeekBalance.metrics!.balance!, availableTokens: 0.04 / 1.2 * 1_000_000 },
    estimatedTokenCost: deepSeekBalance.metrics!.estimatedTokenCost } } },
};

export const SavedEstimate: Story = {
  args: {
    subscription: account({
      id: 'anthropic', family: 'anthropic', label: 'Writing account', modelLabels: claudeModels,
      metrics: {
        windows: [
          { label: 'Five hours', windowMinutes: 300, resetsAt: '2026-11-11T20:00:00Z', remainingMinutes: 240,
            usedPercent: 18, remainingPercent: 82, observedAt: read },
          { label: 'Seven days', windowMinutes: 10_080, next: 'awaitingRenewal', savedEstimateAt: '2026-11-09T21:10:00Z',
            model: 'Claude workload', estimateBasis: claudeBasis,
            outputTokensUsed: 4_200_000, outputTokensRemaining: 0, outputTokensPerHour: 0 },
        ],
        price: claudePrice, tokenCostUnavailableReason: 'Token allowance uncalibrated',
      },
    }),
  },
  parameters: { docs: { description: { story:
    'A window that ended without a known next grant keeps its last token estimate from local history, dated on the card.',
  } } },
};

export const Uncalibrated: Story = {
  args: {
    subscription: account({
      id: 'anthropic', family: 'anthropic', label: 'Writing account', modelLabels: claudeModels,
      metrics: {
        windows: [
          { label: 'Five hours', windowMinutes: 300, resetsAt: '2026-11-11T20:00:00Z', remainingMinutes: 240,
            usedPercent: 18, remainingPercent: 82, observedAt: read },
          { label: 'Seven days', windowMinutes: 10_080, resetsAt: '2026-11-16T09:00:00Z', remainingMinutes: 6_780,
            approximateReset: true, usedPercent: 42, remainingPercent: 58, observedAt: read, source: 'Arbol Browser dashboard' },
        ],
        price: claudePrice, tokenCostUnavailableReason: 'Token allowance uncalibrated',
      },
    }),
  },
  parameters: { docs: { description: { story:
    'Shares and resets are known, but no calibration converts them to tokens. A dashboard reset rounded by the provider is approximate.',
  } } },
};

export const NoReadings: Story = {
  args: {
    driver: 'pi',
    subscription: account({
      id: 'chatgpt', family: 'chatgpt', label: 'Sample ChatGPT',
      metrics: { windows: [], tokenCostUnavailableReason: 'Token allowance uncalibrated', issues: [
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
