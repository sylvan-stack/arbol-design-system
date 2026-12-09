import type { Meta, StoryObj } from '@storybook/svelte-vite';
import Component from '../pages/NativeSurface.svelte';
const meta = {
  title: 'Native adapters/Temporary Build Frame',
  component: Component,
  tags: ['autodocs'],
  args: { surface: 'Permission Panel', temporaryBuild: '5e' },
  parameters: {
    docs: {
      description: {
        component:
          'A Candidate Build names the Candidate in its title and uses a three-point orange outline when the outline flag is on. An Installed Build draws no outline.',
      },
    },
  },
} satisfies Meta<typeof Component>;
export default meta;
type Story = StoryObj<typeof meta>;
export const TemporaryBuild: Story = { args: {} };
export const OutlineOff: Story = { args: { showTemporaryOutline: false } };
export const StableBuild: Story = { args: { temporaryBuild: '' } };
export const TemporaryBuildOnLightTheme: Story = {
  args: {},
  globals: { theme: 'paper' },
};
