import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendVerificationEmail = async (email: string, token: string) => {
  console.log("USER NAME: ", process.env.EMAIL_USER);
  console.log("PASSWORD: ", process.env.EMAIL_PASS);
  const link = `${process.env.FRONTEND_URL}/verify-email/${token}`;

  const mailOptions = {
    from: `"Reown" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify your email to complete your Reown signup",
    html: `
      <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8f9fa; padding: 40px 0;">
        <div style="max-width: 500px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
          
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #40c057; font-size: 24px; margin: 0;">Reown</h1>
            <p style="color: #555; margin-top: 8px; font-size: 15px;">Your trusted product trading platform</p>
          </div>

          <p style="color: #333; font-size: 15px; line-height: 1.6;">
            Hi there 👋,<br><br>
            Thanks for choosing <strong>Reown</strong>! Please verify your email address to complete your signup and start trading securely.
          </p>

          <div style="text-align: center; margin: 32px 0;">
            <a href="${link}" target="_blank" 
              style="background-color: #40c057; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">
              Verify My Email
            </a>
          </div>

          <p style="color: #666; font-size: 14px; line-height: 1.5;">
            Or copy and paste this link into your browser:<br>
            <a href="${link}" target="_blank" style="color: #40c057; word-break: break-all;">${link}</a>
          </p>

          <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;">

          <p style="color: #999; font-size: 13px; text-align: center;">
            This link will expire in 15 minutes.<br>
            If you didn’t request this, you can safely ignore this email.
          </p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};
