// src/app/(dashboard)/docs/page.tsx
"use client";

import Link from 'next/link';

export default function DocumentationPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">BackChannel Documentation</h1>
          <p className="text-xl text-gray-600">
            Everything you need to know about using BackChannel for mentorship and career development.
          </p>
        </div>

        {/* Quick Navigation */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Quick Navigation</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <a href="#getting-started" className="text-blue-600 hover:text-blue-800">Getting Started</a>
            <a href="#for-mentees" className="text-blue-600 hover:text-blue-800">For Mentees</a>
            <a href="#for-mentors" className="text-blue-600 hover:text-blue-800">For Mentors</a>
            <a href="#payments" className="text-blue-600 hover:text-blue-800">Payments & Fees</a>
            <a href="#meetings" className="text-blue-600 hover:text-blue-800">Video Meetings</a>
            <a href="#best-practices" className="text-blue-600 hover:text-blue-800">Best Practices</a>
            <a href="#policies" className="text-blue-600 hover:text-blue-800">Policies</a>
            <a href="#contact" className="text-blue-600 hover:text-blue-800">Contact</a>
          </div>
        </div>

        <div className="space-y-8">
          {/* Getting Started */}
          <section id="getting-started" className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Getting Started</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">What is BackChannel?</h3>
                <p className="text-gray-600">
                  BackChannel is a professional mentorship platform that connects mentees with industry experts for personalized career guidance, 
                  skill development, and professional growth. Our platform facilitates meaningful one-on-one sessions between mentors and mentees 
                  across various industries and expertise areas.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Creating Your Account</h3>
                <ol className="list-decimal list-inside space-y-2 text-gray-600">
                  <li>Visit BackChannel and click "Sign Up"</li>
                  <li>Choose your role: Mentee or Mentor</li>
                  <li>Complete your profile with accurate information</li>
                  <li>Verify your email address</li>
                  <li>Start exploring the platform!</li>
                </ol>
              </div>
            </div>
          </section>

          {/* For Mentees */}
          <section id="for-mentees" className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">For Mentees</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Finding the Right Mentor</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Use our search filters to find mentors by industry, company, location, and expertise</li>
                  <li>Read mentor profiles carefully to understand their background and specialties</li>
                  <li>Check their availability and rates before booking</li>
                  <li>Look for mentors whose career path aligns with your goals</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Booking a Session</h3>
                <ol className="list-decimal list-inside space-y-1 text-gray-600">
                  <li>Browse available time slots on the mentor's profile</li>
                  <li>Select your preferred date and time</li>
                  <li>Choose session duration (15, 30, 45, or 60 minutes)</li>
                  <li>Add session notes to help the mentor prepare</li>
                  <li>Confirm your booking - you'll only be charged if the mentor accepts</li>
                </ol>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Preparing for Your Session</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Prepare specific questions or topics you want to discuss</li>
                  <li>Share relevant background information in your booking notes</li>
                  <li>Test your video setup before the meeting</li>
                  <li>Have a notepad ready to take notes</li>
                </ul>
              </div>
            </div>
          </section>

          {/* For Mentors */}
          <section id="for-mentors" className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">For Mentors</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Setting Up Your Mentor Profile</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Complete all profile sections: bio, experience, company, and role</li>
                  <li>Add your areas of expertise and specialties</li>
                  <li>Set competitive but fair hourly rates</li>
                  <li>Upload a professional profile picture</li>
                  <li>Enable "Currently accepting new mentees" to appear in search results</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Managing Your Availability</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Add single time slots or create recurring availability</li>
                  <li>Set your timezone to avoid scheduling conflicts</li>
                  <li>Update your schedule regularly to reflect your availability</li>
                  <li>Block out time for preparation between sessions</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Handling Booking Requests</h3>
                <ol className="list-decimal list-inside space-y-1 text-gray-600">
                  <li>Review booking requests in your dashboard</li>
                  <li>Check the mentee's background and session notes</li>
                  <li>Accept or decline requests within 24-48 hours</li>
                  <li>Once accepted, a Google Meet link is automatically created</li>
                  <li>Prepare for the session based on the mentee's notes</li>
                </ol>
              </div>
            </div>
          </section>

          {/* Payments & Fees */}
          <section id="payments" className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Payments & Fees</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">How Payments Work</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Mentees are only charged when mentors accept their booking requests</li>
                  <li>Payments are processed securely through Stripe</li>
                  <li>All major credit cards and digital payment methods are accepted</li>
                  <li>Payments are automatically calculated based on session duration and mentor's hourly rate</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Platform Fees</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-blue-800 mb-2">
                    <strong>BackChannel Platform Fee:</strong> A small service fee is included in the session price to maintain and improve our platform.
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-blue-700 text-sm">
                    <li>Covers secure payment processing</li>
                    <li>Video meeting infrastructure and support</li>
                    <li>Platform maintenance and new feature development</li>
                    <li>Customer support and dispute resolution</li>
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Mentor Payouts</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Mentors receive payouts after successful session completion</li>
                  <li>Funds are processed within 3-5 business days</li>
                  <li>Detailed earning reports available in your mentor dashboard</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Video Meetings */}
          <section id="meetings" className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Video Meetings</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Meeting Technology</h3>
                <p className="text-gray-600 mb-2">
                  BackChannel automatically creates Google Meet links for all confirmed sessions.
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>No additional software installation required</li>
                  <li>Works on desktop, tablet, and mobile devices</li>
                  <li>High-quality video and audio</li>
                  <li>Screen sharing capabilities for presentations</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Technical Requirements</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Stable internet connection (broadband recommended)</li>
                  <li>Working camera and microphone</li>
                  <li>Modern web browser (Chrome, Firefox, Safari, Edge)</li>
                  <li>Quiet environment for the best experience</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Meeting Etiquette</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Join the meeting on time</li>
                  <li>Test your audio/video before the session</li>
                  <li>Mute when not speaking to reduce background noise</li>
                  <li>Be professional and respectful</li>
                  <li>Have good lighting and a clear background</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Best Practices */}
          <section id="best-practices" className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Best Practices</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">For Mentees</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600 text-sm">
                  <li>Come prepared with specific questions</li>
                  <li>Be open about your goals and challenges</li>
                  <li>Take notes during the session</li>
                  <li>Follow up on action items</li>
                  <li>Provide feedback after sessions</li>
                  <li>Be respectful of the mentor's time</li>
                  <li>Ask for resources and recommendations</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">For Mentors</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600 text-sm">
                  <li>Review mentee's background before sessions</li>
                  <li>Be punctual and prepared</li>
                  <li>Ask clarifying questions to understand needs</li>
                  <li>Provide actionable advice and next steps</li>
                  <li>Share relevant resources and connections</li>
                  <li>Be honest about your expertise limits</li>
                  <li>Encourage questions and active participation</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Policies */}
          <section id="policies" className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Policies</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Cancellation Policy</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Mentees can cancel bookings up to 24 hours before the session for a full refund</li>
                  <li>Cancellations within 24 hours may be subject to fees</li>
                  <li>Mentors should provide at least 24 hours notice for cancellations</li>
                  <li>Emergency cancellations will be handled case-by-case</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Code of Conduct</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Maintain professional and respectful communication</li>
                  <li>Respect confidentiality and privacy</li>
                  <li>Provide honest and constructive feedback</li>
                  <li>Report any inappropriate behavior</li>
                  <li>Follow platform guidelines and terms of service</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Dispute Resolution</h3>
                <p className="text-gray-600">
                  If you encounter any issues with sessions, payments, or user behavior, please contact our support team. 
                  We're committed to resolving disputes fairly and quickly.
                </p>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section id="contact" className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact & Support</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Get Help</h3>
                <div className="space-y-2 text-gray-600">
                  <p>
                    <strong>Email:</strong>{' '}
                    <a href="mailto:help@back-channel.com" className="text-blue-600 hover:text-blue-800">
                      help@back-channel.com
                    </a>
                  </p>
                  <p><strong>Response Time:</strong> Within 24 hours</p>
                  <p>
                    <strong>FAQ:</strong>{' '}
                    <Link href="/help" className="text-blue-600 hover:text-blue-800">
                      Visit our Help Center
                    </Link>
                  </p>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Report Issues</h3>
                <p className="text-gray-600 text-sm">
                  For urgent issues, inappropriate behavior, or platform bugs, please email us immediately with detailed information. 
                  Include booking IDs, screenshots, and any relevant details to help us resolve the issue quickly.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer Links */}
        <div className="mt-12 pt-8 border-t border-gray-200 text-center">
          <div className="flex justify-center space-x-6 text-sm text-gray-600">
            <Link href="/help" className="hover:text-gray-900">Help Center</Link>
            <Link href="/terms" className="hover:text-gray-900">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-gray-900">Privacy Policy</Link>
            <a href="mailto:help@back-channel.com" className="hover:text-gray-900">Contact Support</a>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            © 2024 BackChannel. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}