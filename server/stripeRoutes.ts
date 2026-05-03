import { Router, type Request, type Response } from 'express';
import { stripeService } from './stripeService';
import { supabaseStorage } from './supabase-storage';
import { supabaseConfigured } from './supabase';
import { storage } from './storage';

const router = Router();

// Get available products with prices
router.get('/api/stripe/products', async (_req: Request, res: Response) => {
  try {
    const products = await stripeService.getProductsWithPrices();
    return res.json({ data: products });
  } catch (error: any) {
    console.error('Failed to fetch products:', error.message);
    return res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Create checkout session
router.post('/api/stripe/checkout', async (req: Request, res: Response) => {
  try {
    const { priceId, userId, email } = req.body;

    if (!priceId || !email) {
      return res.status(400).json({ error: 'priceId and email are required' });
    }

    // Look up or create Stripe customer
    let stripeCustomerId: string | undefined;

    if (userId && supabaseConfigured) {
      const user = await storage.getUserById(userId);
      stripeCustomerId = (user as any)?.stripe_customer_id;
    }

    if (!stripeCustomerId) {
      const customer = await stripeService.createCustomer(email, userId || email);
      stripeCustomerId = customer.id;

      // Persist stripe_customer_id if user is logged in
      if (userId && supabaseConfigured) {
        try {
          await storage.updateUser(userId, { stripe_customer_id: stripeCustomerId } as any);
        } catch {
          // Non-fatal
        }
      }
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const session = await stripeService.createCheckoutSession(
      stripeCustomerId,
      priceId,
      `${baseUrl}/checkout/success`,
      `${baseUrl}/checkout/cancel`
    );

    return res.json({ url: session.url });
  } catch (error: any) {
    console.error('Failed to create checkout session:', error.message);
    return res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Create customer portal session
router.post('/api/stripe/portal', async (req: Request, res: Response) => {
  try {
    const { userId, email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'email is required' });
    }

    let stripeCustomerId: string | undefined;
    if (userId && supabaseConfigured) {
      const user = await storage.getUserById(userId);
      stripeCustomerId = (user as any)?.stripe_customer_id;
    }

    if (!stripeCustomerId) {
      return res.status(404).json({ error: 'No Stripe customer found for this user' });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const portalSession = await stripeService.createCustomerPortalSession(
      stripeCustomerId,
      `${baseUrl}/account`
    );

    return res.json({ url: portalSession.url });
  } catch (error: any) {
    console.error('Failed to create portal session:', error.message);
    return res.status(500).json({ error: 'Failed to create portal session' });
  }
});

// Get subscription status for a user
router.get('/api/stripe/subscription', async (req: Request, res: Response) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.json({ subscription: null });
    }

    let stripeCustomerId: string | undefined;
    if (supabaseConfigured) {
      const user = await storage.getUserById(userId as string);
      stripeCustomerId = (user as any)?.stripe_customer_id;
    }

    if (!stripeCustomerId) {
      return res.json({ subscription: null });
    }

    const subscription = await stripeService.getSubscriptionByCustomerId(stripeCustomerId);
    return res.json({ subscription });
  } catch (error: any) {
    console.error('Failed to fetch subscription:', error.message);
    return res.status(500).json({ error: 'Failed to fetch subscription' });
  }
});

export default router;
