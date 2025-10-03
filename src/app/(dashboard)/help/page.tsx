// src/app/(dashboard)/help/page.tsx
"use client";

import { useState } from 'react';
import Link from 'next/link';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'general' | 'mentees' | 'mentors' | 'payments' | 'technical';
}

export default function HelpPage() {
  const [openFAQ, setOpenFAQ] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const faqData: FAQItem[] = [
    // General
    {
      id: 'what-is-backchannel',
      question: 'What is BackChannel?',
      answer: 'BackChannel is a professional mentorship platform that connects mentees with industry experts for personalized career guidance. We facilitate one-on-one video sessions between mentors and mentees across various industries.',
      category: 'general'
    },
    {
      id: 'how-it-works',
      question: 'How does BackChannel work?',
      answer: 'Mentees search for mentors based on industry, expertise, and availability. They can book sessions directly through the platform. Once a mentor accepts a booking request, a Google Meet link is automatically created for the session.',
      category: 'general'
    },
    {
      id: 'account-setup',
      question: 'How do I create an account?',
      answer: 'Click "Sign Up" and choose whether you want to be a mentee or mentor. Complete your profile with accurate information, verify your email, and you\'re ready to start using the platform!',
      category: 'general'
    },

    // For Mentees
    {
      id: 'finding-mentors',
      question: 'How do I find the right mentor?',
      answer: 'Use our search filters to find mentors by industry, company, location, expertise, and price range. Read their profiles carefully to understand their background and specialties. Look for mentors whose career path aligns with your goals.',
      category: 'mentees'
    },
    {
      id: 'booking-process',
      question: 'How do I book a session with a mentor?',
      answer: 'Browse the mentor\'s available time slots, select your preferred date and time, choose session duration (15-60 minutes), add notes about what you\'d like to discuss, and confirm your booking. You\'ll only be charged if the mentor accepts your request.',
      category: 'mentees'
    },
    {
      id: 'session-preparation',
      question: 'How should I prepare for my mentorship session?',
      answer: 'Prepare specific questions or topics you want to discuss, share relevant background information in your booking notes, test your video setup beforehand, and have a notepad ready to take notes during the session.',
      category: 'mentees'
    },
    {
      id: 'mentor-doesnt-respond',
      question: 'What if a mentor doesn\'t respond to my booking request?',
      answer: 'Mentors typically respond within 24-48 hours. If you haven\'t heard back after this time, feel free to try booking with another mentor or contact our support team for assistance.',
      category: 'mentees'
    },

    // For Mentors
    {
      id: 'becoming-mentor',
      question: 'How do I become a mentor on BackChannel?',
      answer: 'Create a mentor account, complete your profile with your professional background, set your areas of expertise, establish your hourly rate, and enable "Currently accepting new mentees" to appear in search results.',
      category: 'mentors'
    },
    {
      id: 'setting-availability',
      question: 'How do I manage my availability?',
      answer: 'Use the availability management tool to add single time slots or create recurring availability patterns. You can set your timezone, add multiple slots at once, and update your schedule anytime.',
      category: 'mentors'
    },
    {
      id: 'handling-requests',
      question: 'How do I handle booking requests?',
      answer: 'Review booking requests in your dashboard, check the mentee\'s background and session notes, then accept or decline within 24-48 hours. Once accepted, a Google Meet link is automatically created and shared with both parties.',
      category: 'mentors'
    },
    {
      id: 'setting-rates',
      question: 'How should I set my hourly rate?',
      answer: 'Consider your experience level, industry standards, and the value you provide. Research similar mentors on the platform for guidance. Rates typically range from $25-200 per hour depending on expertise and experience.',
      category: 'mentors'
    },

    // Payments
    {
      id: 'payment-timing',
      question: 'When am I charged for a session?',
      answer: 'Mentees are only charged when mentors accept their booking requests. If a mentor declines, you won\'t be charged. Payments are processed securely through Stripe.',
      category: 'payments'
    },
    {
      id: 'payment-methods',
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards (Visa, Mastercard, American Express, Discover) and digital payment methods through our secure Stripe integration.',
      category: 'payments'
    },
    {
      id: 'refunds',
      question: 'Can I get a refund?',
      answer: 'You can cancel bookings up to 24 hours before the session for a full refund. Cancellations within 24 hours may be subject to fees. Emergency situations are handled case-by-case.',
      category: 'payments'
    },
    {
      id: 'mentor-payouts',
      question: 'How do mentor payouts work?',
      answer: 'Mentors receive payouts after successful session completion. Funds are processed within 3-5 business days. Detailed earning reports are available in your mentor dashboard.',
      category: 'payments'
    },

    // Technical
    {
      id: 'video-requirements',
      question: 'What do I need for video sessions?',
      answer: 'You need a stable internet connection, working camera and microphone, and a modern web browser. Google Meet works on desktop, tablet, and mobile devices without additional software.',
      category: 'technical'
    },
    {
      id: 'meeting-link',
      question: 'How do I join my session?',
      answer: 'Once your booking is confirmed, you\'ll receive a Google Meet link via email and can access it from your dashboard. Click "Join Meeting" when it\'s time for your session.',
      category: 'technical'
    },
    {
      id: 'technical-issues',
      question: 'What if I have technical problems during a session?',
      answer: 'Try refreshing your browser, checking your internet connection, or switching devices. If problems persist, contact support immediately and we\'ll help resolve the issue and reschedule if needed.',
      category: 'technical'
    },
  ];

  const categories = [
    { id: 'all', label: 'All Questions' },
    { id: 'general', label: 'General' },
    { id: 'mentees', label: 'For Mentees' },
    { id: 'mentors', label: 'For Mentors' },
    { id: 'payments', label: 'Payments & Billing' },
    { id: 'technical', label: 'Technical Support' },
  ];

  const filteredFAQs = selectedCategory === 'all' 
    ? faqData 
    : faqData.filter(faq => faq.category === selectedCategory);

  const toggleFAQ = (id: string) => {
    setOpenFAQ(openFAQ === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Help Center</h1>
          <p className="text-xl text-gray-600">
            Find answers to common questions and get the help you need.
          </p>
        </div>

        {/* Quick Contact */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg text-white p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold mb-2">Need immediate help?</h2>
              <p className="opacity-90">Contact our support team for personalized assistance.</p>
            </div>
            <div className="text-right">
              <a 
                href="mailto:help@back-channel.com"
                className="bg-white text-blue-600 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors inline-flex items-center"
              >
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Email Support
              </a>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Browse by Category</h3>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-600 mt-1">
              {selectedCategory === 'all' 
                ? `${filteredFAQs.length} questions` 
                : `${filteredFAQs.length} questions in ${categories.find(c => c.id === selectedCategory)?.label}`
              }
            </p>
          </div>
          
          <div className="divide-y divide-gray-200">
            {filteredFAQs.map((faq) => (
              <div key={faq.id} className="p-6">
                <button
                  onClick={() => toggleFAQ(faq.id)}
                  className="w-full text-left flex items-center justify-between focus:outline-none"
                >
                  <h3 className="text-lg font-medium text-gray-900 pr-4">
                    {faq.question}
                  </h3>
                  <svg
                    className={`w-5 h-5 text-gray-500 transition-transform ${
                      openFAQ === faq.id ? 'transform rotate-180' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {openFAQ === faq.id && (
                  <div className="mt-4 text-gray-600 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Additional Resources */}
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="bg-blue-100 rounded-lg p-2 mr-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Documentation</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Comprehensive guides and documentation for using BackChannel effectively.
            </p>
            <Link 
              href="/docs" 
              className="text-blue-600 hover:text-blue-800 font-medium inline-flex items-center"
            >
              View Documentation
              <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="bg-green-100 rounded-lg p-2 mr-3">
                <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 2.25a9.75 9.75 0 109.75 9.75A9.75 9.75 0 0012 2.25z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Contact Support</h3>
            </div>
            <div className="space-y-2 text-gray-600 mb-4">
              <p><strong>Email:</strong> help@back-channel.com</p>
              <p><strong>Response Time:</strong> Within 24 hours</p>
              <p><strong>Available:</strong> Monday - Friday, 9 AM - 6 PM EST</p>
            </div>
            <a 
              href="mailto:help@back-channel.com" 
              className="text-green-600 hover:text-green-800 font-medium inline-flex items-center"
            >
              Send us an email
              <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Still Need Help */}
        <div className="bg-white rounded-lg shadow p-6 mt-8 text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Still need help?
          </h3>
          <p className="text-gray-600 mb-6">
            Can't find what you're looking for? Our support team is here to help you succeed on BackChannel.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="mailto:help@back-channel.com"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors inline-flex items-center justify-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email Support
            </a>
            <Link 
              href="/docs"
              className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors inline-flex items-center justify-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              Read Documentation
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-gray-200 text-center">
          <div className="flex justify-center space-x-6 text-sm text-gray-600">
            <Link href="/docs" className="hover:text-gray-900">Documentation</Link>
            <Link href="/terms" className="hover:text-gray-900">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-gray-900">Privacy Policy</Link>
            <a href="mailto:help@back-channel.com" className="hover:text-gray-900">Contact Support</a>
          </div>
        </div>
      </div>
    </div>
  );
}