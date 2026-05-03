import React from 'react';
import { Phone, Headphones } from 'lucide-react';

function Footer() {
  return (
    <footer className="bg-gray-100 dark:bg-gray-800 border-t dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-6 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">Senior Ride</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">Dedicated ride service for senior citizens ensuring safety, comfort and trust.</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-3">Services</h4>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <li>Medical Rides</li><li>Daily Commute</li><li>Emergency Pickup</li><li>Family Tracking</li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <li>About Us</li><li>Privacy Policy</li><li>Terms & Conditions</li><li>Support</li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-3">Contact</h4>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-2">
            <Phone size={16} /> +91 90000 00000
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <Headphones size={16} /> 24/7 Support
          </div>
        </div>
      </div>
      <div className="text-center text-sm text-gray-500 dark:text-gray-400 py-4 border-t dark:border-gray-700">
        © 2026 Senior Ride. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
