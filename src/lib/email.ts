import nodemailer from "nodemailer";
import type { IOrder } from "@/models/Order";
import type { Order, OrderStatus } from "@/lib/types";

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP environment variables are not fully configured.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

function buildEmailHtml(order: IOrder): string {
  const storeName = "P-Music Store Nepal";
  const storeEmail = process.env.STORE_EMAIL ?? "hello@pmusic.com.np";
  const logoUrl = process.env.STORE_LOGO_URL ?? "";

  const itemsRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #eee;font-size:14px;">
          <strong>${item.name}</strong>
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;font-size:14px;">
          ${item.quantity}
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;font-size:14px;">
          Rs. ${item.price.toLocaleString("en-NP")}
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;font-size:14px;">
          Rs. ${(item.price * item.quantity).toLocaleString("en-NP")}
        </td>
      </tr>`
    )
    .join("");

  const orderDate = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;padding:20px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

          <!-- Header / Logo -->
          <tr>
            <td style="background:linear-gradient(135deg,#7c3aed,#a855f7);padding:30px 40px;text-align:center;">
              ${
                logoUrl
                  ? `<img src="${logoUrl}" alt="${storeName}" style="max-height:60px;margin-bottom:10px;" />`
                  : ""
              }
              <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">${storeName}</h1>
              <p style="color:rgba(255,255,255,0.85);margin:5px 0 0;font-size:14px;">
                Order Confirmation
              </p>
            </td>
          </tr>

          <!-- Thank You -->
          <tr>
            <td style="padding:30px 40px 10px;">
              <h2 style="color:#1a1a1a;font-size:20px;margin:0 0 6px;">
                Thank you for your purchase!
              </h2>
              <p style="color:#555;font-size:15px;line-height:1.6;margin:0;">
                Hello <strong>${order.customerName}</strong>,<br /><br />
                Thank you for shopping with us. Your order has been received successfully.
              </p>
            </td>
          </tr>

          <!-- Order Info -->
          <tr>
            <td style="padding:10px 40px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9f9f9;border-radius:6px;padding:16px 20px;">
                <tr>
                  <td style="font-size:13px;color:#888;padding:4px 0;">Order ID</td>
                  <td style="font-size:14px;color:#1a1a1a;font-weight:600;text-align:right;padding:4px 0;font-family:monospace;">
                    ${order.orderId}
                  </td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#888;padding:4px 0;">Order Date</td>
                  <td style="font-size:14px;color:#1a1a1a;text-align:right;padding:4px 0;">${orderDate}</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#888;padding:4px 0;">Status</td>
                  <td style="font-size:14px;color:#7c3aed;font-weight:600;text-align:right;padding:4px 0;text-transform:capitalize;">
                    ${order.status}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Product Table -->
          <tr>
            <td style="padding:20px 40px 10px;">
              <h3 style="color:#1a1a1a;font-size:16px;margin:0 0 12px;">Order Summary</h3>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                <thead>
                  <tr style="background:#7c3aed;color:#ffffff;">
                    <th style="padding:10px;text-align:left;font-size:13px;font-weight:600;">Product</th>
                    <th style="padding:10px;text-align:center;font-size:13px;font-weight:600;">Qty</th>
                    <th style="padding:10px;text-align:right;font-size:13px;font-weight:600;">Price</th>
                    <th style="padding:10px;text-align:right;font-size:13px;font-weight:600;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsRows}
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="3" style="padding:10px;text-align:right;font-size:14px;border-top:2px solid #eee;">Subtotal</td>
                    <td style="padding:10px;text-align:right;font-size:14px;border-top:2px solid #eee;">
                      Rs. ${order.subtotal.toLocaleString("en-NP")}
                    </td>
                  </tr>
                  <tr>
                    <td colspan="3" style="padding:5px 10px;text-align:right;font-size:13px;color:#888;">Delivery</td>
                    <td style="padding:5px 10px;text-align:right;font-size:13px;color:#888;">
                      ${order.deliveryFee === 0 ? "Free" : `Rs. ${order.deliveryFee.toLocaleString("en-NP")}`}
                    </td>
                  </tr>
                  <tr>
                    <td colspan="3" style="padding:10px;text-align:right;font-size:18px;font-weight:700;border-top:2px solid #7c3aed;color:#7c3aed;">
                      Total
                    </td>
                    <td style="padding:10px;text-align:right;font-size:18px;font-weight:700;border-top:2px solid #7c3aed;color:#7c3aed;">
                      Rs. ${order.total.toLocaleString("en-NP")}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </td>
          </tr>

          <!-- Shipping Address -->
          <tr>
            <td style="padding:10px 40px;">
              <h3 style="color:#1a1a1a;font-size:16px;margin:0 0 8px;">Shipping Address</h3>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9f9f9;border-radius:6px;padding:16px 20px;">
                <tr><td style="font-size:14px;color:#1a1a1a;font-weight:500;padding:2px 0;">${order.shippingAddress.fullName}</td></tr>
                <tr><td style="font-size:13px;color:#555;padding:2px 0;">${order.shippingAddress.phone}</td></tr>
                <tr><td style="font-size:13px;color:#555;padding:2px 0;">${order.shippingAddress.address}</td></tr>
                <tr><td style="font-size:13px;color:#555;padding:2px 0;">${order.shippingAddress.city}, ${order.shippingAddress.province}</td></tr>
                ${
                  order.shippingAddress.note
                    ? `<tr><td style="font-size:13px;color:#888;padding:4px 0 0;font-style:italic;">Note: ${order.shippingAddress.note}</td></tr>`
                    : ""
                }
              </table>
            </td>
          </tr>

          <!-- Status & Next Steps -->
          <tr>
            <td style="padding:20px 40px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3e8ff;border-radius:6px;padding:16px 20px;">
                <tr>
                  <td style="font-size:14px;color:#6b21a8;">
                    <strong>Current Status:</strong> Pending
                  </td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#555;padding-top:8px;">
                    We'll notify you again once your order has been shipped.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Contact -->
          <tr>
            <td style="padding:0 40px 20px;text-align:center;font-size:13px;color:#888;">
              Questions about your order? Email us at
              <a href="mailto:${storeEmail}" style="color:#7c3aed;text-decoration:none;font-weight:500;">${storeEmail}</a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#1a1a1a;padding:20px 40px;text-align:center;">
              <p style="color:#888;font-size:12px;margin:0;">
                &copy; ${new Date().getFullYear()} ${storeName}. All rights reserved.
              </p>
              <p style="color:#666;font-size:11px;margin:6px 0 0;">
                Kathmandu, Nepal
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendOrderConfirmationEmail(order: IOrder): Promise<void> {
  const transporter = getTransporter();

  const mailOptions: nodemailer.SendMailOptions = {
    from: `"P-Music Store Nepal" <${process.env.SMTP_USER}>`,
    to: order.customerEmail,
    subject: "Order Confirmation - Thank you for your purchase!",
    html: buildEmailHtml(order),
  };

  await transporter.sendMail(mailOptions);
}

const ORDER_STATUS_UPDATE: Record<
  OrderStatus,
  { title: string; message: string; color: string }
> = {
  pending: {
    title: "Order Pending",
    message: "Your order has been received and is awaiting confirmation.",
    color: "#f59e0b",
  },
  confirmed: {
    title: "Order Confirmed",
    message: "Your order has been confirmed and is being prepared.",
    color: "#3b82f6",
  },
  processing: {
    title: "Order Processing",
    message: "Your order is now being processed in our warehouse.",
    color: "#8b5cf6",
  },
  shipped: {
    title: "Order Shipped",
    message: "Good news! Your order has been shipped and is on its way.",
    color: "#06b6d4",
  },
  delivered: {
    title: "Order Delivered",
    message: "Your order has been delivered. Thank you for shopping with us!",
    color: "#10b981",
  },
  cancelled: {
    title: "Order Cancelled",
    message:
      "Your order has been cancelled. If you have questions, please contact us.",
    color: "#ef4444",
  },
};

function buildOrderStatusEmailHtml(order: Order, status: OrderStatus): string {
  const storeName = "P-Music Store Nepal";
  const storeEmail = process.env.STORE_EMAIL ?? "hello@pmusic.com.np";
  const statusInfo = ORDER_STATUS_UPDATE[status];

  const itemsRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #eee;font-size:14px;">
          <strong>${item.name}</strong>
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;font-size:14px;">
          ${item.quantity}
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;font-size:14px;">
          Rs. ${(item.price * item.quantity).toLocaleString("en-NP")}
        </td>
      </tr>`
    )
    .join("");

  const orderDate = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${statusInfo.title} - ${storeName}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;padding:20px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

          <!-- Header / Logo -->
          <tr>
            <td style="background:linear-gradient(135deg,#7c3aed,#a855f7);padding:30px 40px;text-align:center;">
              <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">${storeName}</h1>
              <p style="color:rgba(255,255,255,0.85);margin:5px 0 0;font-size:14px;">Order Status Update</p>
            </td>
          </tr>

          <!-- Status -->
          <tr>
            <td style="padding:30px 40px 10px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9f9f9;border-radius:6px;padding:16px 20px;">
                <tr>
                  <td style="font-size:13px;color:#888;padding:4px 0;">Order ID</td>
                  <td style="font-size:14px;color:#1a1a1a;font-weight:600;text-align:right;padding:4px 0;font-family:monospace;">
                    ${order.orderId}
                  </td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#888;padding:4px 0;">Order Date</td>
                  <td style="font-size:14px;color:#1a1a1a;text-align:right;padding:4px 0;">${orderDate}</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#888;padding:4px 0;">Status</td>
                  <td style="font-size:14px;text-align:right;padding:4px 0;">
                    <span style="color:#ffffff;background:${statusInfo.color};border-radius:999px;padding:4px 12px;font-weight:600;">
                      ${statusInfo.title}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Message -->
          <tr>
            <td style="padding:20px 40px 10px;">
              <h2 style="color:#1a1a1a;font-size:20px;margin:0 0 6px;">${statusInfo.title}</h2>
              <p style="color:#555;font-size:15px;line-height:1.6;margin:0;">
                Hello <strong>${order.customerName}</strong>,<br /><br />
                ${statusInfo.message}
              </p>
            </td>
          </tr>

          <!-- Product Table -->
          <tr>
            <td style="padding:20px 40px 10px;">
              <h3 style="color:#1a1a1a;font-size:16px;margin:0 0 12px;">Order Summary</h3>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                <thead>
                  <tr style="background:#7c3aed;color:#ffffff;">
                    <th style="padding:10px;text-align:left;font-size:13px;font-weight:600;">Product</th>
                    <th style="padding:10px;text-align:center;font-size:13px;font-weight:600;">Qty</th>
                    <th style="padding:10px;text-align:right;font-size:13px;font-weight:600;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsRows}
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="2" style="padding:10px;text-align:right;font-size:14px;border-top:2px solid #eee;">Subtotal</td>
                    <td style="padding:10px;text-align:right;font-size:14px;border-top:2px solid #eee;">
                      Rs. ${order.subtotal.toLocaleString("en-NP")}
                    </td>
                  </tr>
                  <tr>
                    <td colspan="2" style="padding:5px 10px;text-align:right;font-size:13px;color:#888;">Delivery</td>
                    <td style="padding:5px 10px;text-align:right;font-size:13px;color:#888;">
                      ${order.deliveryFee === 0 ? "Free" : `Rs. ${order.deliveryFee.toLocaleString("en-NP")}`}
                    </td>
                  </tr>
                  <tr>
                    <td colspan="2" style="padding:10px;text-align:right;font-size:18px;font-weight:700;border-top:2px solid #7c3aed;color:#7c3aed;">
                      Total
                    </td>
                    <td style="padding:10px;text-align:right;font-size:18px;font-weight:700;border-top:2px solid #7c3aed;color:#7c3aed;">
                      Rs. ${order.total.toLocaleString("en-NP")}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </td>
          </tr>

          <!-- Shipping Address -->
          <tr>
            <td style="padding:10px 40px;">
              <h3 style="color:#1a1a1a;font-size:16px;margin:0 0 8px;">Shipping Address</h3>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9f9f9;border-radius:6px;padding:16px 20px;">
                <tr><td style="font-size:14px;color:#1a1a1a;font-weight:500;padding:2px 0;">${order.shippingAddress.fullName}</td></tr>
                <tr><td style="font-size:13px;color:#555;padding:2px 0;">${order.shippingAddress.phone}</td></tr>
                <tr><td style="font-size:13px;color:#555;padding:2px 0;">${order.shippingAddress.address}</td></tr>
                <tr><td style="font-size:13px;color:#555;padding:2px 0;">${order.shippingAddress.city}, ${order.shippingAddress.province}</td></tr>
              </table>
            </td>
          </tr>

          <!-- Contact -->
          <tr>
            <td style="padding:0 40px 20px;text-align:center;font-size:13px;color:#888;">
              Questions about your order? Email us at
              <a href="mailto:${storeEmail}" style="color:#7c3aed;text-decoration:none;font-weight:500;">${storeEmail}</a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#1a1a1a;padding:20px 40px;text-align:center;">
              <p style="color:#888;font-size:12px;margin:0;">
                &copy; ${new Date().getFullYear()} ${storeName}. All rights reserved.
              </p>
              <p style="color:#666;font-size:11px;margin:6px 0 0;">
                Kathmandu, Nepal
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendOrderStatusEmail(
  order: Order,
  status: OrderStatus
): Promise<void> {
  const transporter = getTransporter();
  const statusInfo = ORDER_STATUS_UPDATE[status];

  const mailOptions: nodemailer.SendMailOptions = {
    from: `"P-Music Store Nepal" <${process.env.SMTP_USER}>`,
    to: order.customerEmail,
    subject: `Order ${order.orderId} — ${statusInfo.title}`,
    html: buildOrderStatusEmailHtml(order, status),
  };

  await transporter.sendMail(mailOptions);
}
