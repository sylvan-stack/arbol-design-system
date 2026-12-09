import type { Meta, StoryObj } from '@storybook/svelte-vite';
import Component from '../examples/FeatureFlagEditor.svelte';

const meta = {
  title: 'Native/Arbol Flags',
  component: Component,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: 'Standalone macOS flag editor with sample Build settings and flags.' } } },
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
    'In Individual mode, the promotion switch is off, selecting the unit-test default for arbol-builds promote.',
  } } },
};
export const GroupOff: Story = {
  args: { initial: 'group-off' },
  parameters: { docs: { description: { story:
    'Builds is Off. Each switch retains its saved position for Individual mode.',
  } } },
};
export const GroupOn: Story = { args: { initial: 'group-on' } };
export const Unreadable: Story = { args: { initial: 'unreadable' } };
export const SelectionMode: Story = {
  args: { initial: 'selection-mode' },
  parameters: { docs: { description: { story:
    'Command-click a flag to start selection mode. Each flag shows a checkbox, and group headers keep only their mode '
    + 'control. Copy Codes copies the selected codes separated by commas. Cancel or Escape ends selection mode.',
  } } },
};
