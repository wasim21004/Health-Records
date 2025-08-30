import NavBar_Logout from "./NavBar_Logout";
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Document, Page, pdfjs } from 'react-pdf';
import { motion } from 'framer-motion';
import HealthcareSystem from '../build/contracts/HealthcareSystem.json';
import Web3 from 'web3';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

function ViewPatientList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [diagnosticAddress, setDiagnosticAddress] = useState('');
  const [showDiagnosticModal, setShowDiagnosticModal] = useState(false);
  const [web3, setWeb3] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:4001/api/users');
      setUsers(response.data.data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    const initWeb3 = async () => {
      try {
        if (window.ethereum) {
          const web3Instance = new Web3(window.ethereum);
          await window.ethereum.request({ method: 'eth_requestAccounts' });
          const accounts = await web3Instance.eth.getAccounts();
          const networkId = await web3Instance.eth.net.getId();
          
          const deployedNetwork = HealthcareSystem.networks[networkId];
          if (!deployedNetwork) {
            throw new Error('Contract not deployed on current network');
          }

          const contractInstance = new web3Instance.eth.Contract(
            HealthcareSystem.abi,
            deployedNetwork.address
          );

          setWeb3(web3Instance);
          setContract(contractInstance);
          setAccount(accounts[0]);

          // Load doctor's appointments
          const doctorAppointments = await loadDoctorAppointments(accounts[0]);
          setAppointments(doctorAppointments);
        } else {
          throw new Error('Please install MetaMask to use this application');
        }
      } catch (error) {
        console.error('Initialization error:', error);
        setError(error.message);
      }
    };

    initWeb3();
  }, []);

  const loadDoctorAppointments = async (doctorAddress) => {
    if (!contract) return [];

    try {
      const appointmentIDs = await contract.methods
        .getDoctorAppointments(doctorAddress)
        .call();
      
      return Promise.all(appointmentIDs.map(async id => {
        return await contract.methods.appointments(id).call();
      }));
    } catch (err) {
      console.error('Error loading doctor appointments:', err);
      return [];
    }
  };

  const acceptAppointment = async (appointmentId) => {
    try {
      await contract.methods
        .confirmAppointment(appointmentId)
        .send({ from: account });
      
      // Refresh appointments after confirmation
      const updatedAppointments = await loadDoctorAppointments(account);
      setAppointments(updatedAppointments);
    } catch (error) {
      console.error('Error accepting appointment:', error);
      setError('Failed to accept appointment. Please try again.');
    }
  };

  const sendToDiagnostic = async (appointmentId, diagnosticAddress) => {
    try {
      if (!Web3.utils.isAddress(diagnosticAddress)) {
        throw new Error('Invalid diagnostic center address');
      }

      await contract.methods
        .requestTest(appointmentId, diagnosticAddress)
        .send({ from: account });

      setShowDiagnosticModal(false);
      // Refresh appointments after sending to diagnostic
      const updatedAppointments = await loadDoctorAppointments(account);
      setAppointments(updatedAppointments);
    } catch (error) {
      console.error('Error sending to diagnostic:', error);
      setError('Failed to send to diagnostic center. Please check the address and try again.');
    }
  };

  if (loading) return (
    <div className="min-h-screen bark:bg-gray-900 bg-slate-300 flex flex-col items-center justify-center gap-4">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      <p className="text-purple-200 font-medium">Loading patient records...</p>
    </div>
  );
  
  if (error) return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center gap-4 p-4">
      <div className="bg-red-500/20 p-4 rounded-xl flex items-center gap-3">
        <div className="h-6 w-6 bg-red-500 rounded-full flex items-center justify-center">!</div>
        <p className="text-red-300">Error loading data: {error}</p>
      </div>
      <button 
        onClick={fetchUsers}
        className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-white font-medium transition-colors"
      >
        Try Again
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black">
      <NavBar_Logout />
      <div className="container mx-auto px-4 py-8">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold mb-8 text-center bg-gradient-to-r from-purple-400 to-pink-300 bg-clip-text text-transparent"
        >
          Patient Directory
        </motion.h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-400 text-xl">No patients found in the system</p>
            </div>
          ) : users.map((user, index) => (
            <motion.div
              key={user._id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-xl p-6 hover:shadow-purple-500/10 transition-all duration-300 border border-gray-700/30"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-gray-700/50">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-white">{user.name || "Unnamed Patient"}</h2>
                    <p className="text-sm text-purple-300">Patient ID: {user._id.slice(-6)}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <p className="text-gray-300 truncate">{user.email || "No email provided"}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p className="text-gray-300">
                      {user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : "Date of birth not available"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p className="text-gray-300">{user.gender || "Gender not specified"}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p className="text-gray-300">{user.bg || "Blood group not recorded"}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p className="text-gray-300">{user.homeAddress || "Address not available"}</p>
                  </div>
                </div>

                {user.documents && user.documents.map((doc, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="mt-4 pt-4 border-t border-gray-700/30"
                  >
                    <h3 className="font-medium text-purple-400 mb-2 flex items-center gap-2">
                      <span className="bg-purple-500/10 px-2 py-1 rounded-md">Document {index + 1}</span>
                    </h3>
                    <div className="relative group">
                      <Document
                        file={doc.url}
                        className="border border-gray-700 rounded-lg overflow-hidden transition-transform group-hover:scale-[1.02]"
                      >
                        <Page 
                          pageNumber={1} 
                          width={200}
                          className="bg-gray-900"
                          renderAnnotationLayer={false}
                          renderTextLayer={false}
                        />
                      </Document>
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent pointer-events-none" />
                    </div>
                    <a 
                      href={doc.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-purple-400 hover:text-purple-300 transition-colors text-sm"
                    >
                      <span>View Full Document</span>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                      </svg>
                    </a>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ViewPatientList;
// Compare this snippet from Secure-Electronic-Health-Records-SAP/src/components/ViewProfile.js: