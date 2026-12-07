<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import SubscriptionCard from '../sections/SubscriptionCard.svelte';

  let props: ComponentProps<typeof SubscriptionCard> = $props();
</script>

<!-- SubscriptionCard renders a list item; SubscriptionList supplies the list in the application. -->
<ul class="card-frame" aria-label="Subscription accounts">
  <SubscriptionCard {...props} />
</ul>

<style>
  .card-frame { display: grid; list-style: none; margin: 0; padding: 0; max-width: 26rem; }
</style>
