// GET  /api/bookings?business_id=xxx&date=2026-12-08  → list bookings for a date
// POST /api/bookings  → create a new booking
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  // ── GET: fetch bookings for a business on a date ──
  if (req.method === 'GET') {
    const { business_id, date } = req.query;
    if (!business_id) return res.status(400).json({ error: 'business_id required' });

    try {
      let query = supabase
        .from('bookings')
        .select('*')
        .eq('business_id', business_id)
        .order('booking_time', { ascending: true });

      if (date) query = query.eq('booking_date', date);

      const { data, error } = await query;
      if (error) throw error;

      return res.status(200).json({ bookings: data });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  // ── POST: create a booking ──
  if (req.method === 'POST') {
    const {
      businessId, customerName, customerPhone,
      serviceName, servicePrice, bookingDate, bookingTime, paymentId
    } = req.body;

    if (!businessId || !customerName || !customerPhone || !serviceName || !bookingDate || !bookingTime) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
      // Check the slot is not already taken
      const { data: existing } = await supabase
        .from('bookings')
        .select('id')
        .eq('business_id', businessId)
        .eq('booking_date', bookingDate)
        .eq('booking_time', bookingTime)
        .eq('status', 'confirmed')
        .single();

      if (existing) {
        return res.status(409).json({ error: 'This slot is already booked. Please choose another time.' });
      }

      const { data, error } = await supabase
        .from('bookings')
        .insert({
          business_id: businessId,
          customer_name: customerName,
          customer_phone: customerPhone,
          service_name: serviceName,
          service_price: servicePrice * 100, // convert to paise
          booking_date: bookingDate,
          booking_time: bookingTime,
          payment_id: paymentId || null,
          status: 'confirmed'
        })
        .select()
        .single();

      if (error) throw error;

      return res.status(200).json({ success: true, booking: data });

    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
