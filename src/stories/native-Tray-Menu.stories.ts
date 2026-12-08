import type { Meta, StoryObj } from '@storybook/svelte-vite';
import Component from '../pages/NativeSurface.svelte';
const installs = () => [
  { name: 'Arbol Browser', version: 'Build 12', installedAt: Date.now() - 30_000 },
  { name: 'Arbol Backend', version: 'Build 2a', installedAt: Date.now() - 4 * 60_000 },
];
const restarts = [{ name: 'Arbol Browser', version: 'Build 12',
  impact: 'Restarting closes open Browser windows. Finish work in those windows first.', action: 'Restart Arbol Browser' }];
const meta = {
  title: 'Native adapters/Tray Menu',
  component: Component,
  tags: ['autodocs'],
  args: {
    surface: 'Tray Menu',
    trayCatalogueState: 'available',
    trayRunningBuild: '3',
    trayNewBuild: '4',
    trayRendererState: 'available',
    trayBackendAvailable: true,
    trayShortcutAvailable: true,
    traySeqoyaShortcutAvailable: true,
    trayWilloShortcutAvailable: true,
  },
  argTypes: {
    trayRunningBuild: { control: 'text' },
    trayNewBuild: { control: 'text' },
    trayShortcutAvailable: { control: 'boolean', description: 'Models macOS accepting or refusing the shortcut.' },
    traySeqoyaShortcutAvailable: { control: 'boolean', description: 'Models macOS accepting or refusing Option+Q.' },
    trayWilloShortcutAvailable: { control: 'boolean', description: 'Models macOS accepting or refusing Option+L.' },
    traySelectionProblem: {
      control: 'text',
      description: 'Supply a catalogue refusal to show it on the Current Trunk row after a selection.',
    },
    trayCurrentTrunk: {
      control: 'text',
      description: 'Initial default Trunk. Use an unknown code to show an unavailable default.',
    },
    trayRendererState: {
      control: 'select',
      options: ['available', 'load-failed'],
      description: 'Models a verification failure of the App’s shared renderer. The window offers Retry.',
    },
    trayBackendAvailable: {
      control: 'boolean',
      description: 'Disable to show a shortcut refusal when the installation backend is unavailable.',
    },
    trayCatalogueState: { control: 'select', options: ['available', 'loading', 'empty', 'unavailable'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Press Option+E with the preview focused to open or raise the installation’s Elma Chat window. Press Option+Q to raise its single Seqoya Lab administration window. Press Option+L to open or raise the Willo Station preview. Open Arbol Flags and Open Arbol Browser request their installed tools. The preview acknowledges these actions locally. Trunks lists available Trunks and marks the default for new windows. Elma’s header chooses the Trunk for its next Exchange. Seqoya Lab has administration and appearance controls. The tray shows the default Trunk and running Build number. Start new version names the prepared Build and updates the header after the preview handoff. Close returns to the resident tray. In the App, drag the passive shared header to move its window. The Trunk dropdown and preferences keep their click actions.',
      },
    },
  },
} satisfies Meta<typeof Component>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: {} };

// Date the fictional installs when the story opens, not when Storybook loads the module.
export const ComponentReleases: Story = {
  args: { trayNewBuild: '', trayRestarts: restarts },
  loaders: [() => ({ installs: installs() })],
  render: (args, { loaded }) => ({ Component, props: { ...args, trayInstalls: loaded.installs } }),
};
export const RestartStillNeeded: Story = { args: { trayNewBuild: '', trayRestarts: restarts } };
