import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { createPasswordReset } from "@/lib/password-reset-db";
import { findUserByEmail } from "@/lib/users-db";
import { getEmailValidationError } from "@/lib/email-validation";

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP environment variables are not fully configured.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

function buildResetEmailHtml(code: string, name: string): string {
  const storeName = "P-Music Store Nepal";
  const storeEmail = process.env.STORE_EMAIL ?? "hello@pmusic.com.np";

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;padding:20px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#7c3aed,#a855f7);padding:30px 40px;text-align:center;">
              <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">${storeName}</h1>
              <p style="color:rgba(255,255,255,0.85);margin:5px 0 0;font-size:14px;">Password Reset Request</p>
            </td>
          </tr>
          <tr>
            <td style="padding:30px 40px 10px;">
              <h2 style="color:#1a1a1a;font-size:20px;margin:0 0 6px;">Reset Your Password</h2>
              <p style="color:#555;font-size:15px;line-height:1.6;margin:0;">
                Hello <strong>${name}</strong>,<br /><br />
                We received a request to reset your password. Use the verification code below to proceed.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 40px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:20px 0;">
                    <div style="background:#f3e8ff;border-radius:12px;padding:20px 40px;display:inline-block;">
                      <span style="font-size:36px;font-weight:700;color:#7c3aed;letter-spacing:8px;font-family:monospace;">${code}</span>
                    </div>
                  </td>
                </tr>
              </table>
              <p style="color:#888;font-size:13px;text-align:center;margin:0;">
                This code expires in 10 minutes.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:10px 40px 30px;">
              <p style="color:#555;font-size:14px;line-height:1.6;margin:0;">
                If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 40px 20px;text-align:center;font-size:13px;color:#888;">
              Questions? Email us at
              <a href="mailto:${storeEmail}" style="color:#7c3aed;text-decoration:none;font-weight:500;">${storeEmail}</a>
            </td>
          </tr>
          <tr>
            <td style="background:#1a1a1a;padding:20px 40px;text-align:center;">
              <p style="color:#888;font-size:12px;margin:0;">
                &copy; ${new Date().getFullYear()} ${storeName}. All rights reserved.
              </p>
              <p style="color:#666;font-size:11px;margin:6px 0 0;">Kathmandu, Nepal</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required." },
        { status: 400 }
      );
    }

    const emailError = getEmailValidationError(email);
    if (emailError) {
      return NextResponse.json({ error: emailError }, { status: 400 });
    }

    // Always return success to prevent email enumeration
    const user = await findUserByEmail(email);
    if (!user) {
      return NextResponse.json({
        success: true,
        message: "If an account exists with this email, a verification code has been sent.",
      });
    }

    const { code } = await createPasswordReset(email);

    const transporter = getTransporter();
    await transporter.sendMail({
      from: `"P-Music Store Nepal" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Reset Your Password - P-Music Store Nepal",
      html: buildResetEmailHtml(code, user.name),
    });

    return NextResponse.json({
      success: true,
      message: "If an account exists with this email, a verification code has been sent.",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not process request. Please try again." },
      { status: 500 }
    );
  }
}
