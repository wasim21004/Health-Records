import React from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "./NavBar";

const RegisterPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white dark:from-gray-900 to-slate-300 dark:to-gray-800 transition-colors duration-300">
      <NavBar />
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] bg-slate-200 dark:bg-gray-700 p-4 transition-colors">
        <div className="bg-white dark:bg-gray-700 backdrop-blur-lg rounded-2xl p-8 shadow-xl w-full max-w-md space-y-6 transition-all duration-300 hover:shadow-2xl">
          <h1 className="text-3xl text-center text-teal-400 font-bold mb-8 animate-pulse">
            Choose Registration Type
          </h1>
          
          <div className="space-y-4">
            <button
              className="w-full flex items-center justify-between p-6 dark:bg-gray-800/10 bg-slate-300 border border-gray-600 hover:border-teal-400 rounded-xl transform transition-all duration-300 hover:scale-105 dark:hover:bg-gray-700 hover:bg-gray-100 group"
              onClick={() => navigate("/doctor_registration")}
            >
              <div className="text-left">
                <h2 className="text-xl text-slate-900 dark:text-gray-100 font-semibold">Doctor</h2>
                <p className="text-gray-400 text-sm">Medical professionals</p>
              </div>
              <span className="text-gray-400 group-hover:text-teal-300">→</span>
            </button>

            <button
              className="w-full flex items-center justify-between p-6 dark:bg-gray-800/10 bg-slate-300 border border-gray-600 hover:border-teal-400 rounded-xl transform transition-all duration-300 hover:scale-105 dark:hover:bg-gray-700 hover:bg-gray-100 group"
              onClick={() => navigate("/patient_registration")}
            >
              <div className="text-left">
                <h2 className="text-xl text-slate-900 dark:text-gray-100 font-semibold">Patient</h2>
                <p className="text-gray-400 text-sm">Healthcare recipients</p>
              </div>
              <span className="text-gray-400 group-hover:text-teal-300">→</span>
            </button>

            <button
              className="w-full flex items-center justify-between p-6 dark:bg-gray-800/10 bg-slate-300 border border-gray-600 hover:border-teal-400 rounded-xl transform transition-all duration-300 hover:scale-105 dark:hover:bg-gray-700 hover:bg-gray-100 group"
              onClick={() => navigate("/diagnostic_registration")}
            >
              <div className="text-left">
                <h2 className="text-xl text-slate-900 dark:text-gray-100 font-semibold">Diagnostics</h2>
                <p className="text-gray-400 text-sm">Lab & testing services</p>
              </div>
              <span className="text-gray-400 group-hover:text-teal-300">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;