import React, { useState, useEffect } from "react";
import DoctorRegistration from "../build/contracts/DoctorRegistration.json";
import Web3 from "web3";
import { useNavigate, useParams } from "react-router-dom";
import NavBar_Logout from "./NavBar_Logout";
import { motion } from "framer-motion";

const ViewDoctorProfile = () => {
  const { hhNumber } = useParams();
  const navigate = useNavigate();
  const [contract, setContract] = useState(null);
  const [doctorDetails, setDoctorDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const init = async () => {
      try {
        if (!window.ethereum)
          throw new Error("Please install MetaMask extension");
        const web3Instance = new Web3(window.ethereum);
        const networkId = await web3Instance.eth.net.getId();
        const deployedNetwork = DoctorRegistration.networks[networkId];
        const contractInstance = new web3Instance.eth.Contract(
          DoctorRegistration.abi,
          deployedNetwork?.address
        );
        setContract(contractInstance);
        const result = await contractInstance.methods
          .getDoctorDetails(hhNumber)
          .call();
        setDoctorDetails(result);
      } catch (error) {
        console.error("Error:", error);
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [hhNumber]);

  return (
    <div className="min-h-screen bg-gradient-to-b dark:from-gray-900 dark:to-gray-800 from-slate-300 to-bg-white">
      <NavBar_Logout />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-4"
      >
        <div className="w-full max-w-3xl dark:bg-gray-800/50 bg-gray-200/50 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-gray-700/30">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-blue-300 bg-clip-text text-transparent text-center mb-8">
            Doctor Profile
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
              <div className="h-6 w-6 bg-red-500 rounded-full flex items-center justify-center">
                !
              </div>
              {error}
            </motion.div>
          ) : doctorDetails && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 dark:text-gray-300 text-gray-900"
            >
              <DetailItem label="Full Name" value={doctorDetails[1]} icon="👨⚕️" />
              <DetailItem label="Hospital Name" value={doctorDetails[2]} icon="🏥" />
              <DetailItem label="Date of Birth" value={doctorDetails[3]} icon="📅" />
              <DetailItem label="Gender" value={doctorDetails[4]} icon="⚥" />
              <DetailItem label="Email Address" value={doctorDetails[5]} icon="📧" />
              <DetailItem label="Specialization" value={doctorDetails[6]} icon="🎓" />
              <DetailItem label="Department" value={doctorDetails[7]} icon="📚" />
              <DetailItem label="Designation" value={doctorDetails[8]} icon="💼" />
              <DetailItem label="Work Experience" value={doctorDetails[9]} icon="⏳" />
              <DetailItem label="HH Number" value={hhNumber} icon="🆔" />
            </motion.div>
          )}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(`/doctor/${hhNumber}`)}
            className="w-full mt-8 py-3 bg-gradient-to-r from-emerald-400 to-cyan-500 rounded-lg font-medium text-white hover:shadow-lg transition-all"
          >
            Back to Dashboard
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

const DetailItem = ({ label, value, icon }) => (
  <div className="flex items-start gap-4 p-4 dark:bg-gray-700/30 bg-gray-300/30 rounded-xl">
    <span className="text-2xl">{icon}</span>
    <div>
      <p className="text-sm dark:text-gray-400 text-gray-900 mb-1">{label}</p>
      <p className="text-lg font-medium dark:text-teal-300 text-teal-800">{value || "-"}</p>
    </div>
  </div>
);

export default ViewDoctorProfile;
