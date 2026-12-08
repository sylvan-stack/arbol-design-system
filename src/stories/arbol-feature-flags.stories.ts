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
export const Populated: Story = {};
export const TemporaryBuild: Story = { args: { temporaryBuild: true } };
export const Empty: Story = { args: { initial: 'empty' } };
export const Individual: Story = { args: { initial: 'individual' } };
export const GroupOff: Story = { args: { initial: 'group-off' } };
export const GroupOn: Story = { args: { initial: 'group-on' } };
export const Unreadable: Story = { args: { initial: 'unreadable' } };
