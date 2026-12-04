import nodemailer from "nodemailer";
import { formatINR } from "./artwork-utils";
import { WebData } from "../data/web-data";

export type OrderEmailPayload = {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string | null;
  totalAmount: number;
  items: {
    productName: string;
    mediumSummary?: string | null;
    price: number;
    quantity: number;
  }[];
};

function getMailTransporter() {
  const user = process.env.GMAIL_USER || WebData.email;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass,
    },
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendOrderConfirmationEmails(payload: OrderEmailPayload): Promise<{
  sent: boolean;
  reason?: string;
}> {
  const transporter = getMailTransporter();
  if (!transporter) {
    return {
      sent: false,
      reason: "GMAIL_APP_PASSWORD not configured in .env yet",
    };
  }

  const fromEmail = process.env.GMAIL_USER || WebData.email;
  const studioNotifyEmail = process.env.STUDIO_ORDER_NOTIFY_EMAIL || WebData.email;

  const itemsHtml = payload.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #EAE3D8;">
          <strong style="color: #141413;">${escapeHtml(item.productName)}</strong>
          ${
            item.mediumSummary
              ? `<div style="font-size: 12px; color: #6B6256;">${escapeHtml(item.mediumSummary)}</div>`
              : ""
          }
        </td>
        <td style="padding: 10px 0; border-bottom: 1px solid #EAE3D8; text-align: center; color: #5A5248;">
          × ${item.quantity}
        </td>
        <td style="padding: 10px 0; border-bottom: 1px solid #EAE3D8; text-align: right; font-weight: 600; color: #141413;">
          ${formatINR(item.price * item.quantity)}
        </td>
      </tr>`
    )
    .join("");

  const collectorHtml = `
    <div style="background-color: #FAF8F5; padding: 32px 20px; font-family: Georgia, serif; color: #141413;">
      <div style="max-width: 580px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E6E0D6; border-radius: 8px; padding: 32px;">
        <p style="font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #9E6240; margin: 0 0 8px;">
          The Saar Studio • Order Confirmed
        </p>
        <h1 style="font-size: 26px; font-weight: 500; margin: 0 0 12px;">
          Thank you, ${escapeHtml(payload.customerName)}
        </h1>
        <p style="font-family: system-ui, sans-serif; font-size: 14px; line-height: 1.6; color: #4A433B; margin: 0 0 20px;">
          Your artwork order <strong>${escapeHtml(payload.orderNumber)}</strong> has been confirmed and received by Sakshi Tiwari’s studio.
          Because we do not use an automated gateway, Sakshi will personally reach out via email or WhatsApp with final shipping &amp; UPI / bank transfer details.
        </p>

        <table style="width: 100%; border-collapse: collapse; font-family: system-ui, sans-serif; font-size: 14px; margin-bottom: 20px;">
          <thead>
            <tr>
              <th style="text-align: left; padding-bottom: 8px; border-bottom: 1px solid #D5CEC2; font-size: 11px; text-transform: uppercase; color: #786F64;">Artwork</th>
              <th style="text-align: center; padding-bottom: 8px; border-bottom: 1px solid #D5CEC2; font-size: 11px; text-transform: uppercase; color: #786F64;">Qty</th>
              <th style="text-align: right; padding-bottom: 8px; border-bottom: 1px solid #D5CEC2; font-size: 11px; text-transform: uppercase; color: #786F64;">Amount</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding-top: 14px; font-weight: 600;">Total (INR)</td>
              <td style="padding-top: 14px; text-align: right; font-size: 16px; font-weight: 700; color: #9E6240;">${formatINR(
                payload.totalAmount
              )}</td>
            </tr>
          </tfoot>
        </table>

        <div style="background: #F5F1EA; border: 1px solid #E6E0D6; border-radius: 6px; padding: 14px 16px; font-family: system-ui, sans-serif; font-size: 13px; color: #3D3730;">
          <strong>Delivery Details:</strong><br/>
          ${escapeHtml(payload.customerName)} (${escapeHtml(payload.customerPhone)})<br/>
          ${escapeHtml(payload.shippingAddress)}<br/>
          ${escapeHtml(payload.city)}, ${escapeHtml(payload.state)} – ${escapeHtml(payload.pincode)}
        </div>

        <p style="font-family: system-ui, sans-serif; font-size: 12px; color: #786F64; margin-top: 24px;">
          Warmly,<br/>Sakshi Tiwari — The Saar Studio (${WebData.phoneNo})
        </p>
      </div>
    </div>
  `;

  const studioHtml = `
    <div style="font-family: system-ui, sans-serif; color: #141413; max-width: 600px;">
      <h2 style="color: #9E6240;">New Artwork Order Confirmed: ${escapeHtml(payload.orderNumber)}</h2>
      <p><strong>Client:</strong> ${escapeHtml(payload.customerName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(payload.customerEmail)} | <strong>Phone / WhatsApp:</strong> ${escapeHtml(
        payload.customerPhone
      )}</p>
      <p><strong>Address:</strong> ${escapeHtml(payload.shippingAddress)}, ${escapeHtml(payload.city)}, ${escapeHtml(
        payload.state
      )} - ${escapeHtml(payload.pincode)}</p>
      ${payload.notes ? `<p><strong>Collector Note:</strong> ${escapeHtml(payload.notes)}</p>` : ""}
      <hr/>
      <table style="width: 100%; border-collapse: collapse;">${itemsHtml}</table>
      <p style="font-size: 16px;"><strong>Total: ${formatINR(payload.totalAmount)}</strong></p>
    </div>
  `;

  try {
    await Promise.all([
      transporter.sendMail({
        from: `"The Saar Studio" <${fromEmail}>`,
        to: payload.customerEmail,
        subject: `Order Confirmed (${payload.orderNumber}) — The Saar Studio`,
        html: collectorHtml,
      }),
      transporter.sendMail({
        from: `"The Saar Studio Orders" <${fromEmail}>`,
        to: studioNotifyEmail,
        replyTo: payload.customerEmail,
        subject: `New INR Order ${payload.orderNumber} from ${payload.customerName} (${formatINR(
          payload.totalAmount
        )})`,
        html: studioHtml,
      }),
    ]);

    return { sent: true };
  } catch (err) {
    console.error("Email send error:", (err as Error).message);
    return { sent: false, reason: (err as Error).message };
  }
}
