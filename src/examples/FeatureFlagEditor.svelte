<script lang="ts">
  import { untrack } from 'svelte';

  type Example = 'populated' | 'empty' | 'individual' | 'group-off' | 'group-on' | 'system-instructions-off'
    | 'git-identity-off' | 'git-identity-check' | 'test-authoring-individual' | 'test-execution-individual'
    | 'build-locations-individual'
    | 'skills-and-tools-individual' | 'corpus-authoring-individual' | 'background-jobs-individual'
    | 'external-work-individual' | 'selection-mode' | 'unreadable';
  type Row = {
    child?: boolean; dimmed?: boolean; key?: string; detail?: string; hooks?: readonly string[]; selectable?: boolean;
  };
  type Rule = { key: string; label: string; detail: string; hooks: readonly string[] };
  let { initial = 'populated', temporaryBuild = false }: { initial?: Example; temporaryBuild?: boolean } = $props();
  const tooltipID = $props.id();
  const modes = ['Off', 'Individual', 'On'] as const;
  const deliveries = ['Off', 'Check', 'On'] as const;
  const cueStopKey = 'agent_policy__cue_cards__stop_on_unread';
  const outlineKey = 'arbol_builds__temporary_outline';
  const promotionTestsKey = 'arbol_builds__limit_promotion_tests';
  const confineBuildsKey = 'agent_policy__forester__confine_build_outputs';
  const relayKey = 'local.deck-talk.forester-feed';
  const systemInstructionsKey = 'agent_policy__system_instructions';
  const reportedBugKey = systemInstructionsKey + '__require_reported_test_bug';
  const rerunApprovalKey = systemInstructionsKey + '__require_rerun_approval';
  const workflowOptInKey = systemInstructionsKey + '__require_workflow_opt_in';
  const embeddingApprovalKey = systemInstructionsKey + '__require_embedding_approval';
  const splitJobsKey = systemInstructionsKey + '__split_long_jobs';
  const publicationPrivacyKey = systemInstructionsKey + '__check_publication_privacy';
  const gitIdentityKey = 'agent_policy__git_identity';
  const commitCreditKey = gitIdentityKey + '__disallow_commit_attribution';
  const pullRequestCreditKey = gitIdentityKey + '__disallow_pr_attribution';
  const groups = [
    { id: 'forester', label: 'Forester', rules: [
      { key: 'agent_policy__forester__run', label: 'Run Forester', enabled: true,
        detail: 'Runs automatic checks and prepares Cue Cards. Session and prompt tracking continue when paused.',
        hooks: ['PreToolUse', 'PostToolUse', 'UserPromptSubmit', 'Stop'] },
      { key: 'agent_policy__forester__feed', label: 'Publish Forester Feed', enabled: true,
        detail: 'Publishes new Feed posts. Ledger recording and existing posts stay available when paused.',
        hooks: ['All Forester hooks'] },
      { key: 'agent_policy__native_launches__require_app_request', label: 'Require request to launch Arbol apps',
        detail: 'Requires an owner request before launching Elma, Seqoya, or Willo.',
        enabled: true, hooks: ['PreToolUse'] },
      { key: 'agent_policy__native_launches__require_browser_test_request', label: 'Require request to run Browser native tests',
        detail: 'Requires an owner request before running a Browser native test or smoke check.',
        enabled: true, hooks: ['PreToolUse'] },
      { key: 'agent_policy__cue_cards__delivery', label: 'Deliver Cue Cards', enabled: false,
        detail: 'Adds matching Cue Cards when a prompt is submitted.', hooks: ['UserPromptSubmit'] },
      { key: cueStopKey, label: 'Require reading before finishing', enabled: false,
        detail: 'Pauses turn completion once when required Cue Card material is unread.', hooks: ['Stop'] },
      { key: 'agent_policy__forester__wait_for_kimi_read_receipts', label: 'Wait for Kimi read receipts',
        detail: 'Waits up to half a second for late read receipts when Kimi checks for unread Cue Cards.',
        enabled: true, hooks: ['Stop'] },
      { key: 'agent_policy__forester__require_cue_reading', label: 'Require stale and overflow Cue Card reading',
        detail: 'Makes current source ranges and overflow files required reading. Off delivers them as optional references.',
        enabled: true, hooks: ['UserPromptSubmit', 'Stop'] },
      { key: 'agent_policy__forester__require_unfinished_leaf_step', label: 'Require an unfinished leaf step',
        detail: 'Checks the named plan step in forester intend and forester commit. Off accepts completed steps and steps with children.',
        enabled: true, hooks: [] },
      { key: 'agent_policy__forester__require_managed_commits', label: 'Require Forester for managed commits',
        detail: 'Refuses direct git commit in Mycel-enabled code checkouts. Off lets Git commit there directly.',
        enabled: true, hooks: ['PreToolUse', 'pre-commit'] },
      { key: 'agent_policy__forester__require_managed_pushes', label: 'Require Forester for managed pushes',
        detail: 'Refuses direct git push from Mycel-enabled code checkouts. Off lets Git push from there directly.',
        enabled: true, hooks: ['PreToolUse', 'pre-push'] },
      { key: 'agent_policy__forester__keep_shared_checkouts_on_main', label: 'Keep shared checkouts on main',
        detail: 'Refuses creating or renaming branches in Sylvan Stack shared checkouts and corpora.',
        enabled: true, hooks: ['PreToolUse'] },
      { key: 'agent_policy__forester__restrict_worktree_locations', label: 'Restrict worktree locations',
        detail: 'Limits new worktrees to .claude/worktrees or a folder outside every checkout and corpus.',
        enabled: true, hooks: ['PreToolUse'] },
      { key: 'agent_policy__forester__disallow_corpus_worktrees', label: 'Disallow corpus worktrees',
        detail: 'Refuses git worktree add in a corpus.',
        enabled: true, hooks: ['PreToolUse'] },
      { key: 'agent_policy__forester__protect_shared_branches', label: 'Protect shared branches from linked worktrees',
        detail: 'Keeps linked worktrees from committing on, pushing to, or renaming main and the shared checkout branch.',
        enabled: true, hooks: ['PreToolUse', 'pre-commit', 'pre-push'] },
      { key: 'agent_policy__forester__require_linked_tree_hooks', label: 'Require Git hooks in linked worktrees',
        detail: 'Refuses --no-verify and a different hooks path in linked worktrees.',
        enabled: true, hooks: ['PreToolUse', 'pre-commit', 'pre-push'] },
      { key: 'agent_policy__forester__restrict_linked_pushes_to_origin', label: 'Restrict linked worktree pushes to origin',
        detail: 'Limits pushes from linked worktrees to origin at its configured address.',
        enabled: true, hooks: ['PreToolUse', 'pre-push'] },
      { key: 'agent_policy__forester__require_clean_finished_release', label: 'Require a clean territory for a finished release',
        detail: 'Refuses forester release --reason finished while the territory has uncommitted files. Off releases the booking and leaves those files in the checkout.',
        enabled: true, hooks: [] },
      { key: 'agent_policy__forester__checkpoint_stopped_releases', label: 'Checkpoint and restore files on a stopped release',
        detail: 'Saves the uncommitted files of a booking released as stopped or by its session ending, then restores the checkout. Off leaves the files in place.',
        enabled: true, hooks: ['SessionEnd'] },
      { key: 'agent_policy__forester__require_registered_publication_route', label: 'Require the registered checkout and default branch to publish',
        detail: 'Refuses a new forester commit plan made with other Mycel settings or on a branch that publishes elsewhere than the default branch. Off accepts both.',
        enabled: true, hooks: [] },
      { key: 'agent_policy__forester__require_beat_step_for_managed_code', label: 'Require a Beat step for Mycel-enabled code',
        detail: 'Requires a Beat booking and a named plan step for an Intention on Mycel-enabled code. Off also accepts an Intention without a step.',
        enabled: true, hooks: [] },
      { key: 'agent_policy__forester__require_matching_requirement_origin', label: 'Require a matching requirement Origin',
        detail: 'Requires an Origin that resolves to a requirement named by the plan step. Off accepts a Step Intention without one.',
        enabled: true, hooks: [] },
      { key: 'agent_policy__forester__show_build_output_reminder', label: 'Show build output reminder',
        detail: 'Reminds the agent once per session where to put temporary builds and when they are cleaned up.',
        enabled: true, hooks: ['PreToolUse'] },
      { key: confineBuildsKey, label: 'Confine temporary output to the allocated workspace',
        detail: 'Limits writes within the temporary Build root to the allocated run in forester builds run.',
        enabled: true, hooks: [] },
      { key: 'agent_policy__forester__protect_installed_builds', label: 'Protect installed registries during temporary Builds',
        detail: 'Blocks writes to the installed Arbol and Mycel Build registries in forester builds run.',
        enabled: true, hooks: [] },
      { key: 'agent_policy__forester__require_active_saga_arc', label: 'Require an active Saga and Arc',
        detail: 'Checks Saga and Arc start conditions in forester beat take and forester beat next.', enabled: true, hooks: ['UserPromptSubmit'] },
      { key: 'agent_policy__forester__enforce_beat_prerequisites', label: 'Respect Beat order and prerequisites',
        detail: 'Requires finished prerequisites when forester beat take or forester beat next selects a Beat.', enabled: true, hooks: ['UserPromptSubmit'] },
      { key: 'agent_policy__forester__prevent_duplicate_beat_work', label: 'Prevent duplicate work on a Beat',
        detail: 'Checks shared ownership in forester beat take and forester beat next. The owning chat can resume.', enabled: true, hooks: ['UserPromptSubmit'] },
      { key: 'agent_policy__forester__reserve_saga_closure', label: 'Reserve Saga closure for the owner',
        detail: 'Makes forester refresh-status stop at Ready to Close once the Saga’s Arcs are Done.', enabled: true, hooks: ['UserPromptSubmit'] },
      { key: 'agent_policy__forester__continue_unfinished_work', label: 'Continue unfinished work in opted-in chats',
        detail: 'Requests continuation after a qualifying unfinished reply in an opted-in chat. Applies at native Stop and after Pi settles.', enabled: true, hooks: ['Stop'] },
      { key: 'agent_policy__forester__clarify_unresolved_blocker', label: 'Clarify an unresolved blocker',
        detail: 'Asks about an unclear blocker in an opted-in chat. Applies at native Stop and after Pi settles.', enabled: true, hooks: ['Stop'] },
    ] },
    { id: 'system-instructions', label: 'System Instructions', rules: [
      { key: systemInstructionsKey + '__require_validation_summary', label: 'Require a validation summary', enabled: false,
        detail: 'Asks Steady agents to report checks and results after changing code.', hooks: [] },
      { key: systemInstructionsKey + '__state_assumptions', label: 'Require consequential assumptions to be stated', enabled: false,
        detail: 'Asks Steady agents to state consequential assumptions in their final response.', hooks: [] },
      { key: systemInstructionsKey + '__require_dependency_approval', label: 'Require approval for new dependencies', enabled: false,
        detail: 'Requires owner approval before Steady agents add a runtime dependency.', hooks: [] },
      { key: systemInstructionsKey + '__limit_edit_scope', label: 'Limit edits to the requested scope', enabled: false,
        detail: 'Keeps unrelated cleanup, refactoring, and formatting out of the change.', hooks: [] },
      { key: systemInstructionsKey + '__require_fix_evidence', label: 'Require evidence before declaring a fix', enabled: false,
        detail: 'Asks for evidence from the affected entry point before calling a bug fixed.', hooks: [] },
      { key: systemInstructionsKey + '__cite_sources_for_findings', label: 'Cite sources for findings', enabled: false,
        detail: 'Asks for file and line references or document sections in research and reviews.', hooks: [] },
      { key: systemInstructionsKey + '__require_migration_rollback', label: 'Require a rollback plan for migrations', enabled: false,
        detail: 'Asks Steady agents to explain recovery before applying a schema or data migration.', hooks: [] },
      { key: systemInstructionsKey + '__require_specified_behavior', label: 'Require specified behavior', enabled: true,
        detail: 'Pauses planning when the requested behavior has no specification. Applies at Steady Intake, in Forester Cue Cards, and in forester instructions.', hooks: [] },
      { key: systemInstructionsKey + '__check_owner_goal_conflicts', label: 'Pause on an Owner Goal conflict', enabled: true,
        detail: 'Asks the owner to resolve a conflict with an active Owner Goal. Applies at Steady Intake, in Forester Cue Cards, and in forester instructions.', hooks: [] },
      { key: systemInstructionsKey + '__limit_delivery_scope', label: 'Limit delivery to agreed work', enabled: true,
        detail: 'Keeps delivery Beats within the agreed implementation and Build. Applies at Steady Intake, in Forester Cue Cards, and in forester instructions.', hooks: [] },
      { key: systemInstructionsKey + '__separate_extra_work', label: 'Keep extra work out of delivery dependencies', enabled: true,
        detail: 'Keeps extra testing, review, and qualification outside the delivery order. Applies at Steady Intake, in Forester Cue Cards, and in forester instructions.', hooks: [] },
      { key: systemInstructionsKey + '__require_delegation_request', label: 'Require authorization to delegate', enabled: true,
        detail: 'Adds the delegation authorization instruction at Steady Intake and in Forester-managed native prompts.', hooks: [] },
      { key: reportedBugKey, label: 'Require an owner-reported bug for retained tests', enabled: true,
        detail: 'Requires a specific bug the owner found and reported before keeping a regression test.', hooks: [] },
      { key: systemInstructionsKey + '__limit_unit_diagnostics', label: 'Limit diagnostics to focused temporary unit tests', enabled: true,
        detail: 'Keeps unit diagnostics focused on the implementation issue and discards temporary source.', hooks: [] },
      { key: systemInstructionsKey + '__exclude_integration_and_mocks', label: 'Exclude integration tests and mocks', enabled: true,
        detail: 'Keeps integration tests and mocks outside implementation Beats.', hooks: [] },
      { key: systemInstructionsKey + '__require_verification_scope', label: 'Require scope for behavioral verification', enabled: true,
        detail: 'At Steady Intake, asks for explicit scope before behavioral verification outside the promotion unit selection.', hooks: [] },
      { key: systemInstructionsKey + '__require_mid_tier_scope', label: 'Require scope for mid-tier tests', enabled: true,
        detail: 'At Steady Intake, requires an explicit mid-tier request even when other verification is in scope.', hooks: [] },
      { key: rerunApprovalKey, label: 'Require fresh approval for applicable reruns', enabled: true,
        detail: 'At Steady Intake, requires fresh approval for reruns when the component requires per-run consent.', hooks: [] },
      { key: systemInstructionsKey + '__require_applicable_runbooks', label: 'Require applicable skills and runbooks', enabled: true,
        detail: 'Requires consulting the applicable skill or runbook at Steady Intake and in Forester guidance.', hooks: [] },
      { key: systemInstructionsKey + '__require_prescribed_tool', label: 'Require the prescribed tool', enabled: true,
        detail: 'Applies the local tool-choice rule, including the Cloudflare CLI and Wrangler exception.', hooks: [] },
      { key: workflowOptInKey, label: 'Require explicit workflow activation', enabled: true,
        detail: 'Requires an explicit request for opt-in workflows such as Nex Colab and session-wide learn mode.', hooks: [] },
      { key: systemInstructionsKey + '__require_corpus_placement', label: 'Require corpus placement and authoring rules', enabled: true,
        detail: 'Places authored documents in the resolved corpus and follows its authoring conventions.', hooks: [] },
      { key: systemInstructionsKey + '__exclude_runtime_output', label: 'Keep runtime output outside the corpus', enabled: true,
        detail: 'Keeps temporary output, packages, caches, and raw runtime evidence outside authored corpus files.', hooks: [] },
      { key: systemInstructionsKey + '__require_valid_source_refs', label: 'Require valid Source Refs', enabled: true,
        detail: 'Requires supported Source Refs that resolve to the sources of authored claims.', hooks: [] },
      { key: systemInstructionsKey + '__require_ingest_approval', label: 'Require ingest authorization', enabled: true,
        detail: 'Requires the owner’s approval for the repository and scope of a Mycel ingest.', hooks: [] },
      { key: embeddingApprovalKey, label: 'Require embedding authorization', enabled: true,
        detail: 'Requires the owner’s approval for the Mycel embedding pass separately from ingest.', hooks: [] },
      { key: systemInstructionsKey + '__require_pin_evidence', label: 'Require evidence for provenance pin changes', enabled: true,
        detail: 'Requires conformance evidence before changing provenance pins or confirming claims.', hooks: [] },
      { key: splitJobsKey, label: 'Split long jobs where supported', enabled: true,
        detail: 'Asks agents to split work that may run past five minutes into the smallest practical steps.', hooks: [] },
      { key: systemInstructionsKey + '__record_long_job_owner', label: 'Record long jobs with their owner', enabled: true,
        detail: 'Asks agents to record long jobs with their Beat ID or the Outside Sagas prefix, including indivisible jobs.', hooks: [] },
      { key: systemInstructionsKey + '__limit_jobs_to_one_repo', label: 'Limit Mycel jobs to one repository', enabled: true,
        detail: 'Scopes each Mycel ingest or embedding invocation to one repository, regardless of duration.', hooks: [] },
      { key: systemInstructionsKey + '__sync_design_system', label: 'Synchronize Arbol UI changes', enabled: true,
        detail: 'Asks agents to update the Arbol design-system reference with observable UI changes.', hooks: [] },
      { key: publicationPrivacyKey, label: 'Check privacy before publication', enabled: true,
        detail: 'Asks agents to check material for credentials and private data before an authorized publication.', hooks: [] },
      { key: systemInstructionsKey + '__redact_production_logs', label: 'Redact production log reports', enabled: true,
        detail: 'Asks agents to redact guest and personal details from production log evidence in reports.', hooks: [] },
      { key: systemInstructionsKey + '__queue_pr_findings', label: 'Queue PR findings for human posting', enabled: true,
        detail: 'Keeps pull request findings in the review queue for the human reviewer to post.', hooks: [] },
      { key: systemInstructionsKey + '__pause_at_application_review', label: 'Stop at application review', enabled: true,
        detail: 'Stops job applications at the final review screen for the owner.', hooks: [] },
    ] },
    { id: 'git-identity', label: 'Git identity', rules: [
      { key: gitIdentityKey + '__require_owner_identity', label: 'Require the configured Git identity',
        detail: 'On tells agents to use the configured author and committer identity. Check refuses a commit that carries another one.',
        enabled: true, hooks: ['PreToolUse', 'commit-msg'] },
      { key: commitCreditKey, label: 'Exclude agent credit from commits',
        detail: 'On tells agents to omit agent credit from commit messages and trailers. Check refuses a commit message that has it.',
        enabled: true, hooks: ['PreToolUse', 'commit-msg'] },
      { key: pullRequestCreditKey, label: 'Exclude agent credit from pull requests',
        detail: 'On tells agents to omit agent credit from pull request titles and descriptions. Check refuses a pull request that has it.',
        enabled: true, hooks: ['PreToolUse'] },
      { key: gitIdentityKey + '__require_history_rewrite_request', label: 'Require a request for identity rewrites',
        detail: 'On tells agents to get the owner’s request before rewriting identity or attribution history. Check refuses the first rewrite of a chat.',
        enabled: true, hooks: ['PreToolUse'] },
    ] },
    { id: 'builds', label: 'Builds', rules: [
      { key: outlineKey, label: 'Show temporary Build outline', enabled: true,
        detail: 'Outlines preview and candidate windows in orange.', hooks: [] },
      { key: promotionTestsKey, label: 'Keep stable promotion test-free by default', enabled: true,
        detail: 'Sets the default for arbol-builds promote. Off selects the candidate’s unit tests.', hooks: [] },
      { key: 'arbol_builds__require_stable_install_paths', label: 'Require stable installation locations', enabled: true,
        detail: 'Requires physical destinations in arbol-builds release and promote. Off allows supported aliases within the same managed area.', hooks: [] },
    ] },
  ] as const;
  type GroupID = (typeof groups)[number]['id'];
  type GroupMode = (typeof modes)[number];
  type Delivery = (typeof deliveries)[number];

  const individualModes: Record<GroupID, GroupMode> = {
    forester: 'Individual', 'system-instructions': 'Individual', 'git-identity': 'Individual', builds: 'Individual',
  };
  let groupModes = $state({ ...individualModes });
  let rules = $state<Record<string, boolean>>({});
  // The saved choice between Check and On. A rule keeps it while it is Off.
  let checks = $state<Record<string, boolean>>({});
  let relayEnabled = $state(false);
  let relayDetail = $derived('Forwards Forester Feed posts to the Stream Deck. '
    + (relayEnabled ? 'The relay is running.' : 'Paused in macOS.'));
  let outlined = $derived(temporaryBuild && (groupModes.builds === 'Individual'
    ? rules[outlineKey] : groupModes.builds === 'On'));
  let flags = $state([
    { key: 'sample_compact_view', enabled: false },
    { key: 'sample_preview', enabled: true },
  ]);
  let selecting = $state(false);
  let selected = $state<string[]>([]);
  let selectedKeys = $derived(initial === 'unreadable' ? [] : [
    ...groups.flatMap(group => group.rules.map(rule => rule.key)),
    ...flags.map(flag => flag.key),
  ].filter(key => selected.includes(key)));

  function toggleSelection(key: string) {
    selecting = true;
    selected = selected.includes(key)
      ? selected.filter(selectedKey => selectedKey !== key)
      : [...selected, key];
  }

  function cancelSelection() {
    selecting = false;
    selected = [];
  }

  function setSelected(enabled: boolean) {
    for (const key of selectedKeys) {
      if (key in rules) rules[key] = enabled;
      const flag = flags.find(flag => flag.key === key);
      if (flag) flag.enabled = enabled;
    }
  }

  function copyCodes() {
    navigator.clipboard?.writeText(selectedKeys.join(',')).catch(() => {});
  }

  function deliveryOf(key: string): Delivery {
    if (!rules[key]) return 'Off';
    return checks[key] ? 'Check' : 'On';
  }

  function setDelivery(key: string, delivery: Delivery) {
    rules[key] = delivery !== 'Off';
    if (delivery !== 'Off') checks[key] = delivery === 'Check';
  }

  function reset(example: Example) {
    const foresterMode = example === 'group-off' ? 'Off' : example === 'group-on' ? 'On' : 'Individual';
    groupModes = {
      ...individualModes,
      forester: foresterMode,
      'system-instructions': example === 'system-instructions-off' ? 'Off' : 'Individual',
      'git-identity': example === 'git-identity-off' ? 'Off' : 'Individual',
    };
    rules = Object.fromEntries(groups.flatMap(group => group.rules.map(rule => [rule.key, rule.enabled])));
    rules[cueStopKey] = example === 'individual' || example === 'group-off' || example === 'group-on';
    if (example === 'git-identity-off') rules[commitCreditKey] = false;
    checks = example === 'git-identity-check' ? { [commitCreditKey]: true, [pullRequestCreditKey]: true } : {};
    if (example === 'test-authoring-individual') rules[reportedBugKey] = false;
    if (example === 'test-execution-individual') {
      rules[rerunApprovalKey] = false;
      rules[promotionTestsKey] = false;
    }
    if (example === 'build-locations-individual') rules[confineBuildsKey] = false;
    if (example === 'skills-and-tools-individual') rules[workflowOptInKey] = false;
    if (example === 'corpus-authoring-individual') rules[embeddingApprovalKey] = false;
    if (example === 'background-jobs-individual') rules[splitJobsKey] = false;
    if (example === 'external-work-individual') rules[publicationPrivacyKey] = false;
    flags = example === 'empty' ? [] : [
      { key: 'sample_compact_view', enabled: false },
      { key: 'sample_preview', enabled: true },
    ];
    selecting = example === 'selection-mode';
    selected = selecting
      ? [...groups[2].rules.map(rule => rule.key), promotionTestsKey, 'sample_preview']
      : [];
  }

  // The reset reads state it has just written, so only a new example may run it again.
  $effect(() => {
    const example = initial;
    untrack(() => reset(example));
  });

