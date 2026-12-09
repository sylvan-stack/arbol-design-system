import type { Meta, StoryObj } from '@storybook/svelte-vite';
import Component from '../examples/FeatureFlagEditor.svelte';

const meta = {
  title: 'Native/Arbol Flags',
  component: Component,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: 'Standalone macOS flag editor with sample Forester, System Instructions, Git identity, Build, and Deck Talk relay settings.' } } },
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
    + 'Cue Card reading obligations and the CLI’s unfinished leaf requirement each have their own switch. '
    + 'Eight Git switches list the Git hooks that apply them. '
    + 'Two release switches cover leftover files at a finished release and checkpoints at a stopped release. '
    + 'One publication switch covers the registered checkout and the default branch. '
    + 'Two planning switches cover the Beat step and the requirement Origin for Mycel-enabled code. '
    + 'Four Saga switches cover eligibility, prerequisites, shared claims, and owner closure. '
    + 'Unfinished replies and unclear blockers have individual switches for chats that opt in.',
  } } },
};
export const GroupOff: Story = {
  args: { initial: 'group-off' },
  parameters: { docs: { description: { story:
    'Forester is Off. Show build output reminder retains its saved switch position for Individual mode.',
  } } },
};
export const GroupOn: Story = { args: { initial: 'group-on' } };
export const SystemInstructionsOff: Story = {
  args: { initial: 'system-instructions-off' },
  parameters: { docs: { description: { story:
    'The System Instructions override is Off. Switch back to Individual to apply the saved planning and delivery settings.',
  } } },
};
export const Unreadable: Story = { args: { initial: 'unreadable' } };
export const GitIdentityOff: Story = {
  args: { initial: 'git-identity-off' },
  parameters: { docs: { description: { story:
    'Git identity is Off. Switch back to Individual to apply the saved commit and pull request attribution settings independently.',
  } } },
};
export const GitIdentityCheck: Story = {
  args: { initial: 'git-identity-check' },
  parameters: { docs: { description: { story:
    'Each Git identity rule has Off, Check, and On. The two agent-credit rules are set to Check, which leaves their '
    + 'instructions out of prompts. Forester checks the commit or pull request and returns the rule when it is broken.',
  } } },
};
export const TestAuthoringIndividual: Story = {
  args: { initial: 'test-authoring-individual' },
  parameters: { docs: { description: { story:
    'In Individual mode, the retained-test instruction is off and the two implementation test instructions are on.',
  } } },
};
export const TestExecutionIndividual: Story = {
  args: { initial: 'test-execution-individual' },
  parameters: { docs: { description: { story:
    'In Individual mode, the behavioral and mid-tier scope instructions are on and the rerun approval instruction is off. '
    + 'The Builds switch is off, selecting the unit-test default for arbol-builds promote.',
  } } },
};
export const BuildLocationsIndividual: Story = {
  args: { initial: 'build-locations-individual' },
  parameters: { docs: { description: { story:
    'In Individual mode, the Forester runner’s workspace restriction is off and its installed-registry protection is on. '
    + 'The separate Builds setting applies to arbol-builds release and promote.',
  } } },
};
export const SkillsAndToolsIndividual: Story = {
  args: { initial: 'skills-and-tools-individual' },
  parameters: { docs: { description: { story:
    'In Individual mode, the skill and tool-choice instructions are on and the workflow activation instruction is off.',
  } } },
};
export const CorpusAuthoringIndividual: Story = {
  args: { initial: 'corpus-authoring-individual' },
  parameters: { docs: { description: { story:
    'In Individual mode, the ingest authorization and provenance evidence instructions are on and the embedding authorization instruction is off.',
  } } },
};
export const BackgroundJobsIndividual: Story = {
  args: { initial: 'background-jobs-individual' },
  parameters: { docs: { description: { story:
    'In Individual mode, long-job recording and single-repository Mycel scope are on and job splitting is off.',
  } } },
};
export const ExternalWorkIndividual: Story = {
  args: { initial: 'external-work-individual' },
  parameters: { docs: { description: { story:
    'In Individual mode, the PR findings queue instruction is on and the publication privacy check is off.',
  } } },
};
export const SelectionMode: Story = {
  args: { initial: 'selection-mode' },
  parameters: { docs: { description: { story:
    'Command-click a flag to start selection mode. Each flag shows a checkbox, and group headers keep only their mode '
    + 'control. Copy Codes copies the selected codes separated by commas. Cancel or Escape ends selection mode.',
  } } },
};
