import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface EmailData {
  to: string;
  mentorName: string;
  menteeName: string;
  scheduledAt: Date;
  duration: number;
  meetingUrl: string;
  meetingId: string;
  eventId: string;
}

export async function sendMeetingConfirmation(data: EmailData) {
  const { to, mentorName, menteeName, scheduledAt, duration, meetingUrl, meetingId } = data;

  const subject = `Meeting Confirmed: ${mentorName} & ${menteeName}`;
  const html = generateConfirmationEmailHTML(data);

  try {
    await resend.emails.send({
      from: 'meetings@yourapp.com',
      to,
      subject,
      html,
    });
  } catch (error) {
    console.error('Failed to send confirmation email:', error);
    throw error;
  }
}

export async function sendMeetingReminder(data: EmailData) {
  const { to, mentorName, menteeName, scheduledAt, meetingUrl } = data;

  const subject = `Reminder: Meeting Tomorrow with ${mentorName}`;
  const html = generateReminderEmailHTML(data);

  try {
    await resend.emails.send({
      from: 'meetings@yourapp.com',
      to,
      subject,
      html,
    });
  } catch (error) {
    console.error('Failed to send reminder email:', error);
    throw error;
  }
}

function generateConfirmationEmailHTML(data: EmailData): string {
  const { mentorName, menteeName, scheduledAt, duration, meetingUrl, meetingId } = data;

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 600; }
          .badge { background-color: rgba(255,255,255,0.2); color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; display: inline-block; margin-top: 10px; }
          .content { padding: 40px 30px; }
          .meeting-card { background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); border-radius: 12px; padding: 30px; margin: 30px 0; border-left: 5px solid #667eea; }
          .meeting-detail { display: flex; align-items: center; margin: 15px 0; }
          .meeting-detail .icon { width: 20px; height: 20px; margin-right: 15px; }
          .meeting-detail strong { min-width: 80px; display: inline-block; }
          .cta-button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3); transition: transform 0.2s; }
          .cta-button:hover { transform: translateY(-2px); }
          .tips-section { background-color: #f8fafc; border-radius: 8px; padding: 25px; margin: 30px 0; border-left: 4px solid #10b981; }
          .tips-list { list-style: none; padding: 0; }
          .tips-list li { margin: 10px 0; padding-left: 25px; position: relative; }
          .tips-list li:before { content: "✓"; position: absolute; left: 0; color: #10b981; font-weight: bold; }
          .footer { background-color: #f8fafc; padding: 30px; text-align: center; color: #6b7280; font-size: 14px; border-top: 1px solid #e5e7eb; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Meeting Confirmed!</h1>
            <div class="badge">GOOGLE MEET</div>
          </div>
          
          <div class="content">
            <p style="font-size: 18px; color: #4b5563; margin-bottom: 30px;">
              Your mentorship session has been successfully scheduled and a Google Meet link has been created.
            </p>

            <div class="meeting-card">
              <h2 style="margin-top: 0; color: #374151;">📅 Meeting Details</h2>
              
              <div class="meeting-detail">
                <span class="icon">📅</span>
                <div>
                  <strong>Date:</strong> ${scheduledAt.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
              </div>
              
              <div class="meeting-detail">
                <span class="icon">🕐</span>
                <div>
                  <strong>Time:</strong> ${scheduledAt.toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit', 
                    timeZoneName: 'short' 
                  })}
                </div>
              </div>
              
              <div class="meeting-detail">
                <span class="icon">⏱️</span>
                <div><strong>Duration:</strong> ${duration} minutes</div>
              </div>
              
              <div class="meeting-detail">
                <span class="icon">👨‍💼</span>
                <div><strong>Mentor:</strong> ${mentorName}</div>
              </div>
              
              <div class="meeting-detail">
                <span class="icon">👩‍🎓</span>
                <div><strong>Mentee:</strong> ${menteeName}</div>
              </div>
              
              <div class="meeting-detail">
                <span class="icon">🆔</span>
                <div><strong>Meeting ID:</strong> ${meetingId}</div>
              </div>
            </div>

            <div style="text-align: center; margin: 40px 0;">
              <a href="${meetingUrl}" class="cta-button">
                🚀 Join Google Meet
              </a>
            </div>

            <div class="tips-section">
              <h3 style="margin-top: 0; color: #065f46;">💡 Meeting Preparation Tips</h3>
              <ul class="tips-list">
                <li>Join 5-10 minutes early to test your audio and video</li>
                <li>Ensure you have a stable internet connection</li>
                <li>Find a quiet, well-lit space for the best experience</li>
                <li>Prepare your questions and goals for the session</li>
                <li>Have a notepad ready to jot down key insights</li>
              </ul>
            </div>

            <div style="background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 20px; margin: 30px 0;">
              <p style="margin: 0; color: #92400e;">
                <strong>📧 Automatic Reminders:</strong> You'll receive a reminder email 24 hours before your meeting. 
                The meeting has also been automatically added to your Google Calendar.
              </p>
            </div>
          </div>

          <div class="footer">
            <p>This meeting was automatically created and scheduled through your mentorship platform.</p>
            <p>Need help? Contact our support team or visit our help center.</p>
            <p>© ${new Date().getFullYear()} Your Mentorship Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

function generateReminderEmailHTML(data: EmailData): string {
  const { mentorName, menteeName, scheduledAt, meetingUrl } = data;

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 40px 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 600; }
          .content { padding: 40px 30px; }
          .reminder-card { background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 12px; padding: 30px; margin: 30px 0; border-left: 5px solid #f59e0b; }
          .cta-button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
          .prep-section { background-color: #f0f9ff; border-radius: 8px; padding: 25px; margin: 30px 0; border-left: 4px solid #0ea5e9; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ Meeting Reminder</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your session is tomorrow!</p>
          </div>
          
          <div class="content">
            <div class="reminder-card">
              <h2 style="margin-top: 0;">📅 Tomorrow's Meeting</h2>
              <p><strong>Date:</strong> ${scheduledAt.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p><strong>Time:</strong> ${scheduledAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })}</p>
              <p><strong>Participants:</strong> ${mentorName} & ${menteeName}</p>
            </div>

            <div style="text-align: center; margin: 40px 0;">
              <a href="${meetingUrl}" class="cta-button">
                🚀 Join Google Meet
              </a>
            </div>

            <div class="prep-section">
              <h3 style="margin-top: 0;">🎯 Last-Minute Preparation</h3>
              <ul>
                <li>Review your goals and questions for the session</li>
                <li>Test your camera and microphone</li>
                <li>Prepare your workspace (good lighting, minimal distractions)</li>
                <li>Have a pen and paper ready for notes</li>
                <li>Join 5 minutes early to avoid any technical issues</li>
              </ul>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
}