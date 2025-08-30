1.Install nodeJs
2.Install Ganache

* [Ganache Truffle](https://www.trufflesuite.com/ganache)

3. Download IPFS (kubo)

* [IPFS Kubo](https://dist.ipfs.tech/#go-ipfs)

4.Add Metamask Extension in Browser

* [Metamask Chrome](https://chrome.google.com/webstore/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn?hl=en-US)

5. open cmd in project directory

npm install

5.open cmd/terminal as Administrator and type
npm install -g truffle

6.open Ganache
 *  New Workspace
 *  AddProject
 *  Select truffle-config.js in Project Directory
 *  Save Workspace

7.Compile and migrate Contracts
 truffle compile
 truffle migrate
8. Run Server
npm start
my steps
 npx update-browserslist-db@latest
   npm update web3
   npm install caniuse-lite
   npx hardhat run scripts/deploy.js --network sepolia
npm install -g truffle
powershell
   Get-ExecutionPolicy
      Set-ExecutionPolicy RemoteSigned
      Get-ExecutionPolicy
      Set-ExecutionPolicy Restricted
npm install truffle ganache-cli web3
 truffle init
 truffle compile
  npm install -g solc
  npx solcjs --abi --bin --optimize --output-dir build/contracts ./PatientRegistration.sol
  solc --version
  