// GET /api/business?slug=priya-beauty-kalyan
// Returns business profile for the customer booking page
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const { slug, id } = req.query;

  if (!slug && !id) {
    return res.status(400).json({ error: 'slug or id required' });
  }

  try {
    let query = supabase.from('businesses').select('*');
    if (slug) query = query.eq('slug', slug);
    if (id)   query = query.eq('id', id);

    const { data, error } = await query.single();

    if (error || !data) {
      return res.status(404).json({ error: 'Business not found' });
    }

    return res.status(200).json({ business: data });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
