document.addEventListener("DOMContentLoaded", async () => {



    const doctorname = sessionStorage.getItem("doctorName");
    const specialization = sessionStorage.getItem("specialization");
    const doctorQualification = sessionStorage.getItem("doctorQualification");
    const doctorClinic = sessionStorage.getItem("doctorClinic");
    const doctorConsultationFee = sessionStorage.getItem("consultationFee");
    const experience = sessionStorage.getItem("doctorExperience");
    const doctorEmail = sessionStorage.getItem("doctorEmail");
    const doctorMobile = sessionStorage.getItem("doctorMobile");
    const clinicName = sessionStorage.getItem("clinicName");


    const doctor = {
        name: doctorname,
        specialization: specialization,
        qualification: doctorQualification,
        clinicName: doctorClinic,
        consultationFee: doctorConsultationFee,
        experience: experience,
        email: doctorEmail,
        mobile: doctorMobile,
        plateformFee: 10
    };

    loadDoctorDetails(doctor);

    document
        .getElementById("appointmentForm")
        .addEventListener("submit", bookAppointment);

});



function loadDoctorDetails(doctor) {

    const image = doctor.photo || "default-doctor.png";


    // document.getElementById("doctorImage").src =
    //     "/images/" + image;

    document.getElementById("doctorName").textContent =
        doctor.name;

    document.getElementById("doctorQualification").textContent =
        doctor.qualification;

    document.getElementById("doctorSpecialization").textContent =
        Array.isArray(doctor.specialization)
            ? doctor.specialization.join(", ")
            : doctor.specialization;

    document.getElementById("doctorClinic").textContent =
        doctor.clinicName;

    document.getElementById("consultationFee").textContent =
        "₹" + doctor.consultationFee;

    document.getElementById("paymentConsultationFee").textContent =
        "₹" + doctor.consultationFee;

    document.getElementById("paymentPlatformFee").textContent =
        "₹" + doctor.plateformFee;

    document.getElementById("totalAmount").textContent =
        "₹" + (parseFloat(doctor.consultationFee) + parseFloat(doctor.plateformFee));

}



async function bookAppointment(event) {

    event.preventDefault();

    const loggedInUser = AuthService.getLoggedInUser();

    if (!loggedInUser) {

        alert("Please login first.");

        window.location.href = "/user/login";

        return;

    }

    const doctorId = sessionStorage.getItem("selectedDoctor");

    const doctor = await DoctorService.getDoctorById(doctorId);

    const appointment = {

        doctorId: doctor.doctorId,

        doctorName: doctor.name,

        userId: loggedInUser.userId,

        patientName:
            document.getElementById("patientName").value.trim(),

        mobileNumber:
            document.getElementById("mobileNumber").value.trim(),

        age:
            document.getElementById("age").value,

        gender:
            document.getElementById("gender").value,

        reasonForVisit:
            document.getElementById("reasonForVisit").value.trim(),

        appointmentDate:
            document.getElementById("appointmentDate").value,

        selectedSlot: 
            JSON.parse(sessionStorage.getItem("selectedTimeSlot")),

        consultationFee:
            doctor.consultationFee,
        platformFee: 10,
        
        doctorQualification: doctor.qualification,

doctorSpecialization: Array.isArray(doctor.specialization)
    ? doctor.specialization.join(", ")
    : doctor.specialization,

doctorClinic: doctor.clinicName,

    };

    if (!validateAppointment(appointment)) {

        return;

    }

    sessionStorage.setItem(

        "appointmentData",

        JSON.stringify(appointment)

    );

    window.location.href = "/user/payment";

}



function validateAppointment(appointment) {

    if (!appointment.patientName) {

        alert("Enter patient name.");

        return false;

    }

    if (!appointment.mobileNumber) {

        alert("Enter mobile number.");

        return false;

    }

    if (!appointment.age) {

        alert("Enter age.");

        return false;

    }

    if (!appointment.gender) {

        alert("Select gender.");

        return false;

    }

    if (!appointment.reasonForVisit) {

        alert("Enter reason for visit.");

        return false;

    }

    if (!appointment.appointmentDate) {

        alert("Select appointment date.");

        return false;

    }

    if (!appointment.timeSlot) {

        alert("Select a time slot.");

        return false;

    }

    return true;

}

