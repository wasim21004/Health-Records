import React, { useState } from "react";
import Web3 from "web3";
import PatientRegistration from "../build/contracts/PatientRegistration.json";
import { useNavigate } from "react-router-dom";
import "../CSS/DoctorLoginPage.css";
import NavBar from "./NavBar";
import { motion } from "framer-motion";

const PatientLogin = () => {
  const navigate = useNavigate();
  const [hhNumberError, sethhNumberError] = useState("");
  const [hhNumber, sethhNumber] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handlehhNumberChange = (e) => {
    const inputhhNumber = e.target.value;
    const phoneRegex = /^\d{6}$/;
    if (phoneRegex.test(inputhhNumber)) {
      sethhNumber(inputhhNumber);
      sethhNumberError("");
    } else {
      sethhNumber(inputhhNumber);
      sethhNumberError("Please enter a 6-digit HH Number.");
    }
  };

  const handleCheckRegistration = async () => {
    setIsLoading(true);
    try {
      const web3 = new Web3(window.ethereum);
      const networkId = await web3.eth.net.getId();
      const deployedNetwork = PatientRegistration.networks[networkId];
      const contract = new web3.eth.Contract(
        PatientRegistration.abi,
        deployedNetwork?.address
      );

      const isRegisteredResult = await contract.methods
        .isRegisteredPatient(hhNumber)
        .call();

      if (isRegisteredResult) {
        const isValidPassword = await contract.methods
          .validatePassword(hhNumber, password)
          .call();

        if (isValidPassword) {
          navigate(`/patient/${hhNumber}`);
        } else {
          sethhNumberError("Incorrect credentials. Please try again.");
        }
      } else {
        sethhNumberError("Account not found. Please check your HH Number.");
      }
    } catch (error) {
      console.error("Error:", error);
      sethhNumberError("Connection error. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800 bg-gradient-to-br from-bg-white to-slate-300">
      <NavBar />
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-4"
      >
        <div className="w-full max-w-md bg-gray-50/50 dark:bg-gray-800/50 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-gray-700/30">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-blue-300 bg-clip-text text-transparent mb-2">
              Patient Portal
            </h1>
            <p className="text-gray-400">Secure access to medical records</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                HH Number
              </label>
              <div className="relative">
                <input
                  id="hhNumber"
                  type="text"
                  value={hhNumber}
                  onChange={handlehhNumberChange}
                  className={`w-full px-4 py-3 bg-gray-100/50 border ${
                    hhNumberError ? "border-red-500" : "border-gray-600/50"
                  } rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-white placeholder-gray-400`}
                  placeholder="Enter 6-digit HHID"
                  maxLength="6"
                />
                {!hhNumberError && hhNumber.length === 6 && (
                  <div className="absolute right-3 top-3 text-teal-400">✓</div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium dark:text-gray-300 text-black mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-100/50 border border-gray-600/50 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-black dark:text-white placeholder-gray-400"
                  placeholder="Enter your password"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-teal-400 transition-colors"
                  type="button"
                >
                  {showPassword ? "👁️" : "👁️🗨️"}
                </button>
              </div>
            </div>

            {hhNumberError && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 bg-red-500/20 rounded-lg flex items-center gap-2 text-red-300"
              >
                <div className="h-5 w-5 bg-red-500 rounded-full flex items-center justify-center">
                  !
                </div>
                {hhNumberError}
              </motion.div>
            )}

            <div className="flex gap-4 mt-8">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCheckRegistration}
                disabled={isLoading}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-400 to-cyan-500  rounded-lg font-medium text-white hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Authenticating...
                  </div>
                ) : (
                  "Login →"
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/")}
                className="px-6 py-3 bg-purple-600/80 hover:bg-purple-600/50 border border-purple-500 rounded-lg font-medium text-purple-200 transition-colors"
              >
                Cancel
              </motion.button>
            </div>

            <p className="text-center text-gray-400 text-sm mt-6">
              Need help? Contact support@healthchain.com
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PatientLogin;
// ``` 

// ### Key Updates:
// - **Dark Theme & Background:** The outer wrapper uses a gradient from `gray-900` to `gray-800` to ensure a consistent dark look.
// - **Login Card:** A semi-transparent dark card with backdrop blur, rounded corners, and a subtle border presents the login form.
// - **Input Styling & Validation:** Inputs are styled for dark mode, with clear error states (red borders) and placeholder text.
// - **Animated Buttons:** Buttons use gradient backgrounds, hover/tap effects via Framer Motion, and disabled states for a smooth user experience.

// This version should provide a user-friendly, visually consistent dark mode interface for your PatientLogin component.
