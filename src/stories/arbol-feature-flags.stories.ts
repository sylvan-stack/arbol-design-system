import type { Meta, StoryObj } from '@storybook/svelte-vite';
import Component from '../examples/FeatureFlagEditor.svelte';

const meta = {
  title: 'Native/Arbol Flags',
  component: Component,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: 'Standalone macOS flag editor with sample Forester, System Instructions, Build, and Deck Talk relay settings.' } } },
} satisfies Meta<typeof Component>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Populated: Story = {
  parameters: { docs: { description: { story:
    'Hover over a flag or tab to its switch. Its code appears immediately above the name, with a pointer to that row.',
  } } },
};
export const TemporaryBuild: Story = { args: { temporaryBuild: true } };
export const Empty: Story = { args: { initial: 'empty' } };
export const Individual: Story = {
  args: { initial: 'individual' },
  parameters: { docs: { description: { story:
    'Turn off Wait for Kimi read receipts while leaving Require reading before finishing on to check immediately. '
    + 'Shell edit reports after commands and Kimi’s delayed shell report interruptions also have independent switches.',
  } } },
};
export const GroupOff: Story = {
  args: { initial: 'group-off' },
  parameters: { docs: { description: { story:
    'Forester is Off. Show build output reminder retains its saved switch position for Individual mode.',
  } } },
};
export const GroupOn: Story = { args: { initial: 'group-on' } };
export const Unreadable: Story = { args: { initial: 'unreadable' } };
