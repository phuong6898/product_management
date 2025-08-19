const nodemailer = require('nodemailer');

let transporter;

async function getTransporter() {
  if (transporter) return transporter;
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    return transporter;
  }
  // Ethereal fallback for development
  const testAccount = await nodemailer.createTestAccount();
  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
  return transporter;
}

function buildOtpHtml({ otp, name }) {
  const BRAND = process.env.BRAND_NAME || 'Shop Bóng Đá';
  const BRAND_URL = process.env.BRAND_URL || 'http://localhost:3000';
  const LOGO = process.env.LOGO_URL || 'https://img.icons8.com/emoji/96/soccer-ball.png';
  const PRIMARY = process.env.PRIMARY_COLOR || '#ff6b35';
  const ACCENT = process.env.ACCENT_COLOR || '#f7931e';
  const userName = name || 'bạn';

  return `
  <div style="background:#f6f7fb;padding:24px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#222;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 28px rgba(0,0,0,0.08)">
      <tr>
        <td style="background:linear-gradient(135deg, ${PRIMARY}, ${ACCENT});padding:20px 24px;">
          <table width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td style="display:flex;align-items:center;gap:12px;">
                <img src="${LOGO}" alt="logo" width="36" height="36" style="vertical-align:middle;border-radius:8px;" />
                <a href="${BRAND_URL}" style="color:#fff;text-decoration:none;font-weight:700;font-size:18px">${BRAND}</a>
              </td>
              <td align="right" style="color:#fff;font-weight:600">Bảo mật tài khoản</td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 24px 8px 24px;">
          <h2 style="margin:0 0 6px 0;font-size:22px;color:#111">Xin chào ${userName},</h2>
          <p style="margin:0;color:#555;line-height:1.6">Bạn vừa yêu cầu đặt lại mật khẩu. Hãy dùng mã OTP dưới đây để xác thực. Mã có hiệu lực trong <strong>5 phút</strong>.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 24px 0 24px;">
          <div style="background:#fff4ec;border:1px dashed ${PRIMARY};border-radius:12px;padding:18px;text-align:center">
            <div style="font-size:28px;letter-spacing:6px;font-weight:800;color:${PRIMARY}">${otp}</div>
            <div style="margin-top:6px;font-size:12px;color:#777">Không chia sẻ mã này cho bất kỳ ai.</div>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 24px 0 24px;">
          <p style="margin:0;color:#555;line-height:1.6">Nếu bạn không yêu cầu, có thể bỏ qua email này. Vì đam mê thể thao, chúng tôi luôn giữ tài khoản của bạn an toàn ⚽.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:22px 24px 26px 24px">
          <a href="${BRAND_URL}" style="display:inline-block;background:${PRIMARY};color:#fff;text-decoration:none;padding:12px 18px;border-radius:8px;font-weight:700">Về trang chủ</a>
        </td>
      </tr>
      <tr>
        <td style="background:#fafbff;border-top:1px solid #eee;padding:14px 24px;color:#888;font-size:12px">
          Email được gửi tự động từ ${BRAND}. Hỗ trợ: <a style="color:${PRIMARY};text-decoration:none" href="mailto:${process.env.SUPPORT_EMAIL || 'support@example.com'}">${process.env.SUPPORT_EMAIL || 'support@example.com'}</a>
        </td>
      </tr>
    </table>
  </div>`;
}

async function sendOtpMail(to, otp, opts = {}) {
  if (!to || !otp) return;
  const from = process.env.MAIL_FROM || 'no-reply@example.com';
  const text = `Mã OTP đặt lại mật khẩu của bạn là ${otp}. Hiệu lực 5 phút.`;
  const html = buildOtpHtml({ otp, name: opts.name });
  const tp = await getTransporter();
  const info = await tp.sendMail({ from, to, subject: 'OTP đặt lại mật khẩu - Shop Bóng Đá', text, html });
  if (nodemailer.getTestMessageUrl(info)) {
    console.log('OTP mail preview URL:', nodemailer.getTestMessageUrl(info));
  }
}

module.exports = { sendOtpMail };
