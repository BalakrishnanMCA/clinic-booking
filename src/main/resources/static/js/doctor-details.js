document.addEventListener("DOMContentLoaded", async () => {



    const doctor = await DoctorService.getDoctorById(doctorId);

    if (!doctor) {

        alert("Doctor not found.");

        window.location.href = "/user/searchdoctor";

        return;

    }

    loadDoctorDetails(doctor);

    document
        .getElementById("bookAppointment")
        .addEventListener("click", () => {

            sessionStorage.setItem(
                "selectedDoctor",
                doctor.doctorId
            );

            window.location.href = "/user/bookappointment";

        });

});



function loadDoctorDetails(doctor) {

    const image =
        doctor.photo || "default-doctor.png";

    document.getElementById("doctorImage").src =
        "/images/" + image;

    document.getElementById("doctorName").textContent =
        doctor.name;

    document.getElementById("doctorQualification").textContent =
        doctor.qualification;

    document.getElementById("doctorSpecialization").textContent =
        Array.isArray(doctor.specialization)
            ? doctor.specialization.join(", ")
            : doctor.specialization;

    document.getElementById("doctorExperience").textContent =
        doctor.experience + " Years";

    document.getElementById("doctorPatients").textContent =
        doctor.totalPatients || 0;

    document.getElementById("doctorFee").textContent =
        "₹" + doctor.consultationFee;

    document.getElementById("doctorClinic").textContent =
        doctor.clinicName;

    document.getElementById("doctorDistrict").textContent =
        doctor.district;

    document.getElementById("doctorCity").textContent =
        doctor.city;

    document.getElementById("doctorAddress").textContent =
        doctor.clinicAddress;

    document.getElementById("doctorAbout").textContent =
        doctor.about || "";

    loadLanguages(doctor.languages || []);

    loadTimeSlots(doctor.timeSlots || []);

}



function loadLanguages(languages) {

    const languageList =
        document.getElementById("languageList");

    languageList.innerHTML = "";

    if (languages.length === 0) {

        languageList.innerHTML =
            "<span>Not Available</span>";

        return;

    }

    languages.forEach(language => {

        languageList.innerHTML += `

            <span class="language-badge">

                ${language}

            </span>

        `;

    });

}



function loadTimeSlots(timeSlots) {

    const slotContainer =
        document.getElementById("slotContainer");

    slotContainer.innerHTML = "";

    if (timeSlots.length === 0) {

        slotContainer.innerHTML =
            "<p>No slots available.</p>";

        return;

    }

    timeSlots.forEach(slot => {

       slotContainer.innerHTML += `

    <button
        type="button"
        class="time-slot"
        onclick="selectTimeSlot('${slot.day}','${slot.startTime}','${slot.endTime}')">

        ${slot.day}<br>

        ${slot.startTime} - ${slot.endTime}

    </button>

`;

    });

}

function selectTimeSlot(day, startTime, endTime) {

    sessionStorage.setItem(
        "selectedTimeSlot",
        JSON.stringify({
            day,
            startTime,
            endTime
        })
    );

    window.location.href = "/user/bookappointment";

}