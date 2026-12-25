const STRIPE_API = 'https://api.stripe.com/v1';

export const isStripeConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY);

/** Appelle Stripe ; lève une erreur avec son message si la demande est refusée. */
export async function stripeRequest<T>(
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  params: Record<string, string> = {}
): Promise<T> {
  const query = new URLSearchParams(params);
  const isRead = method === 'GET';
  const res = await fetch(`${STRIPE_API}/${path}${isRead ? `?${query}` : ''}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
    body: isRead ? undefined : query,
  });
  const data = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) throw new Error(data.error?.message || 'Erreur Stripe');
  return data;
}

interface Subscription {
  id: string;
  customer: string;
  status: string;
}

/** Abonnements en cours d'une page, retrouvés par l'adresse que le paiement leur a attachée. */
export async function findSubscriptions(slug: string): Promise<Subscription[]> {
  const { data } = await stripeRequest<{ data: Subscription[] }>('GET', 'subscriptions/search', {
    query: `metadata['orb_slug']:'${slug}'`,
  });
  return data.filter(({ status }) => status !== 'canceled' && status !== 'incomplete_expired');
}
