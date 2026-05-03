import React from 'react'
import { UserCircle, Star } from 'lucide-react'

function About() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">

      <div className="flex-1 px-6 py-16">
        <h1 className="text-4xl font-bold text-center text-gray-800 dark:text-white">
          About Senior Ride
        </h1>
        <p className="text-center text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mt-4 mb-14">
          Senior Ride is a dedicated ride service created to help senior citizens travel
          safely, comfortably and independently. Our mission is to provide trust, care
          and dignity with every ride.
        </p>

        <div className="max-w-6xl mx-auto grid gap-10 md:grid-cols-2 mb-20">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow">
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">
              Our Mission
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              To empower senior citizens with safe and reliable transportation while
              reducing dependency and improving quality of life.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow">
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">
              Our Vision
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              To become India’s most trusted senior transportation platform with
              compassion, technology and service excellence.
            </p>
          </div>
        </div>

        <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-10">
          What Our Customers Say
        </h2>

        <div className="max-w-7xl mx-auto grid gap-8 sm:grid-cols-2 lg:grid-cols-3">

          <FeedbackCard
            name="Ramesh Sharma"
            text="Senior Ride has made my hospital visits stress-free. Drivers are polite and always on time."
          />

          <FeedbackCard
            name="Savitri Devi"
            text="Very comfortable rides and caring drivers. I feel safe traveling alone now."
          />

          <FeedbackCard
            name="Anil Verma"
            text="Excellent service for seniors. My family can track my ride which gives them peace of mind."
          />

        </div>
      </div>

      <footer className="bg-gray-100 dark:bg-gray-800 border-t dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-6 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
              Senior Ride
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Dedicated ride service for senior citizens ensuring safety, comfort and trust.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-3">
              Services
            </h4>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>Medical Rides</li>
              <li>Daily Commute</li>
              <li>Emergency Pickup</li>
              <li>Family Tracking</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-3">
              Company
            </h4>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>About Us</li>
              <li>Privacy Policy</li>
              <li>Terms & Conditions</li>
              <li>Support</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-3">
              Contact
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              +91 90000 00000
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              24/7 Customer Support
            </p>
          </div>

        </div>

        <div className="text-center text-sm text-gray-500 dark:text-gray-400 py-4 border-t dark:border-gray-700">
          © 2026 Senior Ride. All rights reserved.
        </div>
      </footer>

    </div>
  )
}

function FeedbackCard({ name, text }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow hover:shadow-lg transition">
      <div className="flex items-center gap-3 mb-3">
        <UserCircle className="h-10 w-10 text-indigo-600" />
        <div>
          <p className="text-sm font-semibold text-gray-800 dark:text-white">
            {name}
          </p>
          <div className="flex gap-1 text-yellow-500">
            <Star size={14} fill="currentColor" />
            <Star size={14} fill="currentColor" />
            <Star size={14} fill="currentColor" />
            <Star size={14} fill="currentColor" />
            <Star size={14} fill="currentColor" />
          </div>
        </div>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300">
        {text}
      </p>
    </div>
  )
}

export default About

