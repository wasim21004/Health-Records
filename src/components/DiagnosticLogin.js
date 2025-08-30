// Update the main container div className
import Web3 from "web3";
import DiagnosticRegistration from "../build/contracts/DiagnosticRegistration.json";
import { useNavigate } from "react-router-dom";
import "../CSS/DoctorLoginPage.css";
import NavBar from "./NavBar";
import { motion } from "framer-motion";
import { useState } from "react";

const DiagnosticLogin = () => {
  const navigate = useNavigate();
  const [hhNumberError, sethhNumberError] = useState("");
  const [hhNumber, sethhNumber] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [diagnosticDetails, setDiagnosticDetails] = useState(null);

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
      const deployedNetwork = DiagnosticRegistration.networks[networkId];
      const contract = new web3.eth.Contract(
        DiagnosticRegistration.abi,
        deployedNetwork?.address
      );

      const isRegisteredResult = await contract.methods
        .isRegisteredDiagnostic(hhNumber)
        .call();
      setIsRegistered(isRegisteredResult);

      if (isRegisteredResult) {
        const isValidPassword = await contract.methods
          .validatePassword(hhNumber, password)
          .call();

        if (isValidPassword) {
          const diagnostic = await contract.methods
            .getDiagnosticDetails(hhNumber)
            .call();
          setDiagnosticDetails(diagnostic);
          navigate("/diagnostic/" + hhNumber);
        } else {
          alert("Incorrect password");
        }
      } else {
        alert("Diagnostic not registered");
      }
    } catch (error) {
      console.error("Error checking registration:", error);
      alert("An error occurred while checking registration.");
    } finally {
      setIsLoading(false);
    }
  };

  const cancelOperation = () => {
    navigate("/");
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
            <h2 className="text-4xl font-bold text-center mb-8 bg-gradient-to-r from-teal-400 to-cyan-500 bg-clip-text text-transparent">
              Diagnostic Center Portal
            </h2>
            <p className="text-gray-400">Secure access for lab services</p>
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
                    hhNumberError ? "border-red-500" : "border-gray-600"
                  } rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-white placeholder-gray-400`}
                  placeholder="6-digit identification number"
                  maxLength="6"
                />
                {!hhNumberError && hhNumber.length === 6 && (
                  <div className="absolute right-3 top-3 text-teal-400">✓</div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-100/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-white placeholder-gray-400"
                  placeholder="Enter your password"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-teal-400 transition-colors"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {hhNumberError && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 bg-red-500/20 rounded-lg flex items-center gap-2 text-red-300"
              >
                <div className="h-5 w-5 bg-red-500 rounded-full flex items-center justify-center">!</div>
                {hhNumberError}
              </motion.div>
            )}

            <div className="flex gap-4 mt-8">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCheckRegistration}
                disabled={isLoading}
                className="flex-1 py-3 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-lg font-medium text-white hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
                onClick={cancelOperation}
                className="px-6 py-3 bg-purple-600/50 hover:bg-purple-600/50 border border-purple-500 rounded-lg font-medium text-purple-200 transition-colors"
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

export default DiagnosticLogin;
