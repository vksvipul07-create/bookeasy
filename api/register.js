// POST /api/register
// Called when a business owner completes onboarding
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { ownerName, businessName, phone, city, bizType, services, workHours, slotDuration } = req.body;

    if (!ownerName || !businessName || !phone || !bizType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create unique slug from business name
    let baseSlug = slugify(businessName + '-' + city.split(',')[0]);
    let slug = baseSlug;
    let attempt = 0;

    // Handle duplicate slugs
    while (attempt < 10) {
      const { data: existing } = await supabase
        .from('businesses')
        .select('id')
        .eq('slug', slug)
        .single();
      if (!existing) break;
      attempt++;
      slug = baseSlug + '-' + attempt;
    }

    const { data, error } = await supabase
      .from('businesses')
      .insert({
        owner_name: ownerName,
        business_name: businessName,
        phone,
        city: city || 'Kalyan, Maharashtra',
        biz_type: bizType,
        services: services || [],
        work_hours: workHours || '9 AM – 6 PM',
        slot_duration: slotDuration || '30 minutes',
        slug,
        plan: 'starter'
      })
      .select()
      .single();

    if (error) throw error;

    return res.status(200).json({
      success: true,
      business: data,
      bookingUrl: `${req.headers.origin || ''}/book/${slug}`
    });

  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: err.message || 'Registration failed' });
  }
}
