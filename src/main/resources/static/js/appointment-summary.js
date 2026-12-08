document.addEventListener(
    "DOMContentLoaded",
    () => {


        // =================================================
        // GET SELECTED APPOINTMENT
        // =================================================

        const appointmentData =
            sessionStorage.getItem(
                "selectedAppointment"
            );


        // No appointment selected

        if (!appointmentData) {

            alert(
                "Appointment details not found."
            );


            window.location.href =
                "/user/appointments";


            return;

        }


        // =================================================
        // CONVERT JSON TO OBJECT
        // =================================================

        const appointment =
            JSON.parse(
                appointmentData
            );


        console.log(
            "Appointment Summary:",
            appointment
        );


        // =================================================
        // PATIENT DETAILS
        // =================================================

        document.getElementById(
            "patientName"
        ).textContent =
            appointment.patientName || "N/A";


        document.getElementById(
            "patientAge"
        ).textContent =
            appointment.patientAge || "N/A";


        document.getElementById(
            "patientGender"
        ).textContent =
            appointment.patientGender || "N/A";


        document.getElementById(
            "patientDescription"
        ).textContent =
            appointment.patientDescription || "N/A";


        // =================================================
        // CONSULTATION DETAILS
        // =================================================

        document.getElementById(
            "appointmentDate"
        ).textContent =
            appointment.appointmentDate || "N/A";


        document.getElementById(
            "timeSlot"
        ).textContent =
            appointment.selectedTimeSlot || "N/A";


        document.getElementById(
            "doctorName"
        ).textContent =
            "Dr. " +
            (appointment.doctorName || "N/A");


        document.getElementById(
            "specialization"
        ).textContent =
            appointment.specialization || "N/A";


        document.getElementById(
            "doctorEmail"
        ).textContent =
            appointment.doctorEmail || "N/A";


        document.getElementById(
            "doctorQualification"
        ).textContent =
            appointment.doctorQualification || "N/A";


        // =================================================
        // PRESCRIPTION
        // =================================================

        document.getElementById(
            "prescription"
        ).textContent =
            appointment.prescription ||
            "No prescription available.";


        // =================================================
        // DOCTOR NOTES
        // =================================================

        document.getElementById(
            "doctorNotes"
        ).textContent =
            appointment.doctorNotes ||
            "No doctor notes available.";


        // =================================================
        // STATUS
        // =================================================

        document.getElementById(
            "status"
        ).textContent =
            appointment.status || "Pending";

    }
);
// =====================================================
// DOWNLOAD PRESCRIPTION PDF
// =====================================================

