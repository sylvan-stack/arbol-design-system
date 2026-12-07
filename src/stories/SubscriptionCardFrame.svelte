<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import SubscriptionCard from '../sections/SubscriptionCard.svelte';
  import { subscriptionKey } from '../sections/seqoya-subscriptions';

  let props: ComponentProps<typeof SubscriptionCard> = $props();
  // Local story state: renaming, scoring and opening usage change only this preview.
  let edits = $state<{ label?: string; userScore?: number; opened?: boolean }>({});
  const subscription = $derived({ ...props.subscription, ...edits.label !== undefined && { label: edits.label },
    ...edits.userScore !== undefined && { userScore: edits.userScore } });
  const view = $derived({
    ...props.view,
    saveUserScore: (_driver: string, _account: unknown, userScore: number) => { edits.userScore = userScore; },
    ...edits.opened && { usageOpened: {
      key: subscriptionKey(props.driver, subscription.id), createdAt: subscription.createdAt, family: subscription.family,
    } },
  });

  async function onRename(_driver: string, _account: unknown, label: string) {
    if (label.toLowerCase().includes('fail')) throw new Error('The Driver could not save this name. Your text is kept.');
    edits.label = label;
  }
</script>

<!-- SubscriptionCard renders a list item; SubscriptionList supplies the list in the application. -->
<ul class="card-frame" aria-label="Subscription accounts">
  <SubscriptionCard {...props} {subscription} {view} onRename={props.onRename ?? onRename}
    onOpenUsage={props.onOpenUsage ?? (() => { edits.opened = true; })} />
</ul>

<style>
  .card-frame { display: grid; list-style: none; margin: 0; padding: 0; max-width: 26rem; }
</style>
