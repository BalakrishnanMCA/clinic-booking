document.addEventListener("DOMContentLoaded", async () => {

    const docMob= sessionStorage.getItem("doctorMobile");

    try {

        const data= await fetch(`/doctor/getdoctorprofile/${encodeURIComponent(docMob)}`,
                    {
                        method: "GET"
                    });

        if(!data.ok){
            console.log(data.status);
            alert("failed to get the doctor profile");
            return;
        }

        const doctorProfile=await data.json();

        // console.log("Fetched Doctor Profile:", doctorProfile);
        sessionStorage.setItem("doctorProfile", JSON.stringify(doctorProfile));
        loadDoctorProfile(doctorProfile);



        
    } catch (error) {

        console.log(error);
        
    }

 



    // document
    //     .getElementById("profileForm")
    //     .addEventListener("submit", updateProfile);

    const logoutButton =
        document.getElementById("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", () => {

            DoctorService.logout();

            window.location.href = "/doctor/login";

        });

    }

});



function loadDoctorProfile(doctor) {

    // document.getElementById("doctorImage").src =
    //     "/images/" + (doctor.photo || "default-doctor.png");

    console.log("Loading Doctor Profile:", doctor);

    // document.getElementById("doctorName").textContent =
    //     doctor.name;

    // document.getElementById("doctorSpecializationDisplay").textContent =
    //     Array.isArray(doctor.specialization)
    //         ? doctor.specialization.join(", ")
    //         : doctor.specialization;

    document.getElementById("doctorNameInput").value =
        doctor.name;

    document.getElementById("mobile").value =
        doctor.mobile;

    document.getElementById("email").value =
        doctor.email;

    // document.getElementById("dateOfBirth").value =
    //     doctor.dob || "";

    document.getElementById("gender").value =
        doctor.gender || "";

    document.getElementById("experience").value =
        doctor.experience;

    document.getElementById("qualification").value =
        doctor.qualification;

    document.getElementById("specialization").value =
        Array.isArray(doctor.specializations)
            ? doctor.specializations.join(", ")
            : doctor.specializations;

    document.getElementById("specialization").disabled = true;
    // document.getElementById("registrationNumber").value =
    //     doctor.license;

    document.getElementById("consultationFee").value =
        doctor.consultationFee;

    document.getElementById("clinicName").value =
        doctor.clinicName;

    document.getElementById("clinicAddress").value =
        doctor.clinicAddress;

    document.getElementById("district").value =
        doctor.district;

    document.getElementById("city").value =
        doctor.city;

    document.getElementById("pincode").value =
        doctor.pincode;

    document.getElementById("googleMapLink").value =
        doctor.mapsLink || "";

    // document.getElementById("aboutDoctor").value =
    //     doctor.about || "";

}

function saveProfile() {

    const form = document.getElementById("profileForm");

    console.log("Form Validity:", form.checkValidity());    

     if (!form.checkValidity()) {
        return;
    }


    updateProfile();    
}



async function updateProfile() {

    const doctor = JSON.parse(sessionStorage.getItem("doctorProfile"));



    const updatedDoctor = {

        ...doctor,

        name:
            document.getElementById("doctorNameInput").value.trim(),

        mobile:
            document.getElementById("mobile").value.trim(),

        email:
            document.getElementById("email").value.trim(),


        gender:
            document.getElementById("gender").value,

        experience:
            Number(document.getElementById("experience").value),

        qualification:
            document.getElementById("qualification").value.trim(),

        specializations:
            document.getElementById("specialization")
                .value
                .split(",")
                .map(item => item.trim()),

        consultationFee:
            Number(document.getElementById("consultationFee").value),

        clinicName:
            document.getElementById("clinicName").value.trim(),

        clinicAddress:
            document.getElementById("clinicAddress").value.trim(),

        district:
            document.getElementById("district").value,

        city:
            document.getElementById("city").value.trim(),

        pincode:
            document.getElementById("pincode").value.trim(),

        mapsLink:
            document.getElementById("googleMapLink").value.trim()

    };

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    if (currentPassword) {

        if (currentPassword !== doctor.password) {  
            alert("Current password is incorrect.");
            return;
        }
    }else if (!currentPassword && (newPassword || confirmPassword)) {
        alert("Please enter the current password to change it.");
        return;
    }else if (currentPassword && !newPassword && !confirmPassword) {
        alert("Please enter a new password and confirm it.");
        return;
    }else if (currentPassword && newPassword && !confirmPassword) {
        alert("Please confirm the new password.");
        return;
    }else if (currentPassword && !newPassword && confirmPassword) {
        alert("Please enter a new password.");
        return;
    }

    if (newPassword || confirmPassword) {

        if (newPassword !== confirmPassword) {

            alert("Passwords do not match.");
            return;

        }

        updatedDoctor.password = newPassword;

    }

    console.log("Updated Doctor Object:", updatedDoctor);


    try {

        const result =
            await fetch("/doctor/updateprofile", {

                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedDoctor)
            });

        if (!result.ok) {
            console.error("Failed to update profile:", result.status);
            alert("Failed to update profile.");
            return;
        }else{
            const resultData = await result.json();
            alert("Profile updated successfully.");
            loadDoctorProfile(resultData);
        }

    } catch (error) {
        console.error("Error updating profile:", error);
        alert("An error occurred while updating the profile.");
    }

}