import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, phone } = req.body;

    const formData = new FormData();
    formData.append('email', email);
    formData.append('phone', phone || 'null');

    const response = await fetch('https://i.sky.trade/sky/waitlist/send-email.php', {
      method: 'POST',
      body: formData,
    });

    const result = await response.text();

    if (response.ok) {
      res.status(200).json({ success: true, message: result });
    } else {
      res.status(response.status).json({ success: false, error: result });
    }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
}
