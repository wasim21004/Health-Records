import React from "react";
import { useNavigate } from "react-router-dom";
import "../CSS/AboutUs.css";
import NavBar from "./NavBar";
import hospitalImage from "../images/hospital.png";

const AboutUs = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
      <NavBar />
      <div className="relative hospital-image-container">
        <img
          src={hospitalImage}
          alt="Modern healthcare facility"
          className="hospital-image object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <h1 className="text-4xl text-white font-bold text-center mb-8 animate-fade-in">
            Transforming Healthcare Through Technology
          </h1>
        </div>
      </div>

      <div className="flex justify-center items-center py-16 px-4">
        <div className="flex flex-col space-y-8 w-full max-w-4xl p-8 bg-white dark:bg-gray-800 shadow-2xl rounded-2xl transition-all duration-300 hover:shadow-3xl">
          <div className="space-y-8">
            <h1 className="text-3xl font-sans font-bold text-center text-teal-600 mb-8">
              About Our Platform
            </h1>
            
            <section className="space-y-6">
              <div className="bg-white dark:bg-gray-700 p-6 rounded-xl shadow-sm">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                  Who We Are
                </h2>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  We're a passionate coalition of medical experts and tech innovators dedicated to 
                  modernizing healthcare record management. Our platform combines military-grade 
                  security with intuitive design, making EHR management seamless for everyone involved 
                  in patient care.
                </p>
              </div>

              <div className="bg-white dark:bg-gray-700 p-6 rounded-xl shadow-sm">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                  Our Innovative Solutions
                </h2>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-teal-50 dark:bg-teal-900 p-4 rounded-lg">
                    <h3 className="font-bold text-teal-800 dark:text-teal-200 mb-2">For Healthcare Providers</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Instant access to patient histories, secure messaging, and collaborative treatment planning tools
                    </p>
                  </div>
                  <div className="bg-teal-50 dark:bg-teal-900 p-4 rounded-lg">
                    <h3 className="font-bold text-teal-800 dark:text-teal-200 mb-2">For Patients</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Full control over your health data with one-click sharing and 24/7 access to medical records
                    </p>
                  </div>
                  <div className="bg-teal-50 dark:bg-teal-900 p-4 rounded-lg">
                    <h3 className="font-bold text-teal-800 dark:text-teal-200 mb-2">For Labs & Clinics</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Secure document uploads and real-time collaboration with healthcare teams
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-700 p-6 rounded-xl shadow-sm">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                  Our Security Promise
                </h2>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  Using blockchain technology and smart contracts, we ensure your data remains 
                  private and tamper-proof. Patients maintain complete control over access permissions, 
                  with instant revocation capabilities.
                </p>
              </div>

              <div className="bg-white dark:bg-gray-700 p-6 rounded-xl shadow-sm">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                  Get In Touch
                </h2>
                <div className="space-y-2 text-gray-600 dark:text-gray-300">
                  <p>Have questions? Our support team is here to help:</p>
                  <div className="flex flex-col space-y-1">
                    <div className="flex items-center">
                      <span className="font-medium w-24">Phone:</span>
                      <a href="tel:+1234567890" className="text-teal-600 hover:underline">
                        +1 (234) 567-890
                      </a>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium w-24">Email:</span>
                      <a href="mailto:support@ehrsecure.com" className="text-teal-600 hover:underline">
                        support@ehrsecure.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      <div className="flex justify-center mt-24 mb-16">
        <button
          className="bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-8 rounded-full transition-all 
                     duration-300 hover:scale-105 flex items-center"
          onClick={() => navigate("/")}
        >
          ← Return to Home
          <span className="ml-2 text-xl">🏠</span>
        </button>
      </div>
    </div>
  );
};

export default AboutUs;