/*------ slots selection ------*/
document.addEventListener("DOMContentLoaded", function () {

    const appointmentDate =
        document.getElementById("appointmentDate");

    const timeSlot =
        document.getElementById("TimeSlot");

    const proceedPayment =
        document.getElementById("proceedPayment");


    // ==========================================
    // ALL AVAILABLE TIME SLOTS
    // ==========================================

    const allSlots = [
        {
            value: "9-10",
            text: "9:00 AM to 10:00 AM"
        },
        {
            value: "10-11",
            text: "10:00 AM to 11:00 AM"
        },
        {
            value: "11-12",
            text: "11:00 AM to 12:00 PM"
        },
        {
            value: "12-1",
            text: "12:00 PM to 1:00 PM"
        },
        {
            value: "1-2",
            text: "1:00 PM to 2:00 PM"
        },
        {
            value: "2-3",
            text: "2:00 PM to 3:00 PM"
        },
        {
            value: "3-4",
            text: "3:00 PM to 4:00 PM"
        },
        {
            value: "4-5",
            text: "4:00 PM to 5:00 PM"
        }
    ];


    // ==========================================
    // DATE CHANGE
    // ==========================================

    appointmentDate.addEventListener("change", function () {

         const selectedDate = this.value;

        if (!selectedDate) {

            resetSlots();

            return;
        }

        const doctorMobile = sessionStorage.getItem("doctorMobile");
         if (!doctorMobile) {
                console.error("Doctor mobile number not found in sessionStorage");
                alert("Unable to fetch doctor details. Please try again.");
                return;
            }
        
         const data= {
                doctorMobile: doctorMobile,
                appointmentDate: selectedDate
            };


       


        loadAvailableSlots(data);

    });


    // ==========================================
    // LOAD AVAILABLE SLOTS
    // ==========================================



    async function loadAvailableSlots(data) {

         try {

            const response = await fetch("/timeslots/get",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(data)
                }

            );

            if (!response.ok) {

                console.error("Failed to fetch available slots", error);  
            }

            const bookedSlots = await response.json();


            console.log(bookedSlots);

            if (bookedSlots.length === 0) {
                allSlots.forEach(slot => {

                        const option =
                            document.createElement("option");

                        option.value =
                            slot.value;

                        option.textContent =
                            slot.text;

                        timeSlot.appendChild(option);

                });
            }else{

            allSlots.forEach(slot => {

                console.log("Current slot:", slot);
                console.log("Current slot value:", slot.value);


                if (!bookedSlots.includes(slot.value)) {

                        const option =
                            document.createElement("option");

                        option.value =
                            slot.value;

                        option.textContent =
                            slot.text;

                        timeSlot.appendChild(option);

                }
            });

        }

           

        } catch (error) {

            console.error(
                "Error fetching doctor details:",
                error.message
            );

            alert(error.message || "Unable to fetch doctor details");

            return; 
        }

    }




    // ==========================================
    // PROCEED TO PAYMENT
    // ==========================================

    proceedPayment.addEventListener("click", function () {

        const patientName =
            document.getElementById("patientName").value.trim();
        const mobileNumber =
            document.getElementById("mobileNumber").value.trim();
        const age =
            document.getElementById("age").value;
        const gender =
            document.getElementById("gender").value;
        const reasonForVisit =
            document.getElementById("reasonForVisit").value.trim();
        const appointmentDate =
            document.getElementById("appointmentDate").value;
        const selectedSlot =
            document.getElementById("TimeSlot").value;
        const consultationFee =
            document.getElementById("consultationFee").textContent.replace("₹", "");
        const platformFee = 10;
        

        sessionStorage.setItem("patientName", patientName);
        sessionStorage.setItem("mobileNumber", mobileNumber);
        sessionStorage.setItem("age", age);
        sessionStorage.setItem("gender", gender);
        sessionStorage.setItem("reasonForVisit", reasonForVisit);
        sessionStorage.setItem("appointmentDate", appointmentDate);
        sessionStorage.setItem("selectedTimeSlot", selectedSlot);
        sessionStorage.setItem("consultationFee", consultationFee);
        sessionStorage.setItem("platformFee", platformFee);

        window.location.href = "/user/payment";

    });

});


    /*------ user A slot selection  ------*/

    