import { Resend } from "resend";

const isMockMode = process.env.MOCK_EMAIL === "true";

// Only initialize Resend if not in mock mode
const resend = isMockMode ? null : new Resend(process.env.RESEND_API_KEY);

export async function sendBookingConfirmation({
  to,
  mentorName,
  menteeName,
  scheduledAt,
  duration,
  meetingLink,
}: {
  to: string;
  mentorName: string;
  menteeName: string;
  scheduledAt: Date;
  duration: number;
  meetingLink: string;
}) {
  if (isMockMode) {
    console.log("📧 MOCK EMAIL SENT:");
    console.log({
      to,
      subject: "Booking Confirmed - BackChannel",
      mentor: mentorName,
      mentee: menteeName,
      date: scheduledAt.toLocaleString(),
      duration: `${duration} minutes`,
      meetingLink,
    });
    return { success: true, id: `mock_${Date.now()}` };
  }

  try {
    await resend!.emails.send({
      from: "BackChannel <bookings@back-channel.com>",
      to,
      subject: "Booking Confirmed - BackChannel",
      html: generateBookingEmailHTML({
        mentorName,
        menteeName,
        scheduledAt,
        duration,
        meetingLink,
      }),
    });
  } catch (error) {
    console.error("Failed to send email:", error);
    throw error;
  }
}


export async function sendBookingReminder({
  to,
  mentorName,
  menteeName,
  scheduledAt,
  meetingLink,
}: {
  to: string;
  mentorName: string;
  menteeName: string;
  scheduledAt: Date;
  meetingLink: string;
}) {
  if (isMockMode) {
    console.log("📧 MOCK REMINDER EMAIL SENT:");
    console.log({
      to,
      subject: "Reminder: Your mentorship session is tomorrow - BackChannel",
      mentor: mentorName,
      mentee: menteeName,
      date: scheduledAt.toLocaleString(),
      meetingLink,
    });
    return { success: true, id: `mock_reminder_${Date.now()}` };
  }

  try {
    await resend!.emails.send({
      from: "BackChannel <reminders@back-channel.com>",
      to,
      subject: "Reminder: Your mentorship session is tomorrow - BackChannel",
      html: generateReminderEmailHTML({
        mentorName,
        menteeName,
        scheduledAt,
        meetingLink,
      }),
    });
  } catch (error) {
    console.error("Failed to send reminder email:", error);
    throw error;
  }
}


