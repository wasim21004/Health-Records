import React, { createContext, useContext, useState, useEffect } from 'react';
import Web3 from 'web3';
import HealthcareSystem from '../build/contracts/HealthcareSystem.json';

const Web3Context = createContext(null);

export const Web3Provider = ({ children }) => {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
          setAccount(accounts[0]);
          setContract(contractInstance);
          setLoading(false);
        } else {
          throw new Error('Please install MetaMask');
        }
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    initWeb3();
  }, []);

  return (
    <Web3Context.Provider value={{ web3, account, contract, loading, error }}>
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};