document.addEventListener("DOMContentLoaded", async () => {

    const userMobile =
        sessionStorage.getItem("UserMobile");

    console.log(
        "User Mobile:",
        userMobile
    );


    if (!userMobile) {

        alert(
            "User mobile number not found."
        );

        return;

    }


    try {

        const response =
            await fetch(
                `/user/getAllAppointments/${encodeURIComponent(userMobile)}`,
                {
                    method: "GET"
                }
            );


        if (!response.ok) {

            console.log(
                "No data came from backend"
            );

            console.log(
                response.status
            );

            alert(
                "Appointment data retrieval failed."
            );

            return;

        }


        const appointments =
            await response.json();


        console.log(
            "Appointments:",
            appointments
        );


        renderAppointments(
            appointments
        );


    } catch (error) {

        console.error(
            "Error:",
            error
        );

        alert(
            "Unable to retrieve appointments."
        );

    }

});


// =====================================================
// RENDER APPOINTMENTS
// =====================================================

function renderAppointments(appointments) {

    const container = document.getElementById("AppointmentsCard");

    if (!container) {
        console.error("AppointmentsCard element not found");
        return;
    }

    container.innerHTML = "";

    if (!appointments || appointments.length === 0) {
        container.innerHTML = `
            <div class="no-appointments">
                <p>No appointments found.</p>
            </div>
        `;
        return;
    }

    appointments.forEach(appointment => {

        const cardHTML = createAppointmentCard(appointment);

        const wrapper = document.createElement("div");
        wrapper.innerHTML = cardHTML.trim();

        const card = wrapper.firstElementChild;

        const button = card.querySelector(".view-details-btn");

        button.addEventListener("click", () => {
            viewAppointmentDetails(appointment);
        });

        container.appendChild(card);
    });
}

// =====================================================
// CREATE APPOINTMENT CARD
// =====================================================

function createAppointmentCard(appointment) {

    return `
        <div class="appointment-card">

            <div class="appointment-header">
                <h5>
                    Dr. ${appointment.doctorName || "N/A"}
                </h5>

                <span class="badge">
                    ${appointment.status || "Pending"}
                </span>
            </div>

            <p>
                <strong>Specialization:</strong>
                ${appointment.specialization || "N/A"}
            </p>

            <p>
                <strong>Date:</strong>
                ${appointment.appointmentDate || "N/A"}
            </p>

            <p>
                <strong>Time:</strong>
                ${appointment.selectedTimeSlot || "N/A"}
            </p>

            <p>
                <strong>Consultation Fee:</strong>
                ₹${appointment.consultationFee || "0"}
            </p>

            <p>
                <strong>Qualification:</strong>
                ${appointment.doctorQualification || "N/A"}
            </p>

            <p>
                <strong>Doctor Mobile:</strong>
                ${appointment.doctorMobile || "N/A"}
            </p>

            <div class="appointment-actions">

                <button
                    type="button"
                    class="view-details-btn">

                    <i class="fa-solid fa-eye"></i>
                    View Details

                </button>

            </div>

        </div>
    `;
}


// =====================================================
// VIEW APPOINTMENT DETAILS
// =====================================================

function viewAppointmentDetails(
    appointment
) {

    console.log(
        "Selected Appointment:",
        appointment
    );


    // Store selected appointment

    sessionStorage.setItem(
        "selectedAppointment",
        JSON.stringify(appointment)
    );


    // Navigate to summary page

    window.location.href =
        "/user/appointmentSummary";

}