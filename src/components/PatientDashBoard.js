import React, { useState, useEffect } from "react";
import Web3 from "web3";
import { useParams, useNavigate } from "react-router-dom";
import "../CSS/PatientDashBoard.css";
import NavBar_Logout from "./NavBar_Logout";
import HealthcareSystem from "../build/contracts/HealthcareSystem.json";
import PatientRegistration from "../build/contracts/PatientRegistration.json";
import { Document, Page } from "react-pdf";
import axios from "axios";

// Helper: Upload file and compute SHA-256 hash
const uploadFileToBlockchain = async (file, contract, account) => {
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const fileHash = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  return { transactionHash: "0xDummyTx", fileHash };
};

const isValidEthereumAddress = (address) => Web3.utils.isAddress(address);
const shortenAddress = (address) =>
  `${address.slice(0, 6)}...${address.slice(-4)}`;

const PatientDashBoard = () => {
  const { hhNumber } = useParams();
  const navigate = useNavigate();

  // Navigation functions
  const viewRecord = () => navigate(`/patient/${hhNumber}/viewrecords`);
  const viewprofile = () => navigate(`/patient/${hhNumber}/viewprofile`);
  const openChat = () =>
    (window.location.href = "http://localhost:5173/chat");

  // State declarations
  const [web3, setWeb3] = useState(null);
  const [contract, setContract] = useState(null);
  const [patientDetails, setPatientDetails] = useState(null);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [fileUpload, setFileUpload] = useState([]);
  const [diagnosis, setDiagnosis] = useState("");
  const [treatment, setTreatment] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [file, setFile] = useState();
  const [records, setRecords] = useState([]);
  const [account, setAccount] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [drhhnumber, setdrhhnumber] = useState(""); // Additional HH number if needed
  const [cid, setCid] = useState(null);
  const [selectedFileUrl, setSelectedFileUrl] = useState(null);

  // File upload function using axios
  const uploadFile = async () => {
    try {
      const response = await axios.post(
        "http://localhost:4001/api/upload-file",
        {
          file: file,
          treatment: treatment,
          diagnosis: diagnosis,
          hhnumber: drhhnumber,
          doctorId: doctorId,
        },
        {
          headers: {
            "Content-Type": "application/json, multipart/form-data",
          },
        }
      );
      if (response.status === 200) {
        console.log("File uploaded successfully");
      }
    } catch (error) {
      console.log(error);
    }
  };

  // Initialize Web3 and contract instance
  useEffect(() => {
    const init = async () => {
      if (window.ethereum) {
        const web3Instance = new Web3(window.ethereum);
        try {
          await window.ethereum.request({ method: "eth_requestAccounts" });
          const accounts = await web3Instance.eth.getAccounts();
          const networkId = await web3Instance.eth.net.getId();
          const deployedNetwork = HealthcareSystem.networks[networkId];
          if (!deployedNetwork) {
            throw new Error(
              `Contract not deployed on network ${networkId}. Please check your deployment.`
            );
          }
          const instance = new web3Instance.eth.Contract(
            HealthcareSystem.abi,
            deployedNetwork.address
          );
          setWeb3(web3Instance);
          setAccount(accounts[0]);
          setContract(instance);
        } catch (error) {
          console.error("Initialization error:", error);
          setError(
            "Failed to initialize web3 or contract. Please make sure the contract is deployed."
          );
        }
      } else {
        alert("Please install MetaMask to use this application");
      }
    };

    init();
  }, []);

  // Load patient details from PatientRegistration contract
  useEffect(() => {
    const loadPatientDetails = async () => {
      try {
        const web3Instance = new Web3(window.ethereum);
        const networkId = await web3Instance.eth.net.getId();
        const deployedNetwork = PatientRegistration.networks[networkId];
        const contractInstance = new web3Instance.eth.Contract(
          PatientRegistration.abi,
          deployedNetwork?.address
        );
        if (contractInstance && hhNumber) {
          const details = await contractInstance.methods
            .getPatientDetails(hhNumber)
            .call({ from: account });
          setPatientDetails(details);
        }
      } catch (err) {
        console.error("Error fetching patient details:", err);
        setError("Unable to fetch your details. Please try again later.");
      }
    };

    loadPatientDetails();
  }, [contract, hhNumber, account]);

  // Load patient appointments from the contract
  const loadPatientAppointments = async () => {
    if (contract && account && hhNumber) {
      try {
        const rawAppointments = await contract.methods
          .getPatientAppointments(hhNumber)
          .call({ from: account });
        const formattedAppointments = rawAppointments.map((appointment) => ({
          id: appointment.id,
          doctor: appointment.doctor,
          date: appointment.date,
          status: appointment.status,
          initialDocumentHash: appointment.initialDocumentHash,
        }));
        setAppointments(formattedAppointments);
      } catch (err) {
        console.error("Error loading appointments:", err);
        setError("Failed to load appointments. Please try again later.");
      }
    }
  };

  // Handle file selection
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // Delete file from upload list
  const handleDeleteFile = (index) => {
    const newFiles = fileUpload.filter((_, i) => i !== index);
    setFileUpload(newFiles);
  };

  // Handle file upload: upload file to IPFS and compute file hash
  const handleFileUpload = async () => {
    if (!file || !contract) return;
    setUploading(true);
    try {
      const receipt = await uploadFileToBlockchain(file, contract, account);
      console.log("Transaction receipt:", receipt);
      const fileHash = receipt.fileHash || "";
      await submitAppointmentWithFile(fileHash);
    } catch (error) {
      console.error("Upload failed:", error);
      setError("File upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Submit appointment with file data (including fileHash)
  const submitAppointmentWithFile = async (fileHash) => {
    try {
      if (!contract || !account) {
        throw new Error("Contract or account not initialized");
      }
      if (!isValidEthereumAddress(doctorId)) {
        throw new Error("Invalid doctor address format");
      }
      const appointmentDate = Math.floor(Date.now() / 1000);
      console.log("Submitting appointment with:", {
        doctorId,
        appointmentDate,
        account,
        fileHash,
      });
      const result = await contract.methods
        .requestAppointment(doctorId, drhhnumber, hhNumber, appointmentDate, fileHash)
        .send({ from: account, gas: 3000000 });
      console.log("Appointment submitted:", result);
    } catch (error) {
      console.error("Appointment submission failed:", error);
      setError(
        error.message.includes("address")
          ? "Please enter a valid doctor Ethereum address (0x...)"
          : "Failed to submit appointment. Please check your network connection."
      );
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gradient-to-b dark:from-black dark:to-gray-800 text-gray-900 dark:text-white">
      <NavBar_Logout />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Patient Dashboard</h1>
            {patientDetails && (
              <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
                <p className="text-xl text-gray-700 dark:text-gray-300 mb-2">
                  Welcome back,{" "}
                  <span className="text-blue-600 dark:text-teal-400 font-semibold">
                    {patientDetails.fullName}
                  </span>
                </p>
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-gray-600 dark:text-gray-400">HH Number:</span>
                  <span className="font-mono text-blue-600 dark:text-teal-300">{hhNumber}</span>
                </div>
              </div>
            )}
            {error && (
              <div className="bg-red-800/50 border border-red-700 text-red-100 px-6 py-4 rounded-xl mb-8 flex items-center space-x-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <button
              onClick={viewprofile}
              className="group relative p-8 bg-emerald-300 rounded-2xl dark:bg-gray-700 hover:bg-emerald-200/80 dark:hover:bg-gray-600 transition duration-300 shadow-xl hover:shadow-2xl flex flex-col items-center justify-center overflow-hidden"
            >
              <div className="text-center relative z-10">
                <div className="text-4xl mb-3 text-teal-400 group-hover:text-teal-300 transition-colors">👤</div>
                <span className="text-xl font-semibold dark:text-gray-100 text-gray-900">View Profile</span>
                <p className="text-sm dark:text-gray-200 text-gray-700 mt-2">Manage personal information</p>
              </div>
            </button>
            <button
              onClick={viewRecord}
              className="group relative p-8 dark:bg-gray-800 bg-sky-300 rounded-2xl dark:hover:bg-gray-700/80 hover:bg-sky-200/80 transition duration-300 shadow-xl hover:shadow-2xl flex flex-col items-center justify-center overflow-hidden"
            >
              <div className="absolute inset-0 bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors"></div>
              <div className="text-center relative z-10">
                <div className="text-4xl mb-3 text-blue-400 group-hover:text-blue-300 transition-colors">📁</div>
                <span className="text-xl font-semibold dark:text-gray-100 text-gray-900">View Records</span>
                <p className="text-sm dark:text-gray-200 text-gray-700 mt-2">Access medical history</p>
              </div>
            </button>
            <button
              onClick={openChat}
              className="group relative p-8 dark:bg-gray-800 bg-violet-300 rounded-2xl dark:hover:bg-gray-700/80 bg-violet-300/80 transition duration-300 shadow-xl hover:shadow-2xl flex flex-col items-center justify-center overflow-hidden"
            >
              <div className="absolute inset-0 bg-purple-500/10 group-hover:bg-purple-500/20 transition-colors"></div>
              <div className="text-center relative z-10">
                <div className="text-4xl mb-3 text-purple-400 group-hover:text-purple-300 transition-colors">💬</div>
                <span className="text-xl font-semibold dark:text-gray-100 text-gray-900">Chat Support</span>
                <p className="text-sm text-gray-700 dark:text-gray-200 mt-2">Get immediate assistance</p>
              </div>
            </button>
          </div>

          <div className="dark:bg-gray-800/50 bg-gray-100 rounded-2xl p-6 border dark:border-gray-700 ">
            <div className="max-w-2xl mx-auto">
              <div className="grid grid-cols-1 gap-4 mb-6">
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="Diagnosis"
                  className="w-full px-4 py-3 dark:bg-gray-700/50 border border-gray-600/50 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent dark:text-white text-black placeholder-gray-400"
                  required
                />
                <input
                  type="text"
                  value={treatment}
                  onChange={(e) => setTreatment(e.target.value)}
                  placeholder="Treatment"
                  className="w-full px-4 py-3 dark:bg-gray-700/50 border border-gray-600/50 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent dark:text-white text-black placeholder-gray-400"
                  required
                />
                <input
                  type="text"
                  onChange={(e) => setdrhhnumber(e.target.value)}
                  placeholder="HHNumber"
                  className="w-full px-4 py-3 dark:bg-gray-700/50 border border-gray-600/50 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent dark:text-white text-black placeholder-gray-400"
                  required
                />
                <input
                  type="text"
                  value={doctorId}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "" || isValidEthereumAddress(value)) {
                      setDoctorId(value);
                    }
                  }}
                  placeholder="Doctor Address (0x...)"
                  className="w-full px-4 py-3 dark:bg-gray-700/50 border border-gray-600/50 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent dark:text-white text-black placeholder-gray-400"
                  pattern="^0x[a-fA-F0-9]{40}$"
                  title="Please enter a valid Ethereum address starting with 0x"
                  required
                />
              </div>

              <label 
                className={`cursor-pointer block w-full p-8 rounded-xl border-2 border-dashed border-gray-600 hover:border-teal-500 transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : ''} group relative`}
              >
                <input 
                  type="file" 
                  onChange={handleFileChange}
                  className="hidden" 
                  accept="application/pdf"
                  disabled={uploading}
                />
                <div className="flex flex-col items-center justify-center space-y-4">
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-400 border-t-transparent mb-4"></div>
                      <span className="text-gray-300 text-lg">Uploading your file...</span>
                    </>
                  ) : (
                    <>
                      <div className="text-4xl text-purple-400 group-hover:text-teal-400 transition-colors mb-4">
                        📤
                      </div>
                      <span className="text-xl font-semibold text-gray-100">
                        {file ? file.name : 'Upload Medical Record'}
                      </span>
                      <span className="text-sm text-gray-400 text-center">
                        Click to select PDF file<br/>
                        Max file size: 5MB
                      </span>
                    </>
                  )}
                </div>
              </label>

              <button
                onClick={()=>{
                  uploadFile()
                  handleFileUpload()}}
                disabled={!file || uploading}
                className="mt-4 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 w-full"
              >
                {uploading ? 'Securing Record...' : 'Upload Medical File'}
              </button>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-white text-lg font-semibold mb-4">Your Medical Records:</h3>
            {records.length === 0 ? (
              <p>No medical records found</p>
            ) : (
              <div className="record-list">
                {records.map((record, index) => (
                  <div key={index} className="record-item">
                    <div className="record-meta">
                      <span className="record-hash">{record.medicalRecordHash}</span>
                      <span className="record-date">{record.timeStamp}</span>
                    </div>
                    <div className="record-actions">
                      <button className="verify-button">
                        Verify Authenticity
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8">
            <h3 className="text-white text-lg font-semibold mb-4">Your Appointments:</h3>
            {appointments.length === 0 ? (
              <p>No appointments found</p>
            ) : (
              <div className="appointment-container">
                {appointments.map(app => (
                  <div key={app.id} className="appointment-card">
                    <h4>{new Date(app.date * 1000).toLocaleDateString()}</h4>
                    <p>Doctor: {shortenAddress(app.doctor)}</p>
                    <p>Status: {app.status}</p>
                    {app.initialDocumentHash && (
                      <a 
                        href={`https://${app.initialDocumentHash}.ipfs.dweb.link`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Initial Document
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Modal for viewing files */}
      {selectedFileUrl && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg max-w-3xl w-full relative">
            <button
              onClick={() => setSelectedFileUrl(null)}
              className="absolute top-2 right-2 text-white"
            >
              Close
            </button>
            <Document file={selectedFileUrl}>
              <Page pageNumber={1} width={600} />
            </Document>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashBoard;
