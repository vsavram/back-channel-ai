// src/components/layout/FooterNavigation.tsx
import Link from 'next/link';

export function FooterNavigation() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Platform */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">
                Platform
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/search" className="text-base text-gray-500 hover:text-gray-900">
                    Find Mentors
                  </Link>
                </li>
                <li>
                  <Link href="/profile" className="text-base text-gray-500 hover:text-gray-900">
                    Profile
                  </Link>
                </li>
                <li>
                  <Link href="/bookings" className="text-base text-gray-500 hover:text-gray-900">
                    My Bookings
                  </Link>
                </li>
                <li>
                  <Link href="/availability" className="text-base text-gray-500 hover:text-gray-900">
                    Availability
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">
                Support
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/help" className="text-base text-gray-500 hover:text-gray-900">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/docs" className="text-base text-gray-500 hover:text-gray-900">
                    Documentation
                  </Link>
                </li>
                <li>
                  <a 
                    href="mailto:help@back-channel.com" 
                    className="text-base text-gray-500 hover:text-gray-900"
                  >
                    Contact Support
                  </a>
                </li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">
                Resources
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/docs" className="text-base text-gray-500 hover:text-gray-900">
                    User Guide
                  </Link>
                </li>
                <li>
                  <Link href="/help" className="text-base text-gray-500 hover:text-gray-900">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-base text-gray-500 hover:text-gray-900">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-base text-gray-500 hover:text-gray-900">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">
                BackChannel
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/about" className="text-base text-gray-500 hover:text-gray-900">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/" className="text-base text-gray-500 hover:text-gray-900">
                    Homepage
                  </Link>
                </li>
                <li>
                  <a 
                    href="mailto:help@back-channel.com" 
                    className="text-base text-gray-500 hover:text-gray-900"
                  >
                    help@back-channel.com
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="flex items-center space-x-4">
                <Link href="/" className="text-xl font-bold text-gray-900">
                  BackChannel
                </Link>
                <p className="text-sm text-gray-500">
                  Professional mentorship platform
                </p>
              </div>
              
              <div className="mt-4 md:mt-0 flex items-center space-x-6">
                <Link href="/docs" className="text-sm text-gray-500 hover:text-gray-900">
                  Documentation
                </Link>
                <Link href="/help" className="text-sm text-gray-500 hover:text-gray-900">
                  Help
                </Link>
                <p className="text-sm text-gray-500">
                  © 2024 BackChannel. All rights reserved.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}