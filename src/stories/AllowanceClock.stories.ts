import type { Meta, StoryObj } from '@storybook/svelte-vite';
import Component from '../sections/AllowanceClock.svelte';

// Fictional windows. The wedge is the share of the window's time left; the centre names its length.
const meta = {
  title: 'Sections/Seqoya/Allowance Clock',
  component: Component,
  tags: ['autodocs'],
  args: {
    window: { label: 'Five hours', windowMinutes: 300, remainingMinutes: 132, resetsAt: '2026-11-11T18:12:00Z', remainingPercent: 63 },
    label: 'Five hours window · 2 h 12 min left',
  },
  parameters: {
    docs: {
      description: {
        component: 'The clock that starts each allowance row on a Subscription card. The face shows the window length; '
          + 'the green wedge runs clockwise from twelve to the hand and shrinks as the window runs out. '
          + 'A window that starts with the next use has an empty face, and a window awaiting renewal is dimmed. '
          + 'See the Seqoya chapter in docs/design-system.',
      },
    },
  },
} satisfies Meta<typeof Component>;
export default meta;
type Story = StoryObj<typeof meta>;

export const FiveHours: Story = {};
export const SevenDays: Story = {
  args: {
    window: { label: 'Seven days', windowMinutes: 10_080, remainingMinutes: 4 * 1440 + 17 * 60, resetsAt: '2026-11-16T09:00:00Z' },
    label: 'Seven days window · 4 d 17 h left',
  },
};
export const Monthly: Story = {
  args: {
    window: { label: 'Monthly', windowMinutes: 43_200, remainingMinutes: 9_000, resetsAt: '2026-11-18T00:00:00Z' },
    label: 'Monthly window · 6 d 6 h left',
  },
};
export const FreshWindow: Story = {
  args: {
    window: { label: 'Five hours', windowMinutes: 300, remainingMinutes: 300, resetsAt: '2026-11-11T21:00:00Z' },
    label: 'Five hours window · 5 h left',
  },
};
export const AlmostOver: Story = {
  args: {
    window: { label: 'Five hours', windowMinutes: 300, remainingMinutes: 9, resetsAt: '2026-11-11T16:09:00Z' },
    label: 'Five hours window · 9 min left',
  },
};
export const StartsWithNextUse: Story = {
  args: {
    window: { label: 'Five hours', windowMinutes: 300, pendingStart: true },
    label: 'Five hours window · Starts with next use',
  },
};
export const AwaitingRenewal: Story = {
  args: {
    window: { label: 'Seven days', windowMinutes: 10_080, next: 'awaitingRenewal' },
    label: 'Seven days window · Awaiting next allowance',
  },
};