function downloadPrescriptionPDF() {

    // Get appointment from sessionStorage

    const appointmentData =
        sessionStorage.getItem(
            "selectedAppointment"
        );


    if (!appointmentData) {

        alert(
            "Appointment details not found."
        );

        return;

    }


    const appointment =
        JSON.parse(
            appointmentData
        );


    // =================================================
    // GET JSPDF
    // =================================================

    const {
        jsPDF
    } = window.jspdf;


    const doc =
        new jsPDF();


    // =================================================
    // PAGE WIDTH
    // =================================================

    const pageWidth =
        doc.internal.pageSize.getWidth();


    // =================================================
    // HEADER
    // =================================================

    doc.setFontSize(20);

    doc.setFont(
        "helvetica",
        "bold"
    );


    doc.text(
        "MEDICAL PRESCRIPTION",
        pageWidth / 2,
        20,
        {
            align: "center"
        }
    );


    // Horizontal line

    doc.setLineWidth(0.5);

    doc.line(
        15,
        26,
        pageWidth - 15,
        26
    );


    // =================================================
    // DOCTOR DETAILS
    // =================================================

    doc.setFontSize(12);

    doc.setFont(
        "helvetica",
        "bold"
    );


    doc.text(
        "Doctor Details",
        15,
        38
    );


    doc.setFont(
        "helvetica",
        "normal"
    );


    doc.setFontSize(10);


    doc.text(
        `Dr. ${appointment.doctorName || "N/A"}`,
        15,
        46
    );


    doc.text(
        `Specialization: ${appointment.specialization || "N/A"}`,
        15,
        53
    );


    doc.text(
        `Qualification: ${appointment.doctorQualification || "N/A"}`,
        15,
        60
    );


    doc.text(
        `Email: ${appointment.doctorEmail || "N/A"}`,
        15,
        67
    );


    // =================================================
    // PATIENT DETAILS
    // =================================================

    doc.setFont(
        "helvetica",
        "bold"
    );

    doc.setFontSize(12);


    doc.text(
        "Patient Details",
        15,
        80
    );


    doc.setFont(
        "helvetica",
        "normal"
    );

    doc.setFontSize(10);


    doc.text(
        `Patient Name: ${appointment.patientName || "N/A"}`,
        15,
        88
    );


    doc.text(
        `Age: ${appointment.patientAge || "N/A"}`,
        15,
        95
    );


    doc.text(
        `Gender: ${appointment.patientGender || "N/A"}`,
        15,
        102
    );


    doc.text(
        `Consultation Date: ${appointment.appointmentDate || "N/A"}`,
        15,
        109
    );


    doc.text(
        `Time Slot: ${appointment.selectedTimeSlot || "N/A"}`,
        15,
        116
    );


    // =================================================
    // PATIENT DESCRIPTION
    // =================================================

    doc.setFont(
        "helvetica",
        "bold"
    );

    doc.setFontSize(12);


    doc.text(
        "Patient Description",
        15,
        130
    );


    doc.setFont(
        "helvetica",
        "normal"
    );

    doc.setFontSize(10);


    const description =
        appointment.patientDescription ||
        "No description available.";


    const descriptionLines =
        doc.splitTextToSize(
            description,
            pageWidth - 30
        );


    doc.text(
        descriptionLines,
        15,
        138
    );


    // =================================================
    // PRESCRIPTION
    // =================================================

    const prescriptionStartY =
        138 +
        (descriptionLines.length * 5) +
        10;


    doc.setFont(
        "helvetica",
        "bold"
    );

    doc.setFontSize(12);


    doc.text(
        "Prescription",
        15,
        prescriptionStartY
    );


    // Prescription box

    doc.setDrawColor(
        150,
        150,
        150
    );


    const prescription =
        appointment.prescription ||
        "No prescription available.";


    const prescriptionLines =
        doc.splitTextToSize(
            prescription,
            pageWidth - 40
        );


    const prescriptionHeight =
        Math.max(
            25,
            prescriptionLines.length * 6 + 12
        );


    doc.rect(
        15,
        prescriptionStartY + 5,
        pageWidth - 30,
        prescriptionHeight
    );


    doc.setFont(
        "helvetica",
        "normal"
    );

    doc.setFontSize(10);


    doc.text(
        prescriptionLines,
        20,
        prescriptionStartY + 15
    );


    // =================================================
    // DOCTOR NOTES
    // =================================================

    const notesStartY =
        prescriptionStartY +
        prescriptionHeight +
        18;


    doc.setFont(
        "helvetica",
        "bold"
    );

    doc.setFontSize(12);


    doc.text(
        "Doctor Notes",
        15,
        notesStartY
    );


    const notes =
        appointment.doctorNotes ||
        "No doctor notes available.";


    const notesLines =
        doc.splitTextToSize(
            notes,
            pageWidth - 40
        );


    const notesHeight =
        Math.max(
            25,
            notesLines.length * 6 + 12
        );


    doc.rect(
        15,
        notesStartY + 5,
        pageWidth - 30,
        notesHeight
    );


    doc.setFont(
        "helvetica",
        "normal"
    );

    doc.setFontSize(10);


    doc.text(
        notesLines,
        20,
        notesStartY + 15
    );


    // =================================================
    // FOOTER
    // =================================================

    const pageHeight =
        doc.internal.pageSize.getHeight();


    doc.setFontSize(9);

    doc.setTextColor(
        100,
        100,
        100
    );


    doc.text(
        "This prescription was generated from the clinic appointment system.",
        pageWidth / 2,
        pageHeight - 20,
        {
            align: "center"
        }
    );


    // =================================================
    // DOWNLOAD
    // =================================================

    const patientName =
        appointment.patientName ||
        "Patient";


    const date =
        appointment.appointmentDate ||
        "";


    const fileName =
        `Prescription_${patientName}_${date}.pdf`;


    doc.save(
        fileName
    );

}