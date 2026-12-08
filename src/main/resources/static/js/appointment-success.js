document.addEventListener("DOMContentLoaded", () => {

    const patientName = sessionStorage.getItem("patientName") || "";
    const patientAge = sessionStorage.getItem("age") || "";
    const patientGender = sessionStorage.getItem("gender") || "";
    const appointmentDate = sessionStorage.getItem("appointmentDate") || "";
    let selectedTimeSlot = sessionStorage.getItem("selectedTimeSlot") || "";
    const consultationFee = sessionStorage.getItem("consultationFee") || "";
    const platformFee = sessionStorage.getItem("platformFee") || "";
    const doctorName = sessionStorage.getItem("doctorName") || "";
    const specialization = sessionStorage.getItem("specialization") || "";
    const doctorQualification = sessionStorage.getItem("doctorQualification") || "";
    const clinicName = sessionStorage.getItem("clinicName") || "";


    let [start, end] = selectedTimeSlot.split("-").map(Number);

    

    if (start >= 1 && start <= 4) {

        selectedTimeSlot = `${start}PM-${end}PM`;

    } else {

        if (end === 12) {
            selectedTimeSlot = `${start}AM-${end}PM`;
        } else {
            console.log("Start:", start, "End:", end);
            selectedTimeSlot = `${start}AM-${end}AM`;
        }
    }

    document.getElementById("patientName").textContent =
        patientName;

    document.getElementById("patientAge").textContent =
        patientAge;

    document.getElementById("patientGender").textContent =
        patientGender;

    document.getElementById("appointmentDate").textContent =
        appointmentDate;

    document.getElementById("appointmentTime").textContent =
        selectedTimeSlot;

    document.getElementById("consultationFee").textContent =
        consultationFee;

    document.getElementById("doctorName").textContent =
        doctorName;

    document.getElementById("doctorQualification").textContent =
        doctorQualification;

    document.getElementById("doctorSpecialization").textContent =
        specialization;

    document.getElementById("doctorClinic").textContent =
        clinicName;

    document.getElementById("platformFee").textContent =
        platformFee;
    document.getElementById("totalAmount").textContent =
        "₹" + (parseFloat(consultationFee) + parseFloat(platformFee));
});



// function loadAppointmentDetails(appointment, payment) {

//     document.getElementById("appointmentId").textContent =
//         appointment.appointmentId || "-";

//     document.getElementById("patientName").textContent =
//         appointment.patientName;

//     document.getElementById("doctorName").textContent =
//         appointment.doctorName;

//     document.getElementById("doctorQualification").textContent =
//         appointment.doctorQualification || "";

//     document.getElementById("doctorSpecialization").textContent =
//         appointment.doctorSpecialization || "";

//     document.getElementById("doctorClinic").textContent =
//         appointment.doctorClinic || "";

//     document.getElementById("appointmentDate").textContent =
//         appointment.appointmentDate;

//     if (appointment.selectedSlot) {

//         document.getElementById("appointmentTime").textContent =
//             `${appointment.selectedSlot.day} | ${appointment.selectedSlot.startTime} - ${appointment.selectedSlot.endTime}`;

//     } else {

//         document.getElementById("appointmentTime").textContent = "-";

//     }

//     document.getElementById("consultationFee").textContent =
//         "₹" + appointment.consultationFee;

//     document.getElementById("paymentStatus").textContent =
//         payment.paymentStatus;

// }