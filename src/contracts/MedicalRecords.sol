// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MedicalRecords {
    struct Record {
        string diagnosis;
        string treatment;
        uint256 timestamp;
        string doctorId;
        string doctorName;
    }

    mapping(string => Record[]) private patientRecords;
    address public owner;
    
    event RecordAdded(
        string indexed hhNumber,
        uint256 index,
        string doctorId
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Unauthorized access");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function addRecord(
        string memory _hhNumber,
        string memory _diagnosis,
        string memory _treatment,
        string memory _doctorId,
        string memory _doctorName
    ) external onlyOwner {
        patientRecords[_hhNumber].push(Record({
            diagnosis: _diagnosis,
            treatment: _treatment,
            timestamp: block.timestamp,
            doctorId: _doctorId,
            doctorName: _doctorName
        }));
        
        emit RecordAdded(
            _hhNumber,
            patientRecords[_hhNumber].length - 1,
            _doctorId
        );
    }

    function getMedicalRecords(string memory _hhNumber) external view returns (
        string[] memory,
        string[] memory,
        uint256[] memory,
        string[] memory
    ) {
        Record[] memory records = patientRecords[_hhNumber];
        
        string[] memory diagnoses = new string[](records.length);
        string[] memory treatments = new string[](records.length);
        uint256[] memory timestamps = new uint256[](records.length);
        string[] memory doctorNames = new string[](records.length);

        for(uint256 i = 0; i < records.length; i++) {
            diagnoses[i] = records[i].diagnosis;
            treatments[i] = records[i].treatment;
            timestamps[i] = records[i].timestamp;
            doctorNames[i] = records[i].doctorName;
        }

        return (diagnoses, treatments, timestamps, doctorNames);
    }

    function getRecordCount(string memory _hhNumber) external view returns (uint256) {
        return patientRecords[_hhNumber].length;
    }
}