</script>

{#snippet flagRow(title: string, enabled: boolean, onclick: () => void, row: Row = {})}
  {@const descriptionID = tooltipID + '-description-' + row.key}
  {@const keyID = tooltipID + '-' + row.key}
  <div class="flag-line" class:child={row.child}>
  {#if selecting && row.selectable && row.key}
    <input type="checkbox" aria-label={title} checked={selected.includes(row.key)}
      onchange={() => toggleSelection(row.key!)} />
  {/if}
  <button type="button" class="flag-row" class:dimmed={row.dimmed}
    role="switch" aria-checked={enabled} aria-label={title}
    aria-describedby={row.key ? (row.detail ? descriptionID + ' ' + keyID : keyID) : undefined}
    onclick={(event) => event.metaKey && row.selectable && row.key ? toggleSelection(row.key) : onclick()}>
    <span class="flag-label" class:detailed={row.detail}>
      <span>{title}</span>
      {#if row.detail}
        <span id={descriptionID} class="flag-description">
          {row.detail}
          {#if row.hooks?.length}<span class="flag-hooks">{row.hooks.join(' · ')}</span>{/if}
        </span>
      {/if}
    </span>
    <span class="track" class:on={enabled} aria-hidden="true"><span></span></span>
    {#if row.key}<span id={keyID} class="tooltip-text flag-key" role="tooltip">{row.key}</span>{/if}
  </button>
  </div>
{/snippet}

{#snippet deliveryRow(rule: Rule, dimmed: boolean)}
  {@const descriptionID = tooltipID + '-description-' + rule.key}
  {@const keyID = tooltipID + '-' + rule.key}
  <div class="flag-line child">
    {#if selecting}
      <input type="checkbox" aria-label={rule.label} checked={selected.includes(rule.key)}
        onchange={() => toggleSelection(rule.key)} />
    {/if}
    <div class="flag-row delivery" class:dimmed>
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <span class="flag-label detailed" onclick={(event) => { if (event.metaKey) toggleSelection(rule.key); }}>
        <span>{rule.label}</span>
        <span id={descriptionID} class="flag-description">
          {rule.detail}
          <span class="flag-hooks">{rule.hooks.join(' · ')}</span>
        </span>
      </span>
      <div class="group-mode" role="radiogroup" aria-label={rule.label}
        aria-describedby={descriptionID + ' ' + keyID}>
        {#each deliveries as delivery (delivery)}
          <label class="segment">
            <input type="radio" name={tooltipID + '-' + rule.key} value={delivery}
              checked={deliveryOf(rule.key) === delivery} onchange={() => setDelivery(rule.key, delivery)} />
            <span>{delivery}</span>
          </label>
        {/each}
      </div>
      <span id={keyID} class="tooltip-text flag-key" role="tooltip">{rule.key}</span>
    </div>
  </div>
{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<section class="flags-window" class:outlined
  onkeydown={(event) => { if (selecting && event.key === 'Escape') cancelSelection(); }}>
  <header>
    <span class="window-controls" aria-hidden="true"><i></i><i></i><i></i></span>
    <h2>Arbol Flags</h2>
  </header>
  {#if initial === 'unreadable'}
    <p role="alert">Could not read the flag profile.</p>
  {/if}
  <div class="rows">
    {#if initial !== 'unreadable'}
      {#each groups as group (group.id)}
        <div class="flag-row group">
          <span>{group.label}</span>
          <div class="group-mode" role="radiogroup" aria-label={group.label}>
            {#each modes as mode (mode)}
              <label class="segment">
                <input type="radio" name={tooltipID + '-' + group.id} value={mode} bind:group={groupModes[group.id]} />
                <span>{mode}</span>
              </label>
            {/each}
          </div>
        </div>
        {#each group.rules as rule (rule.key)}
          {#if group.id === 'git-identity'}
            {@render deliveryRow(rule, groupModes[group.id] === 'Off')}
          {:else}
            {@render flagRow(rule.label, rules[rule.key], () => rules[rule.key] = !rules[rule.key], {
              child: true, dimmed: groupModes[group.id] === 'Off', key: rule.key, detail: rule.detail, hooks: rule.hooks,
              selectable: true,
            })}
          {/if}
        {/each}
      {/each}
    {/if}
    <div class="flag-row group" role="heading" aria-level="3">Deck Talk</div>
    {@render flagRow('Relay Forester Feed', relayEnabled, () => relayEnabled = !relayEnabled, {
      child: true, key: relayKey, detail: relayDetail,
    })}
    {#if initial !== 'unreadable'}
      {#each flags as flag (flag.key)}
        {@render flagRow(flag.key, flag.enabled, () => flag.enabled = !flag.enabled, {
          key: flag.key, selectable: true,
        })}
      {/each}
    {/if}
  </div>
  {#if selecting}
    <footer class="selection-bar">
      <button type="button" aria-keyshortcuts="Escape" onclick={cancelSelection}>Cancel</button>
      <span class="selection-spacer"></span>
      <button type="button" disabled={!selectedKeys.length} title="Copies the selected flag codes, separated by commas."
        onclick={copyCodes}>Copy Codes</button>
      <button type="button" disabled={!selectedKeys.length} onclick={() => setSelected(false)}>Disable Selected</button>
      <button type="button" disabled={!selectedKeys.length} onclick={() => setSelected(true)}>Enable Selected</button>
    </footer>
  {/if}
</section>

<style>
  .flags-window {
    inline-size: min(100%, 520px);
    min-block-size: 180px;
    background: var(--canvas);
    color: var(--text);
  }
  .flags-window.outlined { outline: 3px solid var(--temporary-build); outline-offset: -3px; }
  header {
    display: grid;
    place-items: center;
    min-block-size: 40px;
    position: relative;
  }
  h2 { font-size: 14px; font-weight: 600; margin: 0; }
  .window-controls { position: absolute; inset-inline-start: 14px; display: flex; gap: 7px; }
  .window-controls i { inline-size: 10px; block-size: 10px; border-radius: 50%; background: #ff5f57; }
  .window-controls i:nth-child(2) { background: #febc2e; }
  .window-controls i:nth-child(3) { background: #28c840; }
  .rows { display: grid; gap: 4px; padding: 8px 20px; }
  .flag-line { display: flex; align-items: center; gap: 8px; }
  .flag-line > .flag-row { flex: 1; min-inline-size: 0; }
  .flag-row {
    min-block-size: 34px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border: 0;
    background: transparent;
    color: inherit;
    text-align: start;
    font: inherit;
    padding: 0;
    cursor: pointer;
    position: relative;
  }
  .flag-row:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 4px; }
  .group { cursor: default; font-weight: 600; }
  input[type='checkbox'] { margin: 0; accent-color: var(--accent); }
  .group-mode {
    display: flex;
    padding: 2px;
    border-radius: 6px;
    background: color-mix(in srgb, var(--text) 10%, var(--canvas));
    font-size: 12px;
    font-weight: 400;
  }
  .segment { position: relative; cursor: pointer; }
  .segment input { position: absolute; opacity: 0; }
  .segment span { display: block; padding: 2px 9px; border-radius: 4px; }
  .segment input:checked + span { background: var(--canvas); box-shadow: 0 1px 3px #0002; }
  .segment input:focus-visible + span { outline: 2px solid var(--accent); }
  .delivery { cursor: default; }
  .delivery .flag-label { flex: 1; }
  .delivery .group-mode { flex: none; }
  .dimmed .group-mode { opacity: 0.6; }
  .child { padding-inline-start: 17px; }
  .flag-label { display: grid; gap: 3px; }
  .flag-label.detailed { padding-block: 5px; }
  .flag-description { color: var(--muted); font: 11px/15px system-ui, sans-serif; }
  .dimmed { color: var(--muted); }
  .dimmed .track { opacity: 0.6; }
  .dimmed .track.on { background: var(--muted); }
  .track {
    display: flex;
    align-items: center;
    flex: 0 0 38px;
    min-block-size: 22px;
    border-radius: 999px;
    padding: 0 3px;
    background: var(--muted);
    box-sizing: border-box;
  }
  .track span { block-size: 16px; inline-size: 16px; border-radius: 50%; background: #fff; }
  .track.on { background: #2eae52; justify-content: flex-end; }
  .flag-key {
    left: auto;
    inset-inline-start: 0;
    pointer-events: none;
    box-sizing: border-box;
    min-width: 0;
    inline-size: max-content;
    max-inline-size: 100%;
    overflow-wrap: anywhere;
    border-radius: 6px;
    padding: 4px 9px;
    font: 11px/16px monospace;
  }
  .flag-key::after {
    content: '';
    position: absolute;
    top: 100%;
    inset-inline-start: 12px;
    border-inline: 5px solid transparent;
    border-top: 5px solid var(--text);
  }
  .flag-hooks { display: block; margin-block-start: 3px; font: 10px/13px monospace; }
  .flag-row:hover .flag-key,
  .rows:not(:has([role='switch']:hover)) .flag-row:focus-visible .flag-key,
  .rows:not(:has([role='switch']:hover)) .delivery:has(input:focus-visible) .flag-key { display: block; }
  [role="alert"] { margin: 8px 20px; }
  .selection-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    min-block-size: 48px;
    padding: 0 20px;
    border-top: 1px solid var(--border);
  }
  .selection-spacer { flex: 1; }
  .selection-bar button {
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 3px 10px;
    background: var(--canvas);
    color: inherit;
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }
  .selection-bar button:disabled { opacity: 0.5; cursor: default; }
  .selection-bar button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
</style>
