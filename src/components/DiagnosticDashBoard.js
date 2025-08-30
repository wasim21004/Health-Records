import React, { useState, useEffect } from "react";
import Web3 from "web3";
import { useParams, useNavigate } from "react-router-dom";
import NavBar_Logout from "./NavBar_Logout";
import HealthcareSystem from "../build/contracts/HealthcareSystem.json";
import DiagnosticRegistration from "../build/contracts/DiagnosticRegistration.json";

const DiagnosticDashBoard = () => {
  const { hhNumber } = useParams();
  const navigate = useNavigate();
  const [contract, setContract] = useState(null);
  const [diagnosticDetails, setDiagnosticDetails] = useState(null);
  const [error, setError] = useState(null);
  const [reportId, setReportId] = useState(""); // Input for Report ID
  const [reportHash, setReportHash] = useState(""); // Input for Report Hash
  const [uploading, setUploading] = useState(false);
  const [account, setAccount] = useState("");

  // Navigation functions
  const diagnosticUpload = () => {
    navigate(`/diagnostic/${hhNumber}/diagnosticform`);
  };

  const viewDiagnosticProfile = () => {
    navigate(`/diagnostic/${hhNumber}/viewdiagnosticprofile`);
  };

  useEffect(() => {
    const loadDiagnosticDetails = async () => {
      try {
        // Initialize Web3 from MetaMask
        const web3 = new Web3(window.ethereum);
        await window.ethereum.request({ method: "eth_requestAccounts" });
        const accounts = await web3.eth.getAccounts();
        const networkId = await web3.eth.net.getId();

        // Use the DiagnosticRegistration contract artifact to fetch details
        const deployedNetwork = DiagnosticRegistration.networks[networkId];
        if (!deployedNetwork) {
          throw new Error("DiagnosticRegistration contract not deployed on current network");
        }

        const contractInstance = new web3.eth.Contract(
          DiagnosticRegistration.abi,
          deployedNetwork.address
        );
        setContract(contractInstance);
        setAccount(accounts[0]);

        // Instead of passing accounts[0], pass hhNumber if that’s what your contract expects.
        const diagnosticDetails = await contractInstance.methods
          .getDiagnosticDetails(hhNumber)
          .call({ from: accounts[0] });
        setDiagnosticDetails(diagnosticDetails);
      } catch (err) {
        console.error("Error loading diagnostic details:", err);
        setError("Failed to load diagnostic details. Please try again later.");
      }
    };

    loadDiagnosticDetails();
  }, [hhNumber]);

  // Handler for uploading report via the HealthcareSystem contract
  const handleUploadReport = async () => {
    if (!contract || !account || !reportId || !reportHash) {
      setError("Please fill in all fields for report upload.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      // Call the contract's uploadReport function
      const tx = await contract.methods
        .uploadReport(reportId, reportHash)
        .send({ from: account });
      console.log("Report uploaded:", tx);
      // Clear input fields on success
      setReportId("");
      setReportHash("");
    } catch (err) {
      console.error("Error uploading report:", err);
      setError("Failed to upload report. Please try again later.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <NavBar_Logout />
      <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-10 flex flex-col justify-center items-center">
        <h2 className="text-3xl sm:text-4xl font-bold mb-6">Diagnostic Dashboard</h2>
        {diagnosticDetails ? (
          <p className="text-xl sm:text-2xl mb-12">
            Welcome{" "}
            <span className="font-bold text-yellow-500">
              {diagnosticDetails[1]}!
            </span>
          </p>
        ) : error ? (
          <p className="text-red-500 mb-12">{error}</p>
        ) : (
          <p className="text-gray-400 mb-12">Loading diagnostic details...</p>
        )}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <button
            onClick={viewDiagnosticProfile}
            className="px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-lg focus:outline-none focus:ring focus:ring-teal-400 transition duration-300"
          >
            View Profile
          </button>
          <button
            onClick={diagnosticUpload}
            className="px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-lg focus:outline-none focus:ring focus:ring-teal-400 transition duration-300"
          >
            Create Report
          </button>
        </div>
        {/* Upload Report Section */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-md w-full max-w-md">
          <h3 className="text-2xl font-semibold mb-4 text-center">Upload Report</h3>
          <div className="mb-4">
            <label className="block text-gray-300 mb-2" htmlFor="reportId">
              Report ID (bytes32)
            </label>
            <input
              id="reportId"
              type="text"
              value={reportId}
              onChange={(e) => setReportId(e.target.value)}
              placeholder="Enter Report ID"
              className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:ring focus:ring-gray-500"
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-300 mb-2" htmlFor="reportHash">
              Report Hash (IPFS)
            </label>
            <input
              id="reportHash"
              type="text"
              value={reportHash}
              onChange={(e) => setReportHash(e.target.value)}
              placeholder="Enter Report Hash"
              className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:ring focus:ring-gray-500"
            />
          </div>
          <button
            onClick={handleUploadReport}
            disabled={uploading}
            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg focus:outline-none focus:ring focus:ring-blue-400 transition duration-300"
          >
            {uploading ? "Uploading Report..." : "Upload Report"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiagnosticDashBoard;
