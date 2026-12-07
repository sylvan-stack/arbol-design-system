<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import SubscriptionList from '../sections/SubscriptionList.svelte';
  import { subscriptionKey, type SubscriptionRecord, type SubscriptionView } from '../sections/seqoya-subscriptions';

  let { loaded, ...props }: ComponentProps<typeof SubscriptionList> & { loaded: SubscriptionView } = $props();
  // Local story state: refreshing, renaming, scoring and opening usage change only this preview.
  let current = $state<SubscriptionView>();
  const view = $derived(current ?? props.view ?? loaded);

  function updateAccount(driver: string, account: SubscriptionRecord, edit: Pick<Partial<SubscriptionRecord>, 'label' | 'userScore'>) {
    current = { ...view, listing: view.listing && { drivers: view.listing.drivers.map(entry =>
      entry.driver !== driver ? entry : {
        ...entry, subscriptions: entry.subscriptions?.map(row => row.id === account.id ? { ...row, ...edit } : row),
      }) } };
  }

  async function onRenameSubscription(driver: string, account: SubscriptionRecord, label: string) {
    if (view.usageRequests?.[subscriptionKey(driver, account.id)]?.error) {
      throw new Error('The Driver could not save this name. Your text is kept.');
    }
    updateAccount(driver, account, { label });
  }
</script>

<SubscriptionList {...props} onRefresh={() => { current = loaded; }} {onRenameSubscription}
  view={{ ...view, saveUserScore: (driver, account, userScore) => updateAccount(driver, account, { userScore }) }}
  onOpenUsage={(driver, subscription) => { current = {
    ...view, usageLinkErrors: { [subscriptionKey(driver, subscription)]: 'Opening this subscription’s usage requires the App.' },
  }; }} />
