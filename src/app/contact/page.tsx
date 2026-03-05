// app/contact/page.jsx
'use client';

import React from 'react';
import Image from 'next/image';

const ContactPage = () => {
  return (
    <main className="min-h-screen flex justify-center items-center py-10 bg-black">
      <div className="flex w-[90vw] h-auto flex-col md:flex-row rounded-lg shadow-2xl overflow-hidden bg-gray-900">
        {/* Left Section: Logo + Map */}
        <div className="w-full md:w-1/2 flex flex-col">
          <div className="flex items-center justify-between p-4 bg-gray-800">
            {/* IIITH Logo */}
            <Image
              src="/iiith.png" // 👉 Place iiith-logo.png in /public folder
              alt="IIIT Hyderabad Logo"
              width={80}
              height={80}
              className="object-contain"
            />
            <h2 className="text-2xl md:text-3xl font-semibold text-white">
              Contact Details
            </h2>
          </div>
          <iframe
            className="w-full h-96 md:h-full border-t border-gray-700"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3806.319747209789!2d78.34965807498715!3d17.44297318347895!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b97b411d51a62d5%3A0xcf7f13b631d87f7!2sInternational%20Institute%20of%20Information%20Technology%20(IIIT)%20Hyderabad!5e0!3m2!1sen!2sin!4v1695484855877!5m2!1sen!2sin"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        {/* Right Section: Address & Info */}
        <div className="w-full md:w-1/2 bg-gray-950 flex flex-col justify-center p-8 text-white">
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-blue-400">Address</h3>
            <p className="text-lg text-gray-300">
              Center for Visual Information Technology
            </p>
            <p className="text-lg text-gray-300">
              International Institute of Information Technology
            </p>
            <p className="text-lg text-gray-300">Gachibowli, Hyderabad</p>
            <p className="text-lg text-gray-300">Telangana - 500032</p>
          </div>

          <div className="mt-8 space-y-4">
            <h3 className="text-xl font-bold text-blue-400">
              Contact Information
            </h3>
            <p className="text-lg text-gray-300">📞 +91-40-6653-1255</p>
            <p className="text-lg text-gray-300">📞 +91-40-6653-1413</p>
            <p className="text-lg text-gray-300">📧 cvitocr [at] gmail [dot] com</p>
            <p className="text-lg text-gray-300">🕘 Monday - Friday: 9 AM to 5 PM</p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ContactPage;
