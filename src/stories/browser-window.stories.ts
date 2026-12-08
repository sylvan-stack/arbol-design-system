import type { Meta, StoryObj } from '@storybook/svelte-vite';
import ArbolBrowser from '../pages/ArbolBrowser.svelte';
const meta = { title: 'Components/Browser Window', component: ArbolBrowser, tags: ['autodocs'],
  parameters: { docs: { description: { component:
    'The signed Browser window in the sidebar-cards layout, one example for every state it can show. Fictional local previews do not implement native input, the host’s decisions, IPC, persistence or production health.' } } } } satisfies Meta<typeof ArbolBrowser>;
export default meta;
type Story = StoryObj<typeof meta>;
const describe = (story: string) => ({ docs: { description: { story } } });

// The selected tab's page, the window's connection and the person's own requests.
export const Ready: Story = { args: { variant: 'ready' } };
export const Selecting: Story = { args: { variant: 'selecting' } };
export const Unresponsive: Story = { args: { variant: 'unresponsive' } };
export const Crashed: Story = { args: { variant: 'crashed' }, parameters: describe(
  'An agent is at work in a tab whose page has crashed. The foot of the sidebar shows the sign’s words and the crash, each on its own.') };
export const Unavailable: Story = { args: { variant: 'unavailable' } };
export const RequestRefused: Story = { args: { variant: 'error' } };
export const Loading: Story = { args: { variant: 'loading' } };
export const Empty: Story = { args: { variant: 'empty' } };
export const BrowserPage: Story = { args: { variant: 'ready' }, parameters: describe(
  'Copy and Cut are unavailable throughout the preview. Cut leaves the selected note text in place. Paste and ordinary editing remain available.') };

// The sign that an agent is at work in a tab.
export const AgentAtWork: Story = { args: { variant: 'agent' }, parameters: describe(
  'An agent is at work in the tab in front. Its row has the dot and the tint, the line runs under the toolbar, and the foot of the sidebar names the agent.') };
export const AgentAtWorkElsewhere: Story = { args: { variant: 'elsewhere' }, parameters: describe(
  'An agent is at work in a tab behind the one in front and in a tab of another profile. Both rows are marked. The toolbar has no line and the foot names no agent.') };
export const LongAgentName: Story = { args: { variant: 'long-name' }, parameters: describe(
  'A name that does not fit ends in an ellipsis on one line, and the words after it stand whole. With a second agent at work, the tooltip lists every name.') };

// The hint before an agent closes a tab.
export const AgentAboutToCloseTab: Story = { args: { variant: 'closing' }, parameters: describe(
  'Both the selected tab and a background tab have a Leave tab open button. The background profile’s live row appears before its saved name loads. Keep that tab without selecting it, or load the profile names while its hint is still showing. Neither action takes focus or restarts the hint.') };

// Profiles, the tab limit, long text and a short window.
export const OpeningProfile: Story = { args: { variant: 'opening-profile' }, parameters: describe(
  'The target card is highlighted at once and reads Opening profile… while its session starts. The current page stays.') };
export const ProfileCannotOpen: Story = { args: { variant: 'profile-failed' }, parameters: describe(
  'The current page stays and the sidebar says why the profile did not open.') };
export const SevenTabs: Story = { args: { variant: 'seven-tabs' }, parameters: describe(
  'New tab is disabled at seven open tabs, and its tooltip says to close a tab first.') };
export const LongTabTitle: Story = { args: { variant: 'long-title' }, parameters: describe(
  'A title that does not fit ends in an ellipsis, in the selected profile and in another one. The tooltip holds the full title.') };
export const HostConnectionLost: Story = { args: { variant: 'host-lost' }, parameters: describe(
  'A lost connection to the Browser host is an alert, and every request is unavailable.') };
export const ManyProfilesShortWindow: Story = { args: { variant: 'many-profiles' }, parameters: describe(
  'With twelve profiles in a short window the cards scroll. An agent with a long name is about to close the tab in front, and Leave tab open stays in view below the tab’s state.') };
