// POST /api/create-order
// Creates a Razorpay order for customer payment at time of booking
import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { amount, businessId, serviceName } = req.body;

  if (!amount || !businessId) {
    return res.status(400).json({ error: 'amount and businessId required' });
  }

  try {
    const order = await razorpay.orders.create({
      amount: amount * 100, // Razorpay expects paise
      currency: 'INR',
      receipt: `booking_${businessId}_${Date.now()}`,
      notes: {
        businessId,
        serviceName: serviceName || 'Appointment'
      }
    });

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });

  } catch (err) {
    console.error('Razorpay order error:', err);
    return res.status(500).json({ error: err.message || 'Could not create payment order' });
  }
}
