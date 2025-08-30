import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Web3 from 'web3';
import NavBar_Logout from './NavBar_Logout';
import HealthcareSystem from '../build/contracts/HealthcareSystem.json';
import axios from 'axios';

const ViewPatientRecords = () => {
  const { hhNumber } = useParams();
  const [hhNumbers, sethhNumbers] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [details, setDetails] = useState([]);
  const getfile = async () => {
    try {
      const response = await axios.post(`http://localhost:4001/api/get_detail`, {
        hhNumber: hhNumbers
      });
      if (response.status === 200) {
        const file = response.data.data.files; // Get file from response
        console.log(file);
        window.open(`http://localhost:4001/uploads/${file}`);
        setDetails(response.data);
      }
    } catch (error) {
      console.error('Error loading records:', error);
    }
  };

  useEffect(() => {
    const loadRecords = async () => {
      try {
        const web3 = new Web3(window.ethereum);
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        const accounts = await web3.eth.getAccounts();
        const networkId = await web3.eth.net.getId();
        const deployedNetwork = HealthcareSystem.networks[networkId];
        if (!deployedNetwork) {
          throw new Error('Contract not deployed on current network');
        }
        const contract = new web3.eth.Contract(
          HealthcareSystem.abi,
          deployedNetwork.address
        );
        const patientRecords = await contract.methods
          .getPatientRecords(accounts[0])
          .call({ from: accounts[0] });
        // Convert BigInt timestamps to numbers
        const formattedRecords = patientRecords.map(record => ({
          ...record,
          timestamp: Number(record.timestamp)
        }));
        sethhNumbers(formattedRecords[0]?._hhNumber);
        console.log(formattedRecords);
        setRecords(formattedRecords);
        setLoading(false);
      } catch (error) {
        console.error('Error loading records:', error);
        setError('Failed to load records. Please try again later.');
        setLoading(false);
      }
    };
    loadRecords();
  }, []);

  const getStatusBadgeColor = (status) => {
    const colors = {
      0: 'bg-yellow-500', // Requested
      1: 'bg-green-500',  // Confirmed
      2: 'bg-red-500',    // Rejected
      3: 'bg-blue-500'    // Completed
    };
    return colors[Number(status)] || 'bg-gray-500';
  };

  const getStatusText = (status) => {
    const statuses = ['Requested', 'Confirmed', 'Rejected', 'Completed'];
    return statuses[Number(status)] || 'Unknown';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-300 to-bg-white dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <NavBar_Logout />
      <div className="container mx-auto px-4 py-8">
        {/* Theme Toggle */}
        <h1 className="text-4xl font-bold text-center mb-8 text-white">Medical Records</h1>
        
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-100 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-500 border-t-transparent"></div>
          </div>
        ) : (
          <div className="grid gap-6">
            {records.map((record, index) => (
              <div key={index} className="dark:bg-gray-800/50 bg-white/50 rounded-xl p-6 border border-gray-700 shadow-sm transition-all hover:shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-xl font-semibold dark:text-white text-black mb-1">
                      {record.isReport ? 'Medical Report' : 'Appointment Record'}
                    </h3>
                    <p className="text-gray-400">
                      Date: {new Date(record.timestamp * 1000).toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm ${getStatusBadgeColor(record.status)}`}>
                    {getStatusText(record.status)}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="dark:text-gray-300 text-gray-950">
                    Doctor: <span className="text-teal-400 font-mono">{record.doctor}</span>
                  </p>
                  <button 
                    onClick={getfile} 
                    className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg transition-colors duration-300"
                  >
                    View file
                  </button>
                </div>
              </div>
            ))}
            {records.length === 0 && (
              <div className="text-center text-gray-400 py-12">
                No medical records found
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewPatientRecords;
