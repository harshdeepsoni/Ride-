import React from 'react'
import {
  ShieldCheck,
  HeartHandshake,
  Clock,
  Headphones,
  MapPin,
  Car,
  Users,
  PhoneCall
} from 'lucide-react'

function Services() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">

      <div className="flex-1 px-6 py-16">
        <h1 className="text-4xl font-bold text-center text-gray-800 dark:text-white">
          Our Services
        </h1>
        <p className="text-center text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mt-4 mb-14">
          Senior Ride is built to provide safe, reliable and comfortable transportation
          specially for elderly people with care, dignity and trust.
        </p>

        <div className="max-w-7xl mx-auto grid gap-8 sm:grid-cols-2 lg:grid-cols-3">

          <ServiceCard
            icon={<ShieldCheck className="h-12 w-12 text-indigo-600" />}
            title="Safe & Secure Rides"
            text="All drivers are verified and rides are monitored to ensure complete safety."
          />

          <ServiceCard
            icon={<HeartHandshake className="h-12 w-12 text-indigo-600" />}
            title="Senior Friendly Drivers"
            text="Drivers trained to help seniors with patience, respect and assistance."
          />

          <ServiceCard
            icon={<Clock className="h-12 w-12 text-indigo-600" />}
            title="On-Time Pickup"
            text="No unnecessary waiting. We value time and punctuality."
          />

          <ServiceCard
            icon={<MapPin className="h-12 w-12 text-indigo-600" />}
            title="Hospital & Medical Visits"
            text="Easy rides for hospital checkups, clinics and emergency visits."
          />

          <ServiceCard
            icon={<Car className="h-12 w-12 text-indigo-600" />}
            title="Comfortable Vehicles"
            text="Clean, spacious and comfortable vehicles suitable for seniors."
          />

          <ServiceCard
            icon={<Users className="h-12 w-12 text-indigo-600" />}
            title="Family Tracking"
            text="Family members can track rides and stay stress-free."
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
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-2">
              <PhoneCall size={16} /> +91 90000 00000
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

    </div>
  )
}

function ServiceCard({ icon, title, text }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-7 rounded-2xl shadow hover:shadow-xl transition">
      <div className="mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
        {title}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
        {text}
      </p>
    </div>
  )
}

export default Services
