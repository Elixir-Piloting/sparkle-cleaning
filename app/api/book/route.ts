import { NextResponse } from "next/server";
import { Resend } from "resend";
import { format } from "date-fns";

const OWNER_EMAIL = process.env.OWNER_EMAIL;

const SERVICE_NAMES: Record<string, { name: string; duration: string }> = {
  quick: { name: "Quick Clean", duration: "2–3 hrs" },
  deep: { name: "Deep Clean", duration: "5–7 hrs" },
  move: { name: "Move-in / Move-out", duration: "6–8 hrs" },
};

interface BookingRequest {
  service: string;
  name: string;
  email: string;
  street: string;
  city: string;
  postcode: string;
  date: string;
  timeSlot: string;
  notes: string;
}

function validateBooking(data: BookingRequest): string | null {
  if (!data.service || !["quick", "deep", "move"].includes(data.service)) {
    return "Invalid service selection";
  }
  if (!data.name || data.name.trim().length < 2) {
    return "Name is required";
  }
  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return "Valid email is required";
  }
  if (!data.street || !data.city || !data.postcode) {
    return "Complete address is required";
  }
  if (!data.date || isNaN(new Date(data.date).getTime())) {
    return "Valid date is required";
  }
  if (!data.timeSlot) {
    return "Time slot is required";
  }
  return null;
}

function generateCustomerEmail(data: BookingRequest): string {
  const service = SERVICE_NAMES[data.service];
  const formattedDate = format(new Date(data.date), "EEEE, MMMM d, yyyy");

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Confirmation - SparkleTeam</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f5; color: #18181b;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f5; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 560px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr>
            <td style="background-color: #18181b; padding: 32px; text-align: center;">
              <div style="display: inline-flex; align-items: center; gap: 8px;">
                <div style="width: 32px; height: 32px; background-color: #ffffff; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center;">
                  <span style="font-size: 16px;">✨</span>
                </div>
                <span style="font-size: 20px; font-weight: 600; color: #ffffff;">SparkleTeam</span>
              </div>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 32px;">
              <h1 style="margin: 0 0 8px; font-size: 24px; font-weight: 600; color: #18181b;">Booking Confirmed!</h1>
              <p style="margin: 0 0 24px; font-size: 16px; color: #71717a;">Hi ${data.name}, your cleaning service has been booked.</p>
              
              <!-- Service Card -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f5; border-radius: 8px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 20px;">
                    <h2 style="margin: 0 0 4px; font-size: 18px; font-weight: 600; color: #18181b;">${service.name}</h2>
                    <p style="margin: 0; font-size: 14px; color: #71717a;">${service.duration}</p>
                  </td>
                </tr>
              </table>
              
              <!-- Details -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e4e4e7;">
                    <span style="font-size: 14px; color: #71717a;">Date</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e4e4e7; text-align: right;">
                    <span style="font-size: 14px; font-weight: 500; color: #18181b;">${formattedDate}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e4e4e7;">
                    <span style="font-size: 14px; color: #71717a;">Time</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e4e4e7; text-align: right;">
                    <span style="font-size: 14px; font-weight: 500; color: #18181b;">${data.timeSlot}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e4e4e7;">
                    <span style="font-size: 14px; color: #71717a;">Address</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e4e4e7; text-align: right;">
                    <span style="font-size: 14px; font-weight: 500; color: #18181b;">${data.street}, ${data.city} ${data.postcode}</span>
                  </td>
                </tr>
                ${data.notes ? `
                <tr>
                  <td style="padding: 12px 0;">
                    <span style="font-size: 14px; color: #71717a;">Notes</span>
                  </td>
                  <td style="padding: 12px 0; text-align: right;">
                    <span style="font-size: 14px; font-weight: 500; color: #18181b;">${data.notes}</span>
                  </td>
                </tr>
                ` : ""}
              </table>
              
              <p style="margin: 0; font-size: 16px; color: #71717a; line-height: 1.6;">
                We'll be in touch shortly to confirm your crew and any final details. If you need to make any changes, simply reply to this email.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f4f4f5; padding: 24px 32px; text-align: center;">
              <p style="margin: 0; font-size: 14px; color: #71717a;">
                Questions? Contact us at <a href="mailto:hello@sparkleteam.com" style="color: #18181b; text-decoration: none;">hello@sparkleteam.com</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`.trim();
}

function generateOwnerEmail(data: BookingRequest): string {
  const service = SERVICE_NAMES[data.service];
  const formattedDate = format(new Date(data.date), "EEEE, MMMM d, yyyy");
  const submittedAt = new Date().toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return `
NEW BOOKING NOTIFICATION
=======================

Submitted: ${submittedAt}

CUSTOMER DETAILS
----------------
Name: ${data.name}
Email: ${data.email}

SERVICE
-------
Type: ${service.name}
Duration: ${service.duration}

SCHEDULE
--------
Date: ${formattedDate}
Time: ${data.timeSlot}

LOCATION
---------
${data.street}
${data.city}, ${data.postcode}

${data.notes ? `NOTES\n-----\n${data.notes}\n` : ""}
=======================
Please action this booking immediately.
`.trim();
}

export async function POST(request: Request) {
  try {
    const data: BookingRequest = await request.json();

    const validationError = validateBooking(data);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    if (!process.env.RESEND_API_KEY) {
      console.error("RESEND_API_KEY is not configured");
      return NextResponse.json(
        { error: "Email service not configured" },
        { status: 500 }
      );
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const ownerEmail = OWNER_EMAIL || "hello@sparkleteam.com";
    const service = SERVICE_NAMES[data.service];
    const formattedDate = format(new Date(data.date), "EEEE, MMMM d, yyyy");

    const [customerEmail, ownerEmailResult] = await Promise.all([
      resend.emails.send({
        from: "SparkleTeam <support@freyo.app>",
        to: [data.email],
        subject: `Booking Confirmed: ${service.name} on ${formattedDate}`,
        html: generateCustomerEmail(data),
      }),
      resend.emails.send({
        from: "SparkleTeam <support@freyo.app>",
        to: [ownerEmail],
        subject: `[BOOKING] ${service.name} - ${data.name} - ${formattedDate}`,
        text: generateOwnerEmail(data),
      }),
    ]);

    if (customerEmail.error || ownerEmailResult.error) {
      console.error("Email sending failed:", customerEmail.error, ownerEmailResult.error);
      return NextResponse.json(
        { error: "Failed to send confirmation emails" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
