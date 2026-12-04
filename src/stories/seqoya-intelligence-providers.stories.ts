import type { Meta, StoryObj } from '@storybook/svelte-vite';
import IntelligenceProviders from '../pages/IntelligenceProviders.svelte';
import Component from '../pages/WorkspacePage.svelte';
const meta = {
  title: 'Pages/Seqoya/Intelligence Providers',
  component: Component,
  tags: ['autodocs'],
  args: { pageId: 'seqoya-intelligence-providers' },
  parameters: {
    docs: {
      description: {
        component:
          'The Intelligence Providers page opens on Subscriptions with sample accounts and a Vigor tab. Routing appears when enabled.',
      },
    },
  },
} satisfies Meta<typeof Component>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: {} };

export const RoutingEnabled: StoryObj<typeof IntelligenceProviders> = {
  render: () => ({ Component: IntelligenceProviders, props: { routingEnabled: true, tab: 'Routing' } }),
};
