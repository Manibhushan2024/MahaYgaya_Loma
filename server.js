import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Resend } from 'resend';
import Razorpay from 'razorpay';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

const resend    = new Resend(process.env.RESEND_API_KEY);
const adminEmail = process.env.ADMIN_EMAIL || 'manibhushank437@gmail.com';

const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY    || 'rzp_test_SRWwE2hFUWY471',
  key_secret: process.env.RAZORPAY_SECRET || 'jUeb6OEFeBhXFA13wMBGh0ZO',
});

// ==========================================
// 0. Config Endpoint — serves public keys to frontend
// ==========================================
app.get('/api/config', (req, res) => {
  res.json({
    razorpayKey: process.env.RAZORPAY_KEY || 'rzp_test_SRWwE2hFUWY471'
  });
});

// ==========================================
// 1. Registration Endpoint
// ==========================================
app.post('/api/register', async (req, res) => {
  try {
    const { Name, Mobile, City_Village, Registration_Type, Message } = req.body;

    const emailRes = await resend.emails.send({
      from:    'MahaYagya Website <onboarding@resend.dev>',
      to:      adminEmail,
      subject: `📝 नया पंजीकरण — ${Name} | श्री सियाराम नाम महायज्ञ`,
      html: `
<!DOCTYPE html>
<html lang="hi">
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f5f0e8;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0e8;padding:30px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);max-width:600px;">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#9B1B30,#7B0D1E);padding:32px 24px;text-align:center;">
            <p style="color:#FFD700;font-size:2.5rem;margin:0 0 8px;">🕉️</p>
            <h1 style="color:#FFD700;margin:0;font-size:1.5rem;letter-spacing:1px;">श्री सियाराम नाम महायज्ञ</h1>
            <p style="color:rgba(255,248,231,0.85);margin:6px 0 0;font-size:0.95rem;">नया पंजीकरण प्राप्त हुआ</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px 28px;">
            <h2 style="color:#9B1B30;margin:0 0 20px;font-size:1.2rem;">📝 पंजीकरण विवरण</h2>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding:10px 14px;background:#fff8f0;border-radius:8px;margin-bottom:8px;">
                  <table width="100%">
                    <tr>
                      <td style="color:#888;font-size:0.85rem;width:140px;">👤 नाम</td>
                      <td style="color:#1A0A00;font-weight:bold;font-size:1rem;">${Name || '—'}</td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr><td style="height:6px;"></td></tr>
              <tr>
                <td style="padding:10px 14px;background:#fff8f0;border-radius:8px;">
                  <table width="100%">
                    <tr>
                      <td style="color:#888;font-size:0.85rem;width:140px;">📱 मोबाइल</td>
                      <td style="color:#1A0A00;font-weight:bold;font-size:1rem;">${Mobile || '—'}</td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr><td style="height:6px;"></td></tr>
              <tr>
                <td style="padding:10px 14px;background:#fff8f0;border-radius:8px;">
                  <table width="100%">
                    <tr>
                      <td style="color:#888;font-size:0.85rem;width:140px;">🏠 गाँव/शहर</td>
                      <td style="color:#1A0A00;font-size:1rem;">${City_Village || 'नहीं बताया'}</td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr><td style="height:6px;"></td></tr>
              <tr>
                <td style="padding:10px 14px;background:#fff8f0;border-radius:8px;">
                  <table width="100%">
                    <tr>
                      <td style="color:#888;font-size:0.85rem;width:140px;">🎯 पंजीकरण प्रकार</td>
                      <td style="color:#9B1B30;font-weight:bold;font-size:1rem;">${Registration_Type || '—'}</td>
                    </tr>
                  </table>
                </td>
              </tr>
              ${Message ? `
              <tr><td style="height:6px;"></td></tr>
              <tr>
                <td style="padding:10px 14px;background:#fff8f0;border-radius:8px;">
                  <table width="100%">
                    <tr>
                      <td style="color:#888;font-size:0.85rem;width:140px;">💬 संदेश</td>
                      <td style="color:#333;font-size:0.95rem;">${Message}</td>
                    </tr>
                  </table>
                </td>
              </tr>` : ''}
            </table>

            <div style="background:#fff3cd;border:1px solid #FFD700;border-radius:10px;padding:14px 18px;margin-top:24px;font-size:0.9rem;color:#856404;">
              ⏰ प्राप्ति समय: ${new Date().toLocaleString('hi-IN', { timeZone: 'Asia/Kolkata' })}
            </div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f9f3e8;border-top:2px solid #FFD700;padding:20px 28px;text-align:center;">
            <p style="color:#9B1B30;font-weight:bold;margin:0 0 4px;">अखिल विश्व कल्याणार्थ श्री सियाराम नाम महायज्ञ</p>
            <p style="color:#888;font-size:0.8rem;margin:0;">20 मई से 30 मई 2026 | लोमा कचहरी, गायघाट, मुजफ्फरपुर</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
      `
    });

    console.log('Registration email sent:', emailRes);
    res.json({ success: true, message: 'Registration successful' });
  } catch (error) {
    console.error('Registration API Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// 2. Razorpay Order Endpoint
// ==========================================
app.post('/api/create-order', async (req, res) => {
  try {
    const { amount } = req.body;
    const order = await razorpay.orders.create({
      amount:   Math.round(Number(amount) * 100),
      currency: 'INR',
      receipt:  'receipt_' + Date.now(),
    });
    res.json({ success: true, order });
  } catch (error) {
    console.error('Razorpay Order Error:', error);
    res.status(500).json({ success: false, error: 'Payment initialization failed' });
  }
});

// ==========================================
// 3. Donation Record Endpoint
// ==========================================
app.post('/api/donate', async (req, res) => {
  try {
    const { Donor_Name, Mobile_Number, Village, Amount, Payment_ID } = req.body;

    const emailRes = await resend.emails.send({
      from:    'MahaYagya Donation <onboarding@resend.dev>',
      to:      adminEmail,
      subject: `💛 नया दान ₹${Amount} — ${Donor_Name} | महायज्ञ`,
      html: `
<!DOCTYPE html>
<html lang="hi">
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f5f0e8;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0e8;padding:30px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);max-width:600px;">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#FF6B00,#C8A600);padding:32px 24px;text-align:center;">
            <p style="font-size:2.5rem;margin:0 0 8px;">💛</p>
            <h1 style="color:#fff;margin:0;font-size:1.5rem;letter-spacing:1px;">दान प्राप्त हुआ!</h1>
            <p style="color:rgba(255,255,255,0.9);margin:6px 0 0;font-size:0.95rem;">श्री सियाराम नाम महायज्ञ</p>
          </td>
        </tr>

        <!-- Amount Banner -->
        <tr>
          <td style="background:#FFF8E7;padding:20px;text-align:center;border-bottom:2px dashed #FFD700;">
            <p style="margin:0;color:#888;font-size:0.9rem;">दान राशि</p>
            <p style="margin:4px 0 0;color:#9B1B30;font-size:2.8rem;font-weight:bold;">₹${Amount}</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px 28px;">
            <h2 style="color:#FF6B00;margin:0 0 20px;font-size:1.2rem;">दानकर्ता की जानकारी</h2>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding:10px 14px;background:#fff8f0;border-radius:8px;">
                  <table width="100%">
                    <tr>
                      <td style="color:#888;font-size:0.85rem;width:140px;">👤 नाम</td>
                      <td style="color:#1A0A00;font-weight:bold;font-size:1rem;">${Donor_Name || '—'}</td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr><td style="height:6px;"></td></tr>
              <tr>
                <td style="padding:10px 14px;background:#fff8f0;border-radius:8px;">
                  <table width="100%">
                    <tr>
                      <td style="color:#888;font-size:0.85rem;width:140px;">📱 मोबाइल</td>
                      <td style="color:#1A0A00;font-weight:bold;font-size:1rem;">${Mobile_Number || '—'}</td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr><td style="height:6px;"></td></tr>
              <tr>
                <td style="padding:10px 14px;background:#fff8f0;border-radius:8px;">
                  <table width="100%">
                    <tr>
                      <td style="color:#888;font-size:0.85rem;width:140px;">🏠 गाँव/शहर</td>
                      <td style="color:#1A0A00;font-size:1rem;">${Village || 'नहीं बताया'}</td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr><td style="height:6px;"></td></tr>
              <tr>
                <td style="padding:10px 14px;background:#e8f5e9;border-radius:8px;border-left:4px solid #25D366;">
                  <table width="100%">
                    <tr>
                      <td style="color:#888;font-size:0.85rem;width:140px;">✅ Payment ID</td>
                      <td style="color:#1B5E20;font-family:monospace;font-size:0.9rem;word-break:break-all;">${Payment_ID || '—'}</td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>

            <div style="background:#fff3cd;border:1px solid #FFD700;border-radius:10px;padding:14px 18px;margin-top:24px;font-size:0.9rem;color:#856404;">
              ⏰ प्राप्ति समय: ${new Date().toLocaleString('hi-IN', { timeZone: 'Asia/Kolkata' })}
            </div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f9f3e8;border-top:2px solid #FFD700;padding:20px 28px;text-align:center;">
            <p style="color:#9B1B30;font-weight:bold;margin:0 0 4px;">🙏 जय श्री राम — दान के लिए धन्यवाद</p>
            <p style="color:#888;font-size:0.8rem;margin:0;">अखिल विश्व कल्याणार्थ श्री सियाराम नाम महायज्ञ</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
      `
    });

    console.log('Donation email sent:', emailRes);
    res.json({ success: true, message: 'Donation recorded successfully' });
  } catch (error) {
    console.error('Donation API Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default app;

if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 MahaYagya Backend running at http://localhost:${PORT}`);
    console.log(`📧 Admin email: ${adminEmail}`);
  });
}
