import { getUncachableStripeClient } from './stripeClient';

async function createProducts() {
  try {
    const stripe = await getUncachableStripeClient();

    console.log('Creating products and prices in Stripe...');

    const existingProducts = await stripe.products.search({
      query: "name:'Pro Plan' AND active:'true'"
    });

    if (existingProducts.data.length > 0) {
      console.log('Pro Plan product already exists. Skipping creation.');
      console.log(`Existing product ID: ${existingProducts.data[0].id}`);
      const prices = await stripe.prices.list({ product: existingProducts.data[0].id, active: true });
      prices.data.forEach(p => console.log(`  Price: ${p.id} — ${p.unit_amount} ${p.currency} / ${(p.recurring as any)?.interval}`));
      return;
    }

    const proProduct = await stripe.products.create({
      name: 'Pro Plan',
      description: 'Unlimited TikTok transcriptions with advanced AI analysis',
    });
    console.log(`Created product: ${proProduct.name} (${proProduct.id})`);

    const monthlyPrice = await stripe.prices.create({
      product: proProduct.id,
      unit_amount: 999,
      currency: 'usd',
      recurring: { interval: 'month' },
    });
    console.log(`Created monthly price: $9.99/month (${monthlyPrice.id})`);

    console.log('\nAll done! Run this in your app to sync: syncBackfill()');
  } catch (error: any) {
    console.error('Error creating products:', error.message);
    process.exit(1);
  }
}

createProducts();
