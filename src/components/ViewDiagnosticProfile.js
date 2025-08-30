import React, { useState, useEffect } from "react";
import DiagnosticRegistration from "../build/contracts/DiagnosticRegistration.json";
import Web3 from "web3";
import { useNavigate, useParams } from "react-router-dom";
import NavBar_Logout from "./NavBar_Logout";
import { motion } from "framer-motion";

const ViewDiagnosticProfile = () => {
  const { hhNumber } = useParams();
  const navigate = useNavigate();
  const [diagnosticDetails, setDiagnosticDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDiagnosticDetails = async () => {
      try {
        setIsLoading(true);
        if (window.ethereum) {
          const web3Instance = new Web3(window.ethereum);
          const networkId = await web3Instance.eth.net.getId();
          const deployedNetwork = DiagnosticRegistration.networks[networkId];
          const contract = new web3Instance.eth.Contract(
            DiagnosticRegistration.abi,
            deployedNetwork?.address
          );

          const result = await contract.methods.getDiagnosticDetails(hhNumber).call();
          setDiagnosticDetails(result);
        } else {
          setError("Please install MetaMask extension");
        }
      } catch (error) {
        console.error('Error retrieving diagnostic details:', error);
        setError(error.message || 'Error retrieving diagnostic details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDiagnosticDetails();
  }, [hhNumber]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800">
      <NavBar_Logout />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-4"
      >
        <div className="w-full max-w-3xl bg-gray-800/50 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-gray-700/30">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-blue-300 bg-clip-text text-transparent text-center mb-8">
            Diagnostic Center Profile
          </h1>

          {isLoading ? (
            <div className="flex justify-center items-center h-32">
              <div className="w-12 h-12 border-4 border-teal-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 bg-red-500/20 rounded-lg flex items-center gap-3 text-red-300"
            >
              <div className="h-6 w-6 bg-red-500 rounded-full flex items-center justify-center">!</div>
              {error}
            </motion.div>
          ) : diagnosticDetails && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-300"
            >
              <DetailItem label="Diagnostic Center" value={diagnosticDetails[1]} icon="🏥" />
              <DetailItem label="Hospital Name" value={diagnosticDetails[2]} icon="🏨" />
              <DetailItem label="Location" value={diagnosticDetails[3]} icon="📍" />
              <DetailItem label="Email Address" value={diagnosticDetails[4]} icon="📧" />
              <DetailItem label="HH Number" value={hhNumber} icon="🆔" />
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(`/diagnostic/${hhNumber}`)}
            className="w-full mt-8 py-3 bg-gradient-to-r from-teal-600 to-blue-600 rounded-lg font-medium text-white hover:shadow-lg transition-all"
          >
            Back to Dashboard
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

const DetailItem = ({ label, value, icon }) => (
  <div className="flex items-start gap-4 p-4 bg-gray-700/30 rounded-xl">
    <span className="text-2xl">{icon}</span>
    <div>
      <p className="text-sm text-gray-400 mb-1">{label}</p>
      <p className="text-lg font-medium text-teal-300">{value || '-'}</p>
    </div>
  </div>
);

export default ViewDiagnosticProfile;
