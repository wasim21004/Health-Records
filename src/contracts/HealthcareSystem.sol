// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract HealthcareSystem {
    // Status enums
    enum AppointmentStatus { Requested, Confirmed, Rejected, Completed }
    enum ReportStatus { Pending, InProgress, Ready }

    // Struct for a patient appointment; we add a creationTime field
    struct Appointment {
        address patient;
        address doctor;
        string _hhNumber;         // A healthcare identifier for the appointment
        string patienthhnumber;   // Additional patient identifier
        uint256 date;             // Scheduled appointment date (provided by patient)
        string reportHash;        // e.g., an IPFS hash (could be empty initially)
        AppointmentStatus status;
        uint256 creationTime;     // When the appointment was created
    }

    // Struct for a diagnostic report/test; we add a creationTime field
    struct MedicalReport {
        address doctor;
        address diagnostic;
        string _hhNumber;           // Healthcare number from the appointment
        string diagnostichhnumber;  // Additional diagnostic identifier, if needed
        address patient;
        string reportHash;          // e.g., an IPFS hash
        ReportStatus status;
        uint256 creationTime;       // When the test was requested
    }

    // Mappings for appointments and reports
    mapping(bytes32 => Appointment) public appointments;
    mapping(bytes32 => MedicalReport) public reports;
    
    // Mapping to track all record IDs for a given patient
    mapping(address => bytes32[]) private patientRecordIds;
    // Mapping to track test requests assigned to each diagnostic center
    mapping(address => bytes32[]) private diagnosticRequests;
    
    // Structure to return a record (appointment or report)
    struct PatientRecord {
        bytes32 id;
        uint256 timestamp;       // For appointments: creationTime; for reports: creationTime
        address doctor;
        string _hhNumber;
        string patienthhnumber;  // For appointments, the patient's identifier; for reports, could be empty or set as needed.
        string recordHash;       // For appointments: could be empty; for reports: contains the IPFS file hash
        bool isReport;           // false for appointments, true for reports
        AppointmentStatus status;
    }

    // Events for each action
    event AppointmentRequested(bytes32 indexed appointmentId, address indexed patient, address indexed doctor, uint256 date);
    event AppointmentConfirmed(bytes32 indexed appointmentId, address patient, address doctor);
    event AppointmentRejected(bytes32 indexed appointmentId, address patient, address doctor);
    event TestRequested(bytes32 indexed reportId, address indexed doctor, address diagnostic, address patient);
    event ReportUploaded(bytes32 indexed reportId, address diagnostic, address doctor, string reportHash);
    event FinalReportSent(bytes32 indexed reportId, address doctor, address patient, string reportHash);

    // ********************************************
    // Patient Functions
    // ********************************************

    // Patients call this function to request an appointment.
    function requestAppointment(
        address doctor,
        string memory _hhNumber,
        string memory patienthhnumber,
        uint256 date,
        string memory reportHash
    ) external {
        bytes32 appointmentId = keccak256(abi.encodePacked(msg.sender, doctor, date, block.timestamp));
        appointments[appointmentId] = Appointment({
            patient: msg.sender,
            doctor: doctor,
            _hhNumber: _hhNumber,
            patienthhnumber: patienthhnumber,
            date: date,
            reportHash: reportHash,
            status: AppointmentStatus.Requested,
            creationTime: block.timestamp
        });
        patientRecordIds[msg.sender].push(appointmentId);
        emit AppointmentRequested(appointmentId, msg.sender, doctor, date);
    }

    // Retrieve all records (appointments and reports) for a given patient.
    function getPatientRecords(address patient) external view returns (PatientRecord[] memory) {
        bytes32[] memory recordIds = patientRecordIds[patient];
        PatientRecord[] memory records = new PatientRecord[](recordIds.length);
        
        for (uint i = 0; i < recordIds.length; i++) {
            bytes32 recordId = recordIds[i];
            // If it's an appointment
            if (appointments[recordId].patient == patient) {
                records[i] = PatientRecord(
                    recordId,
                    appointments[recordId].creationTime,
                    appointments[recordId].doctor,
                    appointments[recordId]._hhNumber,
                    appointments[recordId].patienthhnumber,
                    appointments[recordId].reportHash,
                    false,
                    appointments[recordId].status
                );
            }
            // Otherwise, if it's a report
            else if (reports[recordId].patient == patient) {
                records[i] = PatientRecord(
                    recordId,
                    reports[recordId].creationTime,
                    reports[recordId].doctor,
                    reports[recordId]._hhNumber,
                    "", // Optionally set a patient identifier for reports if needed
                    reports[recordId].reportHash,
                    true,
                    AppointmentStatus.Completed
                );
            }
        }
        return records;
    }

    // ********************************************
    // Doctor Functions
    // ********************************************

    // Doctors can retrieve their appointments filtered by a given _hhNumber.
    function getDoctorAppointmentsByHH(string memory _hhNumber) external view returns (PatientRecord[] memory) {
        bytes32[] memory recordIds = patientRecordIds[msg.sender];
        uint count = 0;
        
        // Count matching records (either from appointments or reports) that match _hhNumber.
        for (uint i = 0; i < recordIds.length; i++) {
            // If it's an appointment
            if (appointments[recordIds[i]].patient != address(0)) {
                if (keccak256(abi.encodePacked(appointments[recordIds[i]]._hhNumber)) ==
                    keccak256(abi.encodePacked(_hhNumber))) {
                    count++;
                }
            }
            // Otherwise, if it's a report
            else if (reports[recordIds[i]].patient != address(0)) {
                if (keccak256(abi.encodePacked(reports[recordIds[i]]._hhNumber)) ==
                    keccak256(abi.encodePacked(_hhNumber))) {
                    count++;
                }
            }
        }
        
        PatientRecord[] memory filteredRecords = new PatientRecord[](count);
        uint j = 0;
        for (uint i = 0; i < recordIds.length; i++) {
            // If record is an appointment
            if (appointments[recordIds[i]].patient != address(0)) {
                if (keccak256(abi.encodePacked(appointments[recordIds[i]]._hhNumber)) ==
                    keccak256(abi.encodePacked(_hhNumber))) {
                    filteredRecords[j] = PatientRecord(
                        recordIds[i],
                        appointments[recordIds[i]].creationTime,
                        appointments[recordIds[i]].doctor,
                        appointments[recordIds[i]]._hhNumber,
                        appointments[recordIds[i]].patienthhnumber,
                        appointments[recordIds[i]].reportHash,
                        false,
                        appointments[recordIds[i]].status
                    );
                    j++;
                }
            }
            // Else if record is a report
            else if (reports[recordIds[i]].patient != address(0)) {
                if (keccak256(abi.encodePacked(reports[recordIds[i]]._hhNumber)) ==
                    keccak256(abi.encodePacked(_hhNumber))) {
                    filteredRecords[j] = PatientRecord(
                        recordIds[i],
                        reports[recordIds[i]].creationTime,
                        reports[recordIds[i]].doctor,
                        reports[recordIds[i]]._hhNumber,
                        "", // Optionally, set a patient identifier for reports if needed
                        reports[recordIds[i]].reportHash,
                        true,
                        AppointmentStatus.Completed
                    );
                    j++;
                }
            }
        }
        return filteredRecords;
    }

    // Doctor confirms an appointment.
    function confirmAppointment(bytes32 appointmentId) external {
        require(appointments[appointmentId].doctor == msg.sender, "Only assigned doctor can confirm");
        require(appointments[appointmentId].status == AppointmentStatus.Requested, "Invalid appointment status");
        appointments[appointmentId].status = AppointmentStatus.Confirmed;
        emit AppointmentConfirmed(appointmentId, appointments[appointmentId].patient, msg.sender);
    }

    // Doctor rejects an appointment.
    function rejectAppointment(bytes32 appointmentId) external {
        require(appointments[appointmentId].doctor == msg.sender, "Only assigned doctor can reject");
        require(appointments[appointmentId].status == AppointmentStatus.Requested, "Invalid appointment status");
        appointments[appointmentId].status = AppointmentStatus.Rejected;
        emit AppointmentRejected(appointmentId, appointments[appointmentId].patient, msg.sender);
    }

    // Doctor requests a test from a diagnostic center for an appointment.
    function requestTest(address diagnostic, bytes32 appointmentId) external {
        require(appointments[appointmentId].doctor == msg.sender, "Only assigned doctor can request test");
        bytes32 reportId = keccak256(abi.encodePacked(msg.sender, diagnostic, appointments[appointmentId].patient, block.timestamp));
        reports[reportId] = MedicalReport({
            doctor: msg.sender,
            diagnostic: diagnostic,
            _hhNumber: appointments[appointmentId]._hhNumber,
            diagnostichhnumber: "", // Optionally update this field if needed
            patient: appointments[appointmentId].patient,
            reportHash: appointments[appointmentId].reportHash,
            status: ReportStatus.Pending,
            creationTime: block.timestamp
        });
        // Add report record to patient's records and diagnostic's requests
        patientRecordIds[appointments[appointmentId].patient].push(reportId);
        diagnosticRequests[diagnostic].push(reportId);
        emit TestRequested(reportId, msg.sender, diagnostic, appointments[appointmentId].patient);
    }

    // ********************************************
    // Diagnostic Functions
    // ********************************************

    // Diagnostic center fetches test requests assigned to them.
    function getTestRequestsForDiagnostic() external view returns (bytes32[] memory) {
        return diagnosticRequests[msg.sender];
    }

    // Diagnostic center uploads a test report.
    function uploadReport(bytes32 reportId, string calldata reportHash) external {
        require(reports[reportId].diagnostic == msg.sender, "Only diagnostic center can upload");
        require(reports[reportId].status == ReportStatus.Pending, "Report already uploaded");
        reports[reportId].reportHash = reportHash;
        reports[reportId].status = ReportStatus.Ready;
        emit ReportUploaded(reportId, msg.sender, reports[reportId].doctor, reportHash);
    }

    // Diagnostic (or doctor) sends the final report (or confirmation) back.
    function sendFinalReport(bytes32 reportId) external {
        require(reports[reportId].doctor == msg.sender, "Only assigned doctor can send final report");
        emit FinalReportSent(reportId, msg.sender, reports[reportId].patient, reports[reportId].reportHash);
    }

    // Doctor (or patient) retrieves the test result.
    function getTestResult(bytes32 reportId) external view returns (MedicalReport memory) {
        require(reports[reportId].patient == msg.sender || reports[reportId].doctor == msg.sender, "Unauthorized");
        return reports[reportId];
    }
}
