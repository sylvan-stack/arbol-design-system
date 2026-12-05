import type { Meta, StoryObj } from '@storybook/svelte-vite';
import ArbolBrowser from '../pages/ArbolBrowser.svelte';
const meta = { title: 'Components/Browser Window', component: ArbolBrowser, tags: ['autodocs'],
  parameters: { docs: { description: { component:
    'The signed Browser window in the sidebar-cards layout, one example for every state it can show. Fictional local previews do not implement native input, process authority, IPC, persistence or production health.' } } } } satisfies Meta<typeof ArbolBrowser>;
export default meta;
type Story = StoryObj<typeof meta>;
const describe = (story: string) => ({ docs: { description: { story } } });

// The sixteen states of control and recovery.
export const Private: Story = { args: { variant: 'private' } };
export const Selecting: Story = { args: { variant: 'selecting' } };
export const SharedPrivate: Story = { args: { variant: 'shared' } };
export const AgentControl: Story = { args: { variant: 'agent' } };
export const TakingControl: Story = { args: { variant: 'taking' } };
export const Unresponsive: Story = { args: { variant: 'unresponsive' } };
export const Crashed: Story = { args: { variant: 'crashed' } };
export const Unavailable: Story = { args: { variant: 'unavailable' } };
export const NoAgents: Story = { args: { variant: 'no-agents' } };
export const BusyRefusal: Story = { args: { variant: 'busy' } };
export const RequestRefused: Story = { args: { variant: 'error' } };
export const Loading: Story = { args: { variant: 'loading' } };
export const Empty: Story = { args: { variant: 'empty' } };
export const ConcurrentTabs: Story = { args: { variant: 'concurrent' } };
export const LongLabel: Story = { args: { variant: 'long-label' } };
export const BrowserPage: Story = { args: { variant: 'private' }, parameters: describe(
  'Copy and Cut are unavailable throughout the preview. Cut leaves the selected note text in place. Paste and ordinary editing remain available.') };

// States of the window that the sixteen do not show.
export const OpeningProfile: Story = { args: { variant: 'opening-profile' }, parameters: describe(
  'The target card is highlighted at once and reads Opening profile… while its session starts. The current page stays.') };
export const ProfileCannotOpen: Story = { args: { variant: 'profile-failed' }, parameters: describe(
  'The current page stays and the sidebar says why the profile did not open.') };
export const SevenTabs: Story = { args: { variant: 'seven-tabs' }, parameters: describe(
  'New tab is disabled at seven open tabs, and its tooltip says to close a tab first.') };
export const LongTabTitle: Story = { args: { variant: 'long-title' }, parameters: describe(
  'A title that does not fit ends in an ellipsis, in the selected profile and in another one. The tooltip holds the full title.') };
export const AgentControlCrashed: Story = { args: { variant: 'agent-crashed' }, parameters: describe(
  'An agent-controlled tab whose page has crashed shows both the agent’s label and the crash.') };
export const HostConnectionLost: Story = { args: { variant: 'host-lost' }, parameters: describe(
  'A lost connection to the Browser host is an alert, and every request is unavailable.') };
export const ManyProfilesShortWindow: Story = { args: { variant: 'many-profiles' }, parameters: describe(
  'With twelve profiles in a short window the cards scroll, and Take control stays in view.') };
