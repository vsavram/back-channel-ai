import { NextRequest, NextResponse } from "next/server";
import { MeetingAutomationService } from "@/lib/meetingAutomation";

const meetingService = new MeetingAutomationService();

export async function GET(request: NextRequest) {
  // Verify the request is from your cron service
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await meetingService.sendScheduledReminders();
    return NextResponse.json({ 
      success: true, 
      message: 'Reminders processed successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error processing reminders:', error);
    return NextResponse.json({ 
      error: 'Failed to process reminders' 
    }, { status: 500 });
  }
}