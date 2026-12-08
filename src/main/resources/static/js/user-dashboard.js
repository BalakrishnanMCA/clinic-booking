document.addEventListener("DOMContentLoaded", function () {

    
    const specializationCards =
        document.querySelectorAll(".specialization-card");

    const doctorContainer =
        document.getElementById("doctorContainer");

    const doctorTitle =
        document.getElementById("doctorTitle");


    specializationCards.forEach(card => {

        card.addEventListener("click", function () {

            const specialization =
                this.getAttribute("data-specialization");

            console.log("Selected specialization:", specialization);

            loadDoctorsBySpecialization(specialization);

        });

    });


    async function loadDoctorsBySpecialization(specialization) {

        try {

            doctorContainer.innerHTML =
                "<p class='loading'>Loading doctors...</p>";

            doctorTitle.innerText =
                specialization + " Doctors";
            
            const response = await fetch(
                `/user/doctors/specialization/${encodeURIComponent(specialization)}`,
                {
                    method: "GET"
                }
            );


            if (!response.ok) {

                throw new Error(
                    "Failed to fetch doctors"
                );

            }


            const doctors = await response.json();

            console.log("Doctors received:", doctors);

            doctorContainer.innerHTML = "";


            if (!doctors || doctors.length === 0) {

                doctorContainer.innerHTML = `
                    <div class="no-doctors">
                        <p>No doctors available for ${specialization}</p>
                    </div>
                `;

                return;
            }


            doctors.forEach(doctor => {

                const doctorCard =
                    createDoctorCard(doctor,specialization);

                doctorContainer.appendChild(doctorCard);

            });


            // Scroll to doctor section

            document.getElementById("doctorSection")
                .scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

        }

        catch (error) {

            console.error(
                "Error loading doctors:",
                error
            );

            doctorContainer.innerHTML = `
                <div class="error-message">
                    <p>Unable to load doctors.</p>
                </div>
            `;

        }

    }


    function createDoctorCard(doctor,specialization) {

        const card =
            document.createElement("div");

        card.classList.add("doctor-card");
        console.log("location", doctor.mapsLink);


        card.innerHTML = `

             <!-- <div class="doctor-image-container">

                <img
                    src="${doctor.profileImageUrl || '/images/default-doctor.png'}"
                    alt="Doctor"
                    class="doctor-image"
                >

            </div> -->

            <div class="doctor-details">

                <h3>
                    Dr. ${doctor.name}
                </h3>

                <p class="specialization">
                    ${specialization}
                </p>

                <p>
                    <strong>Qualification:</strong>
                    ${doctor.qualification || "Not Available"}
                </p>

                <p>
                    <strong>Experience:</strong>
                    ${doctor.experience || "Not Available"}
                </p>

                <p>
                    <strong>Clinic:</strong>
                    ${doctor.clinicName || "Not Available"}
                </p>
                
                <a href="javascript:void(0)" class="directions-link"
                    onclick="getDirections('${doctor.mapsLink}')">
                    <i class="bi bi-geo-alt-fill"></i>
                    Get Directions
                </a>


                <button
                    class="book-btn"
                    onclick="bookAppointment('${doctor.name}', '${doctor.id}', '${specialization}', '${doctor.qualification}', '${doctor.experience}', '${doctor.clinicName}','${doctor.email}', '${doctor.mobile}', '${doctor.consultationFee}')">

                    Book Appointment

                </button>

            </div>

        `;


        return card;

    }

  

});

function bookAppointment(name, id, specialization, qualification, experience, clinicName, email, phone, fee) {

    sessionStorage.setItem("doctorName", name);
    sessionStorage.setItem("doctorId", id);
    sessionStorage.setItem("specialization", specialization);
    sessionStorage.setItem("doctorQualification", qualification);
    sessionStorage.setItem("doctorExperience", experience);
    sessionStorage.setItem("clinicName", clinicName);
    sessionStorage.setItem("doctorEmail", email);
    sessionStorage.setItem("doctorMobile", phone);
    sessionStorage.setItem("consultationFee", fee);

    window.location.href = "/user/bookappointment";

}



window.getDirections = async function(gmapLink) {

    if (!gmapLink) {
        alert("Clinic location is not available");
        return;
    }

    console.log("Getting directions to:", gmapLink);

    try {

        const response = await fetch(
            `/maps/coordinates?link=${encodeURIComponent(gmapLink)}`
        );

        console.log(response.status);
        if (!response.ok) {
            
            throw new Error("Unable to get clinic coordinates");
        }

        const coordinates = await response.text();

        console.log("Clinic coordinates:", coordinates);

        if (!coordinates ||
            coordinates === "Location not found") {

            alert("Unable to determine clinic location");
            return;
        }

        const directionsUrl =
            `https://www.google.com/maps/dir/?api=1` +
            `&destination=${encodeURIComponent(coordinates)}` +
            `&travelmode=driving` +
            `&dir_action=navigate`;

        console.log("Directions URL:", directionsUrl);

        window.open(directionsUrl, "_blank");

    } catch (error) {

        console.error("Directions error:", error);

        alert("Unable to open directions");
    }
};

function logout() {


    window.location.href = "/user/login";

}