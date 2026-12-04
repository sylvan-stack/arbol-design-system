import type { Meta, StoryObj } from '@storybook/svelte-vite';
import Component from '../examples/FeatureFlagEditor.svelte';

const meta = {
  title: 'Native/Arbol Flags',
  component: Component,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: 'Standalone macOS flag editor. Changes here apply to the fictional profile in memory.' } } },
} satisfies Meta<typeof Component>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Populated: Story = {};
export const Empty: Story = { args: { initial: 'empty' } };
export const Unreadable: Story = { args: { initial: 'unreadable' } };
