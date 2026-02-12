import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";

interface EmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

class EmailService {
    private transporter: Transporter | null = null;
    private initialized = false;

    constructor() {
        this.initialize();
    }

    private initialize() {
        const host = process.env.SMTP_HOST;
        const port = parseInt(process.env.SMTP_PORT || "587");
        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;

        if (!host || !user || !pass) {
            console.warn("Email service not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS in .env");
            return;
        }

        this.transporter = nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            auth: {
                user,
                pass,
            },
        });

        this.initialized = true;
        console.log("Email service initialized successfully");
    }

    async sendEmail(options: EmailOptions): Promise<boolean> {
        if (!this.transporter || !this.initialized) {
            console.log(`[EMAIL MOCK] To: ${options.to}`);
            console.log(`[EMAIL MOCK] Subject: ${options.subject}`);
            console.log(`[EMAIL MOCK] Body: ${options.text || options.html.substring(0, 200)}...`);
            return true;
        }

        try {
            const fromName = process.env.EMAIL_FROM_NAME || "TripPay";
            const fromEmail = process.env.EMAIL_FROM_ADDRESS || process.env.SMTP_USER;

            await this.transporter.sendMail({
                from: `"${fromName}" <${fromEmail}>`,
                to: options.to,
                subject: options.subject,
                html: options.html,
                text: options.text,
            });

            console.log(`Email sent successfully to ${options.to}`);
            return true;
        } catch (error) {
            console.error("Failed to send email:", error);
            return false;
        }
    }

    async sendPaymentLink(
        studentEmail: string,
        studentName: string,
        tripName: string,
        amount: number,
        paymentLink: string
    ): Promise<boolean> {
        const subject = `✈️ Payment Required: ${tripName}`;
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%); color: white; padding: 25px; text-align: center; border-radius: 12px 12px 0 0; }
                    .header h1 { margin: 0; font-size: 28px; }
                    .header p { margin: 5px 0 0; opacity: 0.9; }
                    .content { background: #f9fafb; padding: 25px; border: 1px solid #e5e7eb; }
                    .trip-card { background: white; border-radius: 8px; padding: 20px; margin: 15px 0; border-left: 4px solid #0ea5e9; }
                    .button { display: inline-block; background: linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; }
                    .amount { font-size: 28px; font-weight: bold; color: #0ea5e9; }
                    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-radius: 0 0 12px 12px; }
                    .emoji { font-size: 24px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <span class="emoji">✈️</span>
                        <h1>Rayna College</h1>
                        <p>Trip Planner</p>
                    </div>
                    <div class="content">
                        <h2>Hello ${studentName}! 👋</h2>
                        <p>Get ready for an amazing adventure! A payment is required for your upcoming trip:</p>
                        <div class="trip-card">
                            <p><strong>🗺️ Trip:</strong> ${tripName}</p>
                            <p><strong>💰 Amount Due:</strong> <span class="amount">$${amount.toFixed(2)} USD</span></p>
                        </div>
                        <p>Please click the button below to complete your payment and secure your spot:</p>
                        <p style="text-align: center;">
                            <a href="${paymentLink}" class="button">✈️ Pay Now & Join the Adventure</a>
                        </p>
                        <p>If you have any questions, please contact your school administrator.</p>
                    </div>
                    <div class="footer">
                        <p>🌍 Adventure awaits! - Rayna College Trip Planner</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        const text = `
Hello ${studentName}!

Get ready for an amazing adventure! A payment is required for your upcoming trip.

Trip: ${tripName}
Amount Due: $${amount.toFixed(2)} USD

Please visit this link to complete your payment:
${paymentLink}

If you have any questions, please contact your school administrator.

Adventure awaits! - Rayna College Trip Planner
        `.trim();

        return this.sendEmail({ to: studentEmail, subject, html, text });
    }

    async sendPaymentReminder(
        studentEmail: string,
        studentName: string,
        tripName: string,
        amount: number,
        paymentLink: string,
        daysPending: number
    ): Promise<boolean> {
        const urgencyText = daysPending >= 14 ? "⚠️ URGENT: " : "🔔 ";
        const subject = `${urgencyText}Payment Reminder: ${tripName}`;
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: ${daysPending >= 14 ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' : 'linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%)'}; color: white; padding: 25px; text-align: center; border-radius: 12px 12px 0 0; }
                    .header h1 { margin: 0; font-size: 24px; }
                    .content { background: #f9fafb; padding: 25px; border: 1px solid #e5e7eb; }
                    .trip-card { background: white; border-radius: 8px; padding: 20px; margin: 15px 0; border-left: 4px solid ${daysPending >= 14 ? '#dc2626' : '#0ea5e9'}; }
                    .button { display: inline-block; background: ${daysPending >= 14 ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' : 'linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%)'}; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; }
                    .amount { font-size: 28px; font-weight: bold; color: ${daysPending >= 14 ? '#dc2626' : '#0ea5e9'}; }
                    .urgent { background: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 8px; color: #dc2626; margin: 15px 0; }
                    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                    .days-badge { display: inline-block; background: ${daysPending >= 14 ? '#fef2f2' : '#f0f9ff'}; color: ${daysPending >= 14 ? '#dc2626' : '#0ea5e9'}; padding: 4px 12px; border-radius: 20px; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>${daysPending >= 14 ? '⚠️ Urgent Payment Reminder' : '🔔 Friendly Reminder'}</h1>
                        <p>Rayna College Trip Planner</p>
                    </div>
                    <div class="content">
                        <h2>Hello ${studentName}! 👋</h2>
                        ${daysPending >= 14 ? `
                        <div class="urgent">
                            <strong>⚠️ This payment has been pending for ${daysPending} days.</strong><br>
                            Please complete it as soon as possible to secure your spot on this adventure!
                        </div>
                        ` : '<p>This is a friendly reminder about your pending payment. Don\'t miss out on the adventure!</p>'}
                        <div class="trip-card">
                            <p><strong>🗺️ Trip:</strong> ${tripName}</p>
                            <p><strong>💰 Amount Due:</strong> <span class="amount">$${amount.toFixed(2)} USD</span></p>
                            <p><strong>⏳ Days Pending:</strong> <span class="days-badge">${daysPending} days</span></p>
                        </div>
                        <p style="text-align: center;">
                            <a href="${paymentLink}" class="button">${daysPending >= 14 ? '⚡ Pay Now - Don\'t Miss Out!' : '✈️ Complete Payment'}</a>
                        </p>
                        <p>If you have already made this payment, please disregard this email.</p>
                    </div>
                    <div class="footer">
                        <p>🌍 Adventure awaits! - Rayna College Trip Planner</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        const text = `
Hello ${studentName}!

${daysPending >= 14 ? `URGENT: This payment has been pending for ${daysPending} days. Please complete it as soon as possible to secure your spot!` : 'This is a friendly reminder about your pending payment. Don\'t miss out on the adventure!'}

Trip: ${tripName}
Amount Due: $${amount.toFixed(2)} USD
Days Pending: ${daysPending} days

Please visit this link to complete your payment:
${paymentLink}

If you have already made this payment, please disregard this email.

Adventure awaits! - Rayna College Trip Planner
        `.trim();

        return this.sendEmail({ to: studentEmail, subject, html, text });
    }
}

export const emailService = new EmailService();
