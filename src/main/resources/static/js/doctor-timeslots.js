document.addEventListener("DOMContentLoaded", async () => {



    loadSlots(doctor.doctorId);

    document
        .getElementById("slotForm")
        .addEventListener("submit", saveSlot);

    const logoutButton =
        document.getElementById("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", () => {

            DoctorService.logout();

            window.location.href = "/doctor/login";

        });

    }

});



async function saveSlot(event) {

    event.preventDefault();

    const doctor = DoctorService.getLoggedInDoctor();

    const slot = {

        slotId: "SLOT" + Date.now(),

        doctorId: doctor.doctorId,

        day:
            document.getElementById("day").value,

        startTime:
            document.getElementById("startTime").value,

        endTime:
            document.getElementById("endTime").value,

        maxPatients: Number(
            document.getElementById("maxPatients").value
        )

    };

    if (!validateSlot(slot)) {

        return;

    }

    const result =
        await DoctorService.saveTimeSlot(slot);

    if (result.success) {

        alert("Time slot saved successfully.");

        document
            .getElementById("slotForm")
            .reset();

        loadSlots(doctor.doctorId);

    } else {

        alert("Unable to save time slot.");

    }

}



async function loadSlots(doctorId) {

    const slots =
        await DoctorService.getTimeSlots(doctorId);

    const tbody =
        document.getElementById("slotTableBody");

    const empty =
        document.getElementById("noSlots");

    tbody.innerHTML = "";

    if (slots.length === 0) {

        empty.style.display = "block";
        return;

    }

    empty.style.display = "none";

    slots.forEach(slot => {

        tbody.innerHTML += `

            <tr>

                <td>${slot.day}</td>

                <td>${slot.startTime}</td>

                <td>${slot.endTime}</td>

                <td>${slot.maxPatients}</td>

                <td>

                    <button
                        class="btn btn-danger btn-sm"
                        onclick="deleteSlot('${slot.slotId}')">

                        Delete

                    </button>

                </td>

            </tr>

        `;

    });

}



async function deleteSlot(slotId) {

    if (!confirm("Delete this time slot?")) {

        return;

    }

    const doctor =
        DoctorService.getLoggedInDoctor();

    const result =
        await DoctorService.deleteTimeSlot(slotId);

    if (result.success) {

        loadSlots(doctor.doctorId);

    } else {

        alert("Unable to delete slot.");

    }

}



function validateSlot(slot) {

    if (!slot.day) {

        alert("Select a day.");
        return false;

    }

    if (!slot.startTime) {

        alert("Select start time.");
        return false;

    }

    if (!slot.endTime) {

        alert("Select end time.");
        return false;

    }

    if (!slot.maxPatients || slot.maxPatients <= 0) {

        alert("Enter a valid patient limit.");
        return false;

    }

    return true;

}