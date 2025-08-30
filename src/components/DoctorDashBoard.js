import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import NavBar_Logout from "./NavBar_Logout";
import Web3 from "web3";
import { motion } from "framer-motion";
import { Document, Page, pdfjs } from "react-pdf";
import DoctorRegistration from "../build/contracts/DoctorRegistration.json";
import HealthcareSystem from "../build/contracts/HealthcareSystem.json";
import PatientRegistration from "../build/contracts/PatientRegistration.json";
import axios from "axios";
// Set up PDF.js worker for react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

// Helper: Serialize appointment object returned by the contract
const serializeAppointment = (app) => ({
  id: app.id, // bytes32 as string
  timestamp: app.timestamp ? app.timestamp.toString() : "",
  doctor: app.doctor || "",
  _hhNumber: app._hhNumber || "",
  recordHash: app.recordHash || "",
  isReport: app.isReport,
  status: app.status ? app.status.toString() : "0",
  patient: app.patient || "N/A",
});

// Helper: Shorten Ethereum addresses for display
const shortenAddress = (address) =>
  `${address.slice(0, 6)}...${address.slice(-4)}`;

// Appointment status mapping
const AppointmentStatus = {
  0: "Requested",
  1: "Confirmed",
  2: "Rejected",
  3: "Completed",
};

