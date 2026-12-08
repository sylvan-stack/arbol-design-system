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
    + 'Unbooked and outside-Intention shell findings can be selected independently of report delivery. '
    + 'Cue Card reading obligations, direct edit bookings, and the CLI’s unfinished leaf requirement each have their own switch. '
    + 'Eight Git switches list the Git hooks that apply them. '
    + 'Three release switches cover leftover files at a finished release, checkpoints at a stopped release, and applying a checkpoint. '
    + 'One publication switch covers the registered checkout and the default branch. '
    + 'Two planning switches cover the Beat step and the requirement Origin for Mycel-enabled code.',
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
