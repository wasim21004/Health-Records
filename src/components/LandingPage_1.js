import React, { useState } from "react";
import NavBar from "./NavBar";
import { Link } from "react-router-dom";
import lp_11 from "./lp_11.png";
import lp_10 from "./lp_10.png";
import lp_12 from "./lp_12.png";

function LandingPage() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      <NavBar />
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          {/* Image Gallery */}
          <div className="lg:w-1/2 relative group overflow-hidden rounded-2xl shadow-xl transition-all duration-500 hover:shadow-2xl">
            <div className="relative h-96 w-full">
              <img
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-in-out ${
                  !isHovered ? "opacity-100" : "opacity-0"
                }`}
                src={lp_10}
                alt="Secure blockchain network visualization"
              />
              <img
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-in-out ${
                  isHovered ? "opacity-100" : "opacity-0"
                }`}
                src={lp_12}
                alt="Medical professionals accessing records"
              />
              <img
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-in-out ${
                  !isHovered ? "opacity-100" : "opacity-0"
                }`}
                src={lp_11}
                alt="Encrypted data transfer illustration"
              />
            </div>
          </div>

          {/* Content */}
          <div className="lg:w-1/2 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 transition-colors">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
              Health Records<br />
              <span className="text-blue-600">Powered by Blockchain and AI</span>
            </h2>
            
            <div className="space-y-6 text-gray-600 dark:text-gray-300 leading-relaxed">
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Why Trust Us?
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-center">
                    <span className="text-green-400 mr-2">✦</span>
                    Unbreakable blockchain security
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-400 mr-2">✦</span>
                    24/7 Access from any device
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-400 mr-2">✦</span>
                    HIPAA-compliant data handling
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Your Data, Your Control
                </h3>
                <p>
                  Through decentralized technology and military-grade encryption, we ensure your medical history remains private yet accessible when you need it most.
                </p>
              </div>

              <Link 
                to="/login"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-300 transform hover:scale-105"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                Get Started →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;