const DoctorDashBoardPage = () => {
  const { hhNumber } = useParams();
  const {patienthhnumber,setpatienthhnumber} = useState();
  const navigate = useNavigate();
  const getfile = async () => {
    try {
      console.log("this number",hhNumber);
      const response = await axios.post(`http://localhost:4001/api/get_detail`,{
        hhNumber: hhNumber
     });
     
     if(response.status === 200){
      const file = response.data.data.files; // Get file from response
      console.log(file);
      window.open(`http://localhost:4001/uploads/${file}`);
      setDetails(response.data);
    }
    } catch (error) {
      console.error('Error loading records:', error);
      setError('Failed to load records. Please try again later.');
      setLoading(false);
      
    }
  }
  const [doctorDetails, setDoctorDetails] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState("");
  const [doctorRegContract, setDoctorRegContract] = useState(null);
  const [healthcareContract, setHealthcareContract] = useState(null);
  const [selectedFileUrl, setSelectedFileUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState([]); 
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientRegContract, setPatientRegContract] = useState(null);
  // Navigation functions
  const viewPatientList = () => navigate(`/doctor/${hhNumber}/patientlist`);
  const viewDoctorProfile = () =>
    navigate(`/doctor/${hhNumber}/viewdoctorprofile`);

  // Initialize Web3 and contracts
  useEffect(() => {
    const initWeb3AndContracts = async () => {
      try {
        if (!window.ethereum) {
          throw new Error("MetaMask is required. Please install MetaMask.");
        }
        const web3Instance = new Web3(window.ethereum);
        await window.ethereum.request({ method: "eth_requestAccounts" });
        const accounts = await web3Instance.eth.getAccounts();
        const networkId = await web3Instance.eth.net.getId();

        // Initialize DoctorRegistration contract
        const deployedDoctorReg = DoctorRegistration.networks[networkId];
        if (!deployedDoctorReg) {
          throw new Error(`DoctorRegistration contract not deployed on network ${networkId}`);
        }
        const doctorRegInstance = new web3Instance.eth.Contract(
          DoctorRegistration.abi,
          deployedDoctorReg.address
        );
        setDoctorRegContract(doctorRegInstance);
        console.log("doctorRegInstance",doctorRegInstance);
        // Initialize HealthcareSystem contract
        const deployedHealthcare = HealthcareSystem.networks[networkId];
        if (!deployedHealthcare) {
          throw new Error(`HealthcareSystem contract not deployed on network ${networkId}`);
        }
        const healthcareInstance = new web3Instance.eth.Contract(
          HealthcareSystem.abi,
          deployedHealthcare.address
        );
        setHealthcareContract(healthcareInstance);

        // Initialize PatientRegistration contract
        const deployedPatientReg = PatientRegistration.networks[networkId];
        if (!deployedPatientReg) {
          throw new Error(`PatientRegistration contract not deployed on network ${networkId}`);
        }
        const patientRegInstance = new web3Instance.eth.Contract(
          PatientRegistration.abi,
          deployedPatientReg.address
        );
        setPatientRegContract(patientRegInstance);

        setWeb3(web3Instance);
        setAccount(accounts[0]);
      } catch (err) {
        console.error("Initialization error:", err);
        setError(err.message);
      }
    };

    initWeb3AndContracts();
  }, []);

  // Load doctor details from DoctorRegistration contract
  useEffect(() => {
    const loadDoctorDetails = async () => {
      if (doctorRegContract && hhNumber) {
        try {
          const result = await doctorRegContract.methods.getDoctorDetails(hhNumber).call();
          setDoctorDetails(result);
        } catch (err) {
          console.error("Error fetching doctor details:", err);
          setError("Unable to fetch your details. Please try again later.");
        }
      }
    };

    loadDoctorDetails();
  }, [doctorRegContract, hhNumber]);

  // Load doctor's appointments from HealthcareSystem contract and serialize them
  useEffect(() => {
    const loadAppointments = async () => {
      if (healthcareContract && account && hhNumber) {
        try {
          const rawAppointments = await healthcareContract.methods
            .getDoctorAppointmentsByHH(hhNumber)
            .call({ from: account });
          const serializedApps = rawAppointments.map(serializeAppointment);
          setAppointments(serializedApps);
        } catch (err) {
          console.error("Error fetching appointments:", err);
          setError("Unable to fetch appointments. Please refresh the page.");
        }
      }
    };

    loadAppointments();
  }, [healthcareContract, account, hhNumber]);

  // Handle appointment actions (accept/reject)
  const handleAppointmentAction = async (appointmentId, isAccepted) => {
    setProcessing(true);
    try {
      if (isAccepted) {
        await healthcareContract.methods
          .confirmAppointment(appointmentId)
          .send({ from: account });
      } else {
        await healthcareContract.methods
          .rejectAppointment(appointmentId)
          .send({ from: account });
      }
      // Refresh appointments after action
      const rawAppointments = await healthcareContract.methods
        .getDoctorAppointmentsByHH(hhNumber)
        .call({ from: account });
      const serializedApps = rawAppointments.map(serializeAppointment);
      setAppointments(serializedApps);
    } catch (err) {
      console.error("Error processing appointment:", err);
      setError("Action failed. Please try again later.");
    } finally {
      setProcessing(false);
    }
  };

  // Handle requesting a test from a diagnostic center.
  const handleRequestTest = async (appointmentId) => {
    const diagnosticAddress = prompt("Enter diagnostic center Ethereum address:");
    if (!diagnosticAddress || !Web3.utils.isAddress(diagnosticAddress)) {
      alert("Invalid diagnostic address. Please try again.");
      return;
    }
    setProcessing(true);
    try {
      await healthcareContract.methods
        .requestTest(diagnosticAddress, appointmentId)
        .send({ from: account });
      alert("Test requested successfully.");
    } catch (err) {
      console.error("Error requesting test:", err);
      setError("Failed to request test. Please try again later.");
    } finally {
      setProcessing(false);
    }
  };

  // Refresh appointments handler
  const refreshAppointments = async () => {
    if (healthcareContract && account && hhNumber) {
      try {
        const rawAppointments = await healthcareContract.methods
          .getDoctorAppointmentsByHH(hhNumber)
          .call({ from: account });
        const serializedApps = rawAppointments.map(serializeAppointment);
        setAppointments(serializedApps);
      } catch (err) {
        console.error("Error refreshing appointments:", err);
        setError("Could not refresh appointments. Please try again later.");
      }
    }
  };

  // Handle viewing files from an appointment (recordHash is assumed to be an IPFS hash)
  const handleViewFiles = (recordHash) => {
    if (recordHash) {
      const url = `https://${recordHash}.ipfs.dweb.link`;
      setSelectedFileUrl(url);
    }
  };

  const handleViewPatientDetails = async (hhNumber) => {
    try {
      if (!patientRegContract) {
        throw new Error("Patient Registration contract not initialized");
      }
      
      const patientDetails = await patientRegContract.methods
        .getPatientDetails(hhNumber)
        .call();
      
      setSelectedPatient({
        name: patientDetails[1],
        age: patientDetails[2],
        gender: patientDetails[3],
        bloodGroup: patientDetails[4],
        phone: patientDetails[5],
        email: patientDetails[6],
        hhnumber: hhNumber
      });
      
      setShowPatientModal(true);
    } catch (error) {
      console.error("Error fetching patient details:", error);
      setError("Failed to load patient details");
    }
  };

  return (
    <div>
      <NavBar_Logout />
      {/* Header Section */}
      <header className="bg-gradient-to-r from-purple-600 to-blue-600 py-8 shadow-lg">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-extrabold text-white">Doctor Dashboard</h1>
          {doctorDetails && (
            <p className="mt-2 text-lg text-yellow-200">
              Welcome, {doctorDetails[1]}!
            </p>
          )}
        </div>
      </header>
      <main className="bg-gradient-to-b dark:from-black from-white dark:to-gray-800 to-slate-50 min-h-screen py-8">
        <div className="container mx-auto px-4">
          {/* Navigation Buttons */}
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
            <button
              onClick={() => navigate(`/doctor/${hhNumber}/viewdoctorprofile`)}
              className="px-6 py-3 bg-teal-500 hover:bg-teal-400 text-white rounded-lg focus:outline-none focus:ring focus:ring-teal-300 transition"
            >
              View Profile
            </button>
            <button
              onClick={refreshAppointments}
              className="px-6 py-3 bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg focus:outline-none focus:ring focus:ring-indigo-300 transition"
            >
              Refresh Appointments
            </button>
          </div>
          {/* Error Message */}
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-100 p-4 rounded-lg mb-8 text-center">
              {error}
            </div>
          )}
          {/* Appointments Section */}
          <section className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-semibold mb-6 text-center text-white">
              Your Appointments
            </h3>
            {appointments.length > 0 ? (
              <div className="grid gap-6">
                {appointments.map((app, index) => (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="dark:bg-gray-900 bg-slate-100 rounded-xl p-6 border dark:border-gray-700 border-gray-200 shadow-lg hover:shadow-2xl transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-lg text-white">
                          Patient:{" "}<span className="text-teal-400 font-mono">
                            { app.patient !== "N/A"
                              ? shortenAddress(app.patient)
                              : "N/A"}
                          </span>
                        </p>
                        <p>{app._hhNumber}</p>
                        <p className="text-gray-400">
                          Date:{" "}{new Date(Number(app.timestamp) * 1000).toLocaleString()}
                        </p>
                        <p className="mt-2">
                          <span className={`px-3 py-1 rounded-full text-sm ${
                              app.status === "0"
                                ? "bg-yellow-500/20 text-yellow-200"
                                : app.status === "1"
                                ? "bg-green-500/20 text-green-200"
                                : app.status === "2"
                                ? "bg-red-500/20 text-red-200"
                                : "bg-blue-500/20 text-blue-200"
                            }`}>
                            {AppointmentStatus[app.status]}
                          </span>
                        </p>
                      </div>
                      <div className="flex flex-col gap-2">
                        {app.status === "0" && !processing && (
                          <>
                            <button
                              onClick={() => handleAppointmentAction(app.id, true)}
                              className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-white transition-colors"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleAppointmentAction(app.id, false)}
                              className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-white transition-colors"
                            >
                              Deny
                            </button>
                          </>
                        )}
                        {app.status === "1" && !processing && (
                          <button
                            onClick={() => handleRequestTest(app.id)}
                            className="px-4 py-2 bg-orange-600 hover:bg-orange-500 rounded-lg text-white transition-colors"
                          >
                            Request Test
                          </button>
                        )}
                         <button onClick={()=>{getfile()}} className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg">
                    View file
                   
                  </button>
                  <button
                    onClick={() => handleViewPatientDetails(app._hhNumber)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-white transition-colors flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    View Patient Details
                  </button>
                      </div>
                    </div>
                    {processing && (
                      <div className="flex items-center mt-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-teal-500 border-t-transparent"></div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">
                No appointments found.
              </div>
            )}
          </section>
        </div>
      </main>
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
      {showPatientModal && selectedPatient && (
        <PatientDetailsModal
          patient={selectedPatient}
          onClose={() => {
            setShowPatientModal(false);
            setSelectedPatient(null);
          }}
        />
      )}
    </div>
  );
};

const PatientDetailsModal = ({ patient, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
    <div className="bg-gray-800 p-6 rounded-lg max-w-2xl w-full relative">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-gray-400 hover:text-white"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Patient Details</h2>
        <p className="text-gray-400 text-sm">Healthcare Number: {patient.hhnumber}</p>
      </div>
      
      <div className="grid gap-4">
        <div className="bg-gray-700/30 p-4 rounded-lg">
          <h3 className="text-gray-400 text-sm">Full Name</h3>
          <p className="text-white text-lg">{patient.name}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-700/30 p-4 rounded-lg">
            <h3 className="text-gray-400 text-sm">Age</h3>
            <p className="text-white text-lg">{patient.age}</p>
          </div>
          
          <div className="bg-gray-700/30 p-4 rounded-lg">
            <h3 className="text-gray-400 text-sm">Gender</h3>
            <p className="text-white text-lg">{patient.gender}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-700/30 p-4 rounded-lg">
            <h3 className="text-gray-400 text-sm">Blood Group</h3>
            <p className="text-white text-lg">{patient.bloodGroup}</p>
          </div>
          
          <div className="bg-gray-700/30 p-4 rounded-lg">
            <h3 className="text-gray-400 text-sm">Contact</h3>
            <p className="text-white text-lg">{patient.phone}</p>
          </div>
        </div>
        
        <div className="bg-gray-700/30 p-4 rounded-lg">
          <h3 className="text-gray-400 text-sm">Email</h3>
          <p className="text-white text-lg">{patient.email}</p>
        </div>
      </div>
    </div>
  </div>
);

export default DoctorDashBoardPage;
