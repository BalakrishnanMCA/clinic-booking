document.addEventListener("DOMContentLoaded", async () => {

    const appointmentId =
        sessionStorage.getItem("selectedAppointment");

        console.log("Selected Appointment ID:", appointmentId);

    if (!appointmentId) {

        window.location.href = "/doctor/appointments";
        return;

    }

    try {

        const appointment =await fetch(`/doctor/getappointment/${encodeURIComponent(appointmentId)}`,
            {
                method: "GET"
            }
        );

        if (!appointment.ok) {
            console.error("Failed to fetch appointment details:", appointment.status);
            alert("Failed to fetch appointment details.");
            return;
        }

        const appointmentData = await appointment.json();

        console.log("Fetched Appointment status:", appointmentData.status);

        if (appointmentData.status == "Completed") {
            console.log("Appointment is completed. Disabling complete consultation button.");
            document.getElementById("completeConsultationButton").textContent = "Update Consultation";
        }

        loadPatientDetails(appointmentData);

    }catch (error) {
        console.error("Error fetching appointment details:", error);
    }

    



    

    // document
    //     .getElementById("saveNotesButton")
    //     .addEventListener("click", () =>
    //         saveNotes(appointmentId)
    //     );

    // document
    //     .getElementById("completeConsultationButton")
    //     .addEventListener("click", () =>
    //         completeConsultation()
    //     );

});



function loadPatientDetails(appointment) {

    // document.getElementById("patientImage").src =
    //     "/images/default-user.png";

    document.getElementById("patientName").textContent =
        appointment.patientName;

    // document.getElementById("patientId").textContent =
    //     appointment.userId;

    document.getElementById("patientAge").textContent =
        appointment.patientAge;

    document.getElementById("patientGender").textContent =
        appointment.patientGender;

    // document.getElementById("bloodGroup").textContent =
    //     appointment.bloodGroup || "-";

    document.getElementById("patientPhone").textContent =
        appointment.patientMobile;

    // document.getElementById("patientEmail").textContent =
    //     appointment.email || "-";

    console.log("Appointment Data:", appointment.appointmentDate);
    document.getElementById("appointmentDate").value =
        appointment.appointmentDate;


    let selectedTimeSlot = appointment.selectedTimeSlot;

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

    document.getElementById("appointmentTime").value = selectedTimeSlot;

    // if (appointment.selectedSlot) {

    //     document.getElementById("appointmentTime").textContent =
    //         `${appointment.selectedSlot.startTime} - ${appointment.selectedSlot.endTime}`;

    // } else {

    //     document.getElementById("appointmentTime").textContent = "-";

    // }

    document.getElementById("appointmentStatus").value =
        appointment.status;

    document.getElementById("patientDescription").value =
        appointment.patientDescription;

    document.getElementById("doctorNotes").value =
        appointment.doctorNotes || "";

    document.getElementById("prescription").value =
        appointment.prescription || "";

}




async function completeConsultation() {

    const appointmentId =
        sessionStorage.getItem("selectedAppointment");

    const doctorNotes =
        document.getElementById("doctorNotes").value.trim();

    const prescription =
        document.getElementById("prescription").value.trim();

        console.log("appointmentId:", appointmentId);

    try {

        const result = await fetch(`/doctor/getappointment/${encodeURIComponent(appointmentId)}`, {
            method: "GET",
        });

    if (!result.ok) {
        console.error("Failed to fetch appointment details:", result.status);
        alert("Unable to complete consultation.");
        return;
    }

    const existingAppointment = await result.json();

    existingAppointment.status = "Completed";

    const data ={

        ...existingAppointment,
        doctorNotes: doctorNotes,
        prescription: prescription

    }

    const saveResult = await fetch(`/doctor/completeconsultation`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    if (!saveResult.ok) {
        console.error("Failed to complete consultation:", saveResult.status);
        alert("Unable to complete consultation.");
        return;
    }

    if (saveResult.ok) {

        alert("Consultation completed successfully.");

        window.location.href =
            "/doctor/appointment";

    } else {

        alert("Unable to complete consultation.");

    }



        }catch (error) {
            console.error("Error completing consultation:", error);
            alert("Unable to complete consultation.");
            return;
        }

    
        

 

}