function generateBookingEmailHTML({
  mentorName,
  menteeName,
  scheduledAt,
  duration,
  meetingLink,
}: {
  mentorName: string;
  menteeName: string;
  scheduledAt: Date;
  duration: number;
  meetingLink: string;
}) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #3B82F6; color: white; padding: 20px; text-align: center; }
          .content { background-color: #f9f9f9; padding: 30px; border-radius: 10px; margin-top: 20px; }
          .button { background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px; }
          .footer { text-align: center; margin-top: 30px; color: #888; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Mentorship Session Confirmed!</h1>
          </div>
          <div class="content">
            <h2>Your session details:</h2>
            <p><strong>Mentor:</strong> ${mentorName}</p>
            <p><strong>Mentee:</strong> ${menteeName}</p>
            <p><strong>Date:</strong> ${scheduledAt.toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${scheduledAt.toLocaleTimeString()}</p>
            <p><strong>Duration:</strong> ${duration} minutes</p>
            
            <a href="${meetingLink}" class="button">Join Meeting</a>
            
            <p>Please join the meeting on time. You'll receive a reminder email 24 hours before the session.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} BackChannel. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}


function generateReminderEmailHTML({
  mentorName,
  menteeName,
  scheduledAt,
  meetingLink,
}: {
  mentorName: string;
  menteeName: string;
  scheduledAt: Date;
  meetingLink: string;
}) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #F59E0B; color: white; padding: 20px; text-align: center; }
          .content { background-color: #f9f9f9; padding: 30px; border-radius: 10px; margin-top: 20px; }
          .button { background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Reminder: Session Tomorrow!</h1>
          </div>
          <div class="content">
            <h2>Don't forget your upcoming session:</h2>
            <p><strong>With:</strong> ${mentorName}</p>
            <p><strong>Date:</strong> ${scheduledAt.toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${scheduledAt.toLocaleTimeString()}</p>
            
            <a href="${meetingLink}" class="button">Save Meeting Link</a>
            
            <p>Make sure to prepare any questions you'd like to discuss!</p>
          </div>
        </div>
      </body>
    </html>
  `;
}


export async function sendMentorBookingNotification({
  to,
  mentorName,
  menteeName,
  scheduledAt,
  duration,
  amount,
  notes,
  bookingId,
}: {
  to: string;
  mentorName: string;
  menteeName: string;
  scheduledAt: Date;
  duration: number;
  amount: number;
  notes?: string;
  bookingId: string;
}) {
  if (isMockMode) {
    console.log("📧 MOCK MENTOR NOTIFICATION:");
    console.log({
      to,
      mentorName,
      menteeName,
      scheduledAt: scheduledAt.toLocaleString(),
      amount: `$${amount}`,
      bookingId,
    });
    return { success: true };
  }

  try {
    await resend!.emails.send({
      from: "BackChannel <bookings@back-channel.com>",
      to,
      subject: `💰 New Booking Request - $${amount} - BackChannel`,
      html: generateMentorNotificationHTML({
        mentorName,
        menteeName,
        scheduledAt,
        duration,
        amount,
        notes,
        bookingId,
      }),
    });
  } catch (error) {
    console.error("Failed to send mentor notification:", error);
    throw error;
  }
}


function generateMentorNotificationHTML({
  mentorName,
  menteeName,
  scheduledAt,
  duration,
  amount,
  notes,
  bookingId,
}: {
  mentorName: string;
  menteeName: string;
  scheduledAt: Date;
  duration: number;
  amount: number;
  notes?: string;
  bookingId: string;
}) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 600; }
          .amount { font-size: 32px; font-weight: bold; margin: 10px 0; color: #fff; text-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .badge { background-color: rgba(255,255,255,0.2); color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; display: inline-block; margin-top: 10px; }
          .content { padding: 40px 30px; }
          .booking-card { background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); border-radius: 12px; padding: 30px; margin: 30px 0; border-left: 5px solid #667eea; }
          .detail-row { display: flex; align-items: center; margin: 15px 0; }
          .detail-icon { width: 24px; height: 24px; margin-right: 15px; font-size: 18px; }
          .cta-section { text-align: center; margin: 40px 0; }
          .cta-button { display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 18px 35px; text-decoration: none; border-radius: 10px; font-weight: 600; margin: 10px; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3); transition: transform 0.2s; }
          .cta-button:hover { transform: translateY(-2px); }
          .cta-secondary { background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%); }
          .urgent-box { background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border: 2px solid #f59e0b; border-radius: 12px; padding: 25px; margin: 30px 0; text-align: center; }
          .notes-section { background-color: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .info-grid { background-color: #f8fafc; border-radius: 12px; padding: 25px; margin: 30px 0; }
          .info-item { margin: 12px 0; }
          .footer { background-color: #f8fafc; padding: 30px; text-align: center; color: #6b7280; font-size: 14px; border-top: 1px solid #e5e7eb; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 New Booking Request!</h1>
            <div class="amount">$${amount}</div>
            <div class="badge">MENTORSHIP OPPORTUNITY</div>
            <p style="margin: 15px 0 0 0; opacity: 0.9;">Someone wants to learn from your expertise!</p>
          </div>
          
          <div class="content">
            <p style="font-size: 18px; color: #4b5563; margin-bottom: 10px;">Hi ${mentorName},</p>
            <p style="color: #6b7280; margin-bottom: 30px;">You have a new mentorship request from <strong>${menteeName}</strong>. They're ready to pay <strong>$${amount}</strong> for your guidance!</p>

            <div class="booking-card">
              <h3 style="margin-top: 0; color: #374151; font-size: 20px;">📋 Session Details</h3>
              
              <div class="detail-row">
                <span class="detail-icon">🧑‍🎓</span>
                <div><strong>Mentee:</strong> ${menteeName}</div>
              </div>
              
              <div class="detail-row">
                <span class="detail-icon">📅</span>
                <div><strong>Date:</strong> ${scheduledAt.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</div>
              </div>
              
              <div class="detail-row">
                <span class="detail-icon">⏰</span>
                <div><strong>Time:</strong> ${scheduledAt.toLocaleTimeString('en-US', { 
                  hour: 'numeric', 
                  minute: '2-digit',
                  hour12: true 
                })}</div>
              </div>
              
              <div class="detail-row">
                <span class="detail-icon">⏱️</span>
                <div><strong>Duration:</strong> ${duration} minutes</div>
              </div>
              
              <div class="detail-row">
                <span class="detail-icon">💰</span>
                <div><strong>Your Earnings:</strong> <span style="color: #059669; font-weight: bold; font-size: 18px;">$${amount}</span></div>
              </div>
            </div>

            ${notes ? `
              <div class="notes-section">
                <h4 style="margin-top: 0; color: #0c4a6e;">💬 Message from ${menteeName}:</h4>
                <p style="margin-bottom: 0; font-style: italic;">"${notes}"</p>
              </div>
            ` : ''}

            <div class="urgent-box">
              <h3 style="margin-top: 0; color: #92400e;">⚡ Time-Sensitive Request</h3>
              <p style="margin-bottom: 0; color: #92400e;">Please respond within <strong>24 hours</strong>. ${menteeName} is waiting for your confirmation and ready to pay!</p>
            </div>
            
            <div class="cta-section">
              <a href="${process.env.NEXT_PUBLIC_URL}/bookings" class="cta-button">
                ✅ Accept & Create Google Meet
              </a>
              <br>
              <a href="${process.env.NEXT_PUBLIC_URL}/bookings" class="cta-button cta-secondary">
                📋 View Request Details
              </a>
            </div>

            <div class="info-grid">
              <h4 style="margin-top: 0; color: #374151;">💡 What happens when you accept?</h4>
              <div class="info-item">✅ Google Meet link automatically created and sent to both of you</div>
              <div class="info-item">✅ Professional calendar invitation with all details</div>
              <div class="info-item">✅ Automatic payment processing after successful session</div>
              <div class="info-item">✅ Reminder emails sent 24 hours before the meeting</div>
              <div class="info-item">✅ Opportunity to build your reputation and earn great reviews</div>
            </div>
          </div>

          <div class="footer">
            <p style="margin: 0;">© ${new Date().getFullYear()} BackChannel. Connecting mentors and mentees worldwide.</p>
            <p style="margin: 10px 0 0 0;">Need help? Contact <a href="mailto:support@back-channel.com" style="color: #667eea;">support@back-channel.com</a></p>
          </div>
        </div>
      </body>
    </html>
  `;
}