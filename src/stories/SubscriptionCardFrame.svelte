<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import SubscriptionCard from '../sections/SubscriptionCard.svelte';

  let props: ComponentProps<typeof SubscriptionCard> = $props();
  // Local story state: renaming and scoring change only this preview.
  let edits = $state<{ label?: string; userScore?: number }>({});
  const subscription = $derived({ ...props.subscription, ...edits.label !== undefined && { label: edits.label },
    ...edits.userScore !== undefined && { userScore: edits.userScore } });
  const view = $derived({
    ...props.view,
    saveUserScore: (_driver: string, _account: unknown, userScore: number) => { edits.userScore = userScore; },
  });

  async function onRename(_driver: string, _account: unknown, label: string) {
    if (label.toLowerCase().includes('fail')) throw new Error('The Driver could not save this name. Your text is kept.');
    edits.label = label;
  }
</script>

<!-- SubscriptionCard renders a list item; SubscriptionList supplies the list in the application. -->
<ul class="card-frame" aria-label="Subscription accounts">
  <SubscriptionCard {...props} {subscription} {view} onRename={props.onRename ?? onRename} />
</ul>

<style>
  .card-frame { display: grid; list-style: none; margin: 0; padding: 0; max-width: 26rem; }
</style>
