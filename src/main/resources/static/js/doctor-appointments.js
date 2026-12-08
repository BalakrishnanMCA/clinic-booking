document.addEventListener("DOMContentLoaded", async () => {


    try {

        const appointments = await fetch(`/doctor/getallappointmentlist/${encodeURIComponent(sessionStorage.getItem("doctorMobile"))}`,
            {
                method: "GET"
            }
        );
        if (!appointments.ok) {
            console.log(appointments.status);
        }

        const appointmentList = await appointments.json();
        loadAppointments(appointmentList);
        sessionStorage.setItem("appointments", JSON.stringify(appointmentList));


    } catch (error) {
        console.error("Error fetching doctor data:", error);
    }


    const appointments= JSON.parse(sessionStorage.getItem("appointments")) || [];




    document
        .getElementById("searchPatient")
        .addEventListener("input", function () {

            filterAppointments(appointments);

        });

    document
        .getElementById("appointmentDateFilter")
        .addEventListener("change", function () {

            filterAppointments(appointments);

        });

    const logoutButton =
        document.getElementById("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", () => {

            DoctorService.logout();

            window.location.href = "/doctor/login";

        });

    }

});



function filterAppointments(appointments) {

    const keyword =
        document
            .getElementById("searchPatient")
            .value
            .toLowerCase()
            .trim();

    const selectedDate =
        document
            .getElementById("appointmentDateFilter")
            .value;

    const filtered = appointments.filter(a => {

        const patientMatch =
            a.patientName
                .toLowerCase()
                .includes(keyword);

        const dateMatch =
            !selectedDate ||
            a.appointmentDate === selectedDate;

        return patientMatch && dateMatch;

    });

    loadAppointments(filtered);

}



function loadAppointments(appointments) {

    const tbody =
        document.getElementById("appointmentTableBody");

    const empty =
        document.getElementById("noAppointments");

    tbody.innerHTML = "";

    if (appointments.length === 0) {

        empty.style.display = "block";
        return;

    }

    empty.style.display = "none";

    appointments.forEach(appointment => {

        let slot = "-";

        if (appointment.selectedSlot) {

            slot =
                `${appointment.selectedSlot.startTime}
                 - ${appointment.selectedSlot.endTime}`;

        }

        tbody.innerHTML += `

            <tr>

                <td>${appointment.patientName}</td>
                <td>${appointment.patientAge}</td>
                <td>${appointment.patientGender}</td>
                <td>${appointment.appointmentDate}</td>

                <td>${appointment.selectedTimeSlot}</td>
                <td>${appointment.patientDescription}</td>

                <td>${appointment.status}</td>

                <td>

                    <button
                        class="view-btn"
                        onclick="viewPatient('${appointment.id}')">

                        View

                    </button>

                </td>

            </tr>

        `;

    });

}



function viewPatient(appointmentId) {

    sessionStorage.setItem(
        "selectedAppointment",
        appointmentId
    );

    window.location.href =
        "/doctor/patientdetails";

}