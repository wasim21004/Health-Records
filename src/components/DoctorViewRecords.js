import React, { useState, useEffect } from "react";
import Web3 from "web3";
import { useParams, useNavigate } from "react-router-dom";
import NavBar_Logout from "./NavBar_Logout";
import PatientRegistration from "../build/contracts/PatientRegistration.json";

const DoctorViewPatient = () => {
  const { hhNumber } = useParams(); // Retrieve the hhNumber from the URL parameter
  const navigate = useNavigate();

  const doctorForm = () => {
    navigate("/doctor/" + hhNumber + "/doctorform");
  };

  const viewPatientRecords = () => {
    navigate("/patient/" + hhNumber + "/viewrecords");
  };

  const cancelOperation = () => {
    navigate(-1);
  };

  const [web3, setWeb3] = useState(null);
  const [contract, setContract] = useState(null);
  const [patientDetails, setPatientDetails] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const init = async () => {
      if (window.ethereum) {
        const web3Instance = new Web3(window.ethereum);
        setWeb3(web3Instance);

        const networkId = await web3Instance.eth.net.getId();
        const deployedNetwork = PatientRegistration.networks[networkId];
        const contractInstance = new web3Instance.eth.Contract(
          PatientRegistration.abi,
          deployedNetwork && deployedNetwork.address
        );
        setContract(contractInstance);
        try {
          const result = await contractInstance.methods.getPatientDetails(hhNumber).call();
          setPatientDetails(result);
        } catch (error) {
          console.error("Error retrieving patient details:", error);
          setError("Error retrieving patient details");
        }
      } else {
        console.log("Please install MetaMask extension");
        setError("Please install MetaMask extension");
      }
    };

    init();
  }, [hhNumber]);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-mono">
      <NavBar_Logout />
      <div className="p-6 sm:p-10 flex flex-col items-center">
        <h2 className="text-3xl sm:text-4xl font-bold mb-6">Patient's Profile</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        {patientDetails ? (
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-3xl">
            <p className="text-lg sm:text-xl mb-4">
              <span className="font-bold">Name:</span>{" "}
              <span className="font-bold text-yellow-500">{patientDetails.name}</span>
            </p>
            <p className="text-lg sm:text-xl mb-4">
              <span className="font-bold">DOB:</span>{" "}
              <span className="font-bold text-yellow-500">{patientDetails.dateOfBirth}</span>
            </p>
            <p className="text-lg sm:text-xl mb-4">
              <span className="font-bold">Gender:</span>{" "}
              <span className="font-bold text-yellow-500">{patientDetails.gender}</span>
            </p>
            <p className="text-lg sm:text-xl mb-4">
              <span className="font-bold">Blood Group:</span>{" "}
              <span className="font-bold text-yellow-500">{patientDetails.bloodGroup}</span>
            </p>
            <p className="text-lg sm:text-xl mb-4">
              <span className="font-bold">Address:</span>{" "}
              <span className="font-bold text-yellow-500">{patientDetails.homeAddress}</span>
            </p>
            <p className="text-lg sm:text-xl mb-8">
              <span className="font-bold">Email:</span>{" "}
              <span className="font-bold text-yellow-500">{patientDetails.email}</span>
            </p>
          </div>
        ) : (
          <p className="text-gray-400 text-xl mb-8">Loading patient details...</p>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-4 p-4">
        <button
          onClick={viewPatientRecords}
          className="px-4 py-3 bg-teal-500 hover:bg-teal-600 rounded-lg transition-colors duration-300 w-full sm:w-auto"
        >
          View Record
        </button>
        <button
          onClick={doctorForm}
          className="px-4 py-3 bg-teal-500 hover:bg-teal-600 rounded-lg transition-colors duration-300 w-full sm:w-auto"
        >
          Prescription Consultancy
        </button>
        <button
          onClick={cancelOperation}
          className="px-4 py-3 bg-teal-500 hover:bg-teal-600 rounded-lg transition-colors duration-300 w-full sm:w-auto"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default DoctorViewPatient;
