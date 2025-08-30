import React, { useState, useEffect } from "react";
import Web3 from "web3";
import PatientRegistration from "../build/contracts/PatientRegistration.json";
import { useNavigate } from "react-router-dom";
import "../CSS/PatientRegistration.css";
import NavBar from "./NavBar";
import axios from "axios";

const steps = [
  { label: "Basic Details", step: 1 },
  { label: "Location Info", step: 2 },
  { label: "Account Setup", step: 3 },
  { label: "Review & Submit", step: 4 },
];

const PatientRegistry = () => {
  const [web3, setWeb3] = useState(null);
  const [contract, setContract] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    dateOfBirth: "",
    homeAddress: "",
    hhNumber: "",
    gender: "",
    bg: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({});
  const [walletAddress, setWalletAddress] = useState("");
  const [activeStep, setActiveStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const totalSteps = steps.length;
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      if (window.ethereum) {
        const web3Instance = new Web3(window.ethereum);
        try {
          await window.ethereum.request({ method: 'eth_requestAccounts' });
          setWeb3(web3Instance);

          const networkId = await web3Instance.eth.net.getId();
          const deployedNetwork = PatientRegistration.networks[networkId];
          const contractInstance = new web3Instance.eth.Contract(
            PatientRegistration.abi,
            deployedNetwork?.address
          );

          const [account] = await web3Instance.eth.getAccounts();
          setWalletAddress(account);
          setContract(contractInstance);
        } catch (error) {
          alert("Please connect your wallet to continue");
          console.error("Wallet connection failed:", error);
        }
      } else {
        alert("Please install MetaMask to use this application");
      }
    };
    init();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validateStep = () => {
    let isValid = true;
    const newErrors = {};

    switch(activeStep) {
      case 1:
        if (!formData.name.trim()) newErrors.name = "Please enter your full name";
        if (!formData.dateOfBirth || isNaN(new Date(formData.dateOfBirth).getTime())) 
          newErrors.dateOfBirth = "Please select a valid date of birth";
        if (!formData.gender) newErrors.gender = "Please select your gender";
        if (!formData.bg) newErrors.bg = "Please select your blood group";
        break;
      case 2:
        if (!formData.homeAddress.trim()) newErrors.homeAddress = "Please enter your complete address";
        if (!/^\d{6}$/.test(formData.hhNumber)) newErrors.hhNumber = "Please enter a valid 6-digit health ID";
        break;
      case 3:
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Please enter a valid email address";
        if (formData.password.length < 8) newErrors.password = "Password must be at least 8 characters";
        if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStepNavigation = (direction) => {
    if (direction === 'next' && !validateStep()) return;
    setActiveStep(prev => direction === 'next' ? Math.min(prev + 1, totalSteps) : Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;

    setIsLoading(true);
    try {
      const networkId = await web3.eth.net.getId();
      const contractInstance = new web3.eth.Contract(
        PatientRegistration.abi,
        PatientRegistration.networks[networkId]?.address
      );

      await contractInstance.methods
        .registerPatient(
          walletAddress,
          formData.name,
          formData.dateOfBirth,
          formData.gender,
          formData.bg,
          formData.homeAddress,
          formData.email,
          formData.hhNumber,
          formData.password
        )
        .send({ from: walletAddress, gas: 1000000 });

      // await savePatientDetails();
      navigate("/patient_login");
    } catch (error) {
      console.error("Registration failed:", error);
      alert(`Registration failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // const savePatientDetails = async () => {
  //   try {
  //     const formPayload = new FormData();
  //     Object.entries(formData).forEach(([key, value]) => {
  //       // Convert date to ISO string for backend
  //       if (key === "dateOfBirth" && value) {
  //         formPayload.append(key, new Date(value).toISOString());
  //       } else {
  //         formPayload.append(key, value);
  //       }
  //       console.log(value);
  //     });
  //     formPayload.append('walletAddress', walletAddress);
  //     await axios.post('http://localhost:4001/api/detail', {
  //       name: formData.name,
  //       dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString() : '',
  //       gender: formData.gender,
  //       bg: formData.bg,
  //       homeAddress: formData.homeAddress,
  //       email: formData.email,
  //       hhNumber: formData.hhNumber,
  //       password: formData.password,
  //       walletAddress: walletAddress
  //     }, {
  //       headers: {
  //         'Content-Type': 'application/json'
  //       }
  //     });
  //   } catch (error) {
  //     console.error("Failed to save details:", error);
  //   }
  // };
  const renderStepContent = () => {
    switch(activeStep) {
      case 1: return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputField label="Full Name" name="name" value={formData.name} 
            onChange={handleChange} error={errors.name} placeholder="John Doe" />
          
          <InputField label="Date of Birth" name="dateOfBirth" type="date" 
            value={formData.dateOfBirth} onChange={handleChange} error={errors.dateOfBirth}
            max={new Date().toISOString().split('T')[0]} />
          
          <SelectField label="Gender" name="gender" value={formData.gender} 
            options={["", "Male", "Female", "Non-binary", "Prefer not to say"]} 
            onChange={handleChange} error={errors.gender} />
          
          <SelectField label="Blood Group" name="bg" value={formData.bg}
            options={["", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]} 
            onChange={handleChange} error={errors.bg} />
        </div>
      );

      case 2: return (
        <div className="space-y-6">
          <InputField label="Full Address" name="homeAddress" value={formData.homeAddress} 
            onChange={handleChange} error={errors.homeAddress} 
            placeholder="Street, City, State, ZIP Code" />
          
          <InputField label="Government Health ID" name="hhNumber" value={formData.hhNumber} 
            onChange={handleChange} error={errors.hhNumber} pattern="\d{6}"
            placeholder="6-digit health identification number" />
        </div>
      );

      case 3: return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputField label="Email Address" name="email" type="email" value={formData.email} 
            onChange={handleChange} error={errors.email} placeholder="john.doe@example.com" />
          
          <InputField label="Create Password" name="password" type="password" 
            value={formData.password} onChange={handleChange} error={errors.password}
            placeholder="At least 8 characters" />
          
          <InputField label="Confirm Password" name="confirmPassword" type="password" 
            value={formData.confirmPassword} onChange={handleChange} error={errors.confirmPassword}
            placeholder="Re-enter your password" />
        </div>
      );

      case 4: return (
        <div className="space-y-4 text-gray-300">
          <div className="bg-gray-800 p-6 rounded-xl">
            <h3 className="text-2xl font-bold text-teal-400 mb-6">Review Your Information</h3>
            <div className="space-y-4">
              {Object.entries(formData).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center py-3 px-4 bg-gray-700/50 rounded-lg">
                  <span className="capitalize font-medium text-gray-400">
                    {key.replace(/([A-Z])/g, ' $1').trim()}:
                  </span>
                  <span className="font-medium text-gray-100 max-w-[50%] truncate">
                    {value || <span className="text-gray-500">Not provided</span>}
                  </span>
                </div>
              ))}
              <div className="flex justify-between items-center py-3 px-4 bg-gray-700/50 rounded-lg">
                <span className="font-medium text-gray-400">Wallet Address:</span>
                <span className="font-mono text-teal-300 text-sm truncate max-w-[200px]">
                  {walletAddress}
                </span>
              </div>
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br  from-bg-white to-slate-300">
      <NavBar />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-slate-50/80 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-slate-300">
          <h1 className="text-4xl font-bold text-center mb-12 bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
            Patient Registration Portal
          </h1>

          <div className="mb-12">
            <div className="flex justify-between relative">
              <div className="absolute top-1/3 left-0 right-0 h-1 bg-slate-300  transform -translate-y-1/2"></div>
              {steps.map((step) => (
                <div key={step.step} className="flex flex-col items-center z-10">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all
                    ${activeStep >= step.step 
                      ? "bg-gradient-to-r from-emerald-400 to-cyan-500 text-white scale-110 shadow-lg shadow-teal-500/30"
                      : "bg-slate-300 text-gray-400"}`}>
                    {step.step}
                  </div>
                  <span className={`mt-3 text-sm font-medium transition-colors
                    ${activeStep >= step.step ? "text-teal-400" : "text-gray-500"}`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {renderStepContent()}
            
            <div className="bg-slate-200 p-4 rounded-lg">
              <InputField 
                label="Connected Wallet" 
                name="wallet" 
                value={walletAddress || "Not connected"} 
                disabled 
                className="bg-slate-300 border-gray-600 text-gray-300"
              />
              <p className="text-sm text-gray-400 mt-2">
                This is your secure digital identity for accessing health records
              </p>
            </div>

            <div className="flex justify-between mt-12">
              <div>
                {activeStep > 1 && (
                  <button
                    type="button"
                    onClick={() => handleStepNavigation('previous')}
                    className="px-8 py-3 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-all font-semibold hover:scale-105"
                  >
                    ← Back
                  </button>
                )}
              </div>
              
              <div className="flex gap-4">
                {activeStep < totalSteps ? (
                  <button
                    type="button"
                    onClick={() => handleStepNavigation('next')}
                    className="px-8 py-3 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold transition-all hover:scale-105 flex items-center gap-2"
                  >
                    Continue →
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!contract || isLoading}
                    className="px-8 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold disabled:opacity-50 transition-all hover:scale-105"
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Securing Your Records...
                      </span>
                    ) : "Complete Registration"}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const InputField = ({ label, name, value, onChange, error, type = "text", className = "", ...props }) => (
  <div className={`relative ${className}`}>
    <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      className={`w-full px-4 py-3 rounded-lg bg-slate-100 border ${
        error ? "border-red-500" : "border-slate-200 focus:border-teal-500"
      } text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition-all`}
      aria-invalid={!!error}
      aria-describedby={`${name}-error`}
      {...props}
    />
    {error && (
      <p id={`${name}-error`} className="text-red-400 text-sm mt-2 animate-pulse">
        ⚠️ {error}
      </p>
    )}
  </div>
);

const SelectField = ({ label, name, value, options, onChange, error }) => (
  <div className="relative">
    <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className={`w-full px-4 py-3 rounded-lg bg-slate-100 border ${
        error ? "border-red-500" : "border-slate-200 focus:border-teal-500"
      } text-gray-400  focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition-all appearance-none`}
      aria-invalid={!!error}
      aria-describedby={`${name}-error`}
    >
      {options.map(option => (
        <option 
          key={option} 
          value={option} 
          className="bg-gray-800 text-gray-200"
          disabled={option === ""}
        >
          {option || `Choose ${label}`}
        </option>
      ))}
    </select>
    {error && (
      <p id={`${name}-error`} className="text-red-400 text-sm mt-2 animate-pulse">
        ⚠️ {error}
      </p>
    )}
  </div>
);

export default PatientRegistry;
