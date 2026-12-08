document.addEventListener("DOMContentLoaded", () => {

    // =====================================================
    // LOAD PAYMENT SUMMARY
    // =====================================================

    document.getElementById("doctorName").textContent =
        sessionStorage.getItem("doctorName") || "";

    document.getElementById("doctorSpecialization").textContent =
        sessionStorage.getItem("specialization") || "";

    document.getElementById("appointmentDate").textContent =
        sessionStorage.getItem("appointmentDate") || "";


    // =====================================================
    // FORMAT TIME SLOT
    // =====================================================

    let selectedTimeSlot =
        sessionStorage.getItem("selectedTimeSlot") || "";

    let [start, end] =
        selectedTimeSlot.split("-").map(Number);


    if (start >= 1 && start <= 4) {

        selectedTimeSlot =
            `${start}PM-${end}PM`;

    } else {

        if (end === 12) {

            selectedTimeSlot =
                `${start}AM-${end}PM`;

        } else {

            selectedTimeSlot =
                `${start}AM-${end}AM`;

        }

    }


    document.getElementById("timeSlot").textContent =
        selectedTimeSlot;


    // =====================================================
    // PAYMENT FEES
    // =====================================================

    const consultationFee =
        parseFloat(
            sessionStorage.getItem("consultationFee") || 0
        );

    const platformFee =
        parseFloat(
            sessionStorage.getItem("platformFee") || 0
        );


    document.getElementById("consultationFee").textContent =
        "₹" + consultationFee;

    document.getElementById("platformFee").textContent =
        "₹" + platformFee;


    // =====================================================
    // TOTAL AMOUNT
    // =====================================================

    const totalAmount =
        consultationFee + platformFee;


    document.getElementById("totalAmount").textContent =
        "₹" + totalAmount;


    // =====================================================
    // CARD NUMBER FORMATTING
    // =====================================================

    const cardNumber =
        document.getElementById("cardNumber");

    if (cardNumber) {

        cardNumber.addEventListener("input", function () {

            // Remove anything except numbers
            let value =
                this.value.replace(/\D/g, "");

            // Maximum 16 digits
            value =
                value.substring(0, 16);

            // Add space after every 4 digits
            value =
                value.replace(/(.{4})/g, "$1 ");

            this.value =
                value.trim();

        });

    }


    // =====================================================
    // VALID DATE FORMATTING
    // =====================================================

    const validDate =
        document.getElementById("validDate");

    if (validDate) {

        validDate.addEventListener("input", function () {

            // Remove non-numbers
            let value =
                this.value.replace(/\D/g, "");

            // Maximum 4 digits
            value =
                value.substring(0, 4);


            // Add / after MM
            if (value.length >= 3) {

                value =
                    value.substring(0, 2)
                    + "/"
                    + value.substring(2);

            }


            this.value =
                value;

        });

    }


    // =====================================================
    // CVV FORMATTING
    // =====================================================

    const cvv =
        document.getElementById("cvv");

    if (cvv) {

        cvv.addEventListener("input", function () {

            this.value =
                this.value
                    .replace(/\D/g, "")
                    .substring(0, 3);

        });

    }

});


// =========================================================
// PROCESS PAYMENT
// =========================================================

async function processPayment(event) {

    // Prevent form submission if event exists
    if (event) {

        event.preventDefault();

    }


    // =====================================================
    // GET SELECTED PAYMENT METHOD
    // =====================================================

    const selectedMethod =
        document.querySelector(
            "input[name='paymentMethod']:checked"
        );


    console.log(
        "Selected Payment Method:",
        selectedMethod
            ? selectedMethod.value
            : "None"
    );


    // =====================================================
    // CHECK PAYMENT METHOD
    // =====================================================

    if (!selectedMethod) {

        alert(
            "Please select a payment method."
        );

        return;

    }


    // =====================================================
    // DEBIT CARD
    // =====================================================

    if (selectedMethod.value === "Card") {

        openCardPayment();

        return;

    }


    // =====================================================
    // OTHER PAYMENT METHODS
    // =====================================================

    if (selectedMethod.value === "Wallet") {

        alert(
            "Wallet payment is not implemented yet."
        );

        return;

    }


}


// =========================================================
// OPEN CARD PAYMENT POPUP
// =========================================================

function openCardPayment() {

    const modal =
        document.getElementById("cardPaymentModal");


    if (!modal) {

        console.error(
            "cardPaymentModal not found."
        );

        return;

    }


    modal.style.display = "flex";


    // Clear previous error

    const cardError =
        document.getElementById("cardError");

    if (cardError) {

        cardError.textContent = "";

    }


    // Focus card number

    const cardNumber =
        document.getElementById("cardNumber");

    if (cardNumber) {

        setTimeout(() => {

            cardNumber.focus();

        }, 100);

    }

}


// =========================================================
// CLOSE CARD PAYMENT POPUP
// =========================================================

function closeCardPayment() {

    const modal =
        document.getElementById("cardPaymentModal");


    if (modal) {

        modal.style.display = "none";

    }

}


// =========================================================
// CARD PAYMENT COMPLETED
// =========================================================

async function paymentCompleted() {

    const cardNumber =
        document
            .getElementById("cardNumber")
            .value
            .replace(/\s/g, "");


    const validDate =
        document
            .getElementById("validDate")
            .value;


    const cvv =
        document
            .getElementById("cvv")
            .value;


    const cardError =
        document.getElementById("cardError");


    // Clear previous error

    cardError.textContent = "";


    // =====================================================
    // VALIDATE CARD NUMBER
    // =====================================================

    if (!/^\d{16}$/.test(cardNumber)) {

        cardError.textContent =
            "Please enter a valid 16-digit card number.";

        return;

    }


    // =====================================================
    // VALIDATE VALID DATE FORMAT
    // =====================================================

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(validDate)) {

        cardError.textContent =
            "Please enter a valid date in MM/YY format.";

        return;

    }


    // =====================================================
    // CHECK EXPIRY DATE
    // =====================================================

    const [month, year] =
        validDate.split("/").map(Number);


    const currentDate =
        new Date();


    const currentMonth =
        currentDate.getMonth() + 1;


    const currentYear =
        currentDate.getFullYear() % 100;


    if (
        year < currentYear ||
        (
            year === currentYear &&
            month < currentMonth
        )
    ) {

        cardError.textContent =
            "Card expiry date has passed.";

        return;

    }


    // =====================================================
    // VALIDATE CVV
    // =====================================================

    if (!/^\d{3}$/.test(cvv)) {

        cardError.textContent =
            "Please enter a valid 3-digit CVV.";

        return;

    }


    // =====================================================
    // CARD DETAILS VALID
    // =====================================================

    console.log(
        "Card details validated successfully."
    );


    // IMPORTANT:
    // Do NOT store card number or CVV
    // in sessionStorage or send them
    // to your Spring Boot backend.


    // Close popup

    closeCardPayment();


    // Continue booking

    await saveBooking();

}


// =========================================================
// SAVE BOOKING
// =========================================================

async function saveBooking() {

    // =====================================================
    // GET DATA FROM SESSION STORAGE
    // =====================================================

    const patientName =
        sessionStorage.getItem("patientName") || "";


    const patientMobile =
        sessionStorage.getItem("mobileNumber") || "";


    const patientAge =
        sessionStorage.getItem("age") || "";


    const patientGender =
        sessionStorage.getItem("gender") || "";


    const patientDescription =
        sessionStorage.getItem("reasonForVisit") || "";


    const appointmentDate =
        sessionStorage.getItem("appointmentDate") || "";


    const selectedTimeSlot =
        sessionStorage.getItem("selectedTimeSlot") || "";


    const consultationFee =
        sessionStorage.getItem("consultationFee") || "";


    const platformFee =
        sessionStorage.getItem("platformFee") || "0";


    const doctorMobile =
        sessionStorage.getItem("doctorMobile") || "";


    const doctorName =
        sessionStorage.getItem("doctorName") || "";


    const specialization =
        sessionStorage.getItem("specialization") || "";


    const doctorEmail =
        sessionStorage.getItem("doctorEmail") || "";


    const doctorQualification =
        sessionStorage.getItem("doctorQualification") || "";


    const doctorExperience =
        sessionStorage.getItem("doctorExperience") || "";


    const status =
        "Pending";


    // =====================================================
    // BOOKING DATA
    // =====================================================

    const data = {

        patientName: patientName,

        patientMobile: patientMobile,

        patientAge: patientAge,

        patientGender: patientGender,

        patientDescription: patientDescription,

        appointmentDate: appointmentDate,

        selectedTimeSlot: selectedTimeSlot,

        consultationFee: consultationFee,

        doctorMobile: doctorMobile,

        doctorName: doctorName,

        specialization: specialization,

        doctorEmail: doctorEmail,

        doctorQualification: doctorQualification,

        doctorExperience: doctorExperience,

        status: status,

        platformFee: platformFee

    };


    // =====================================================
    // TIME SLOT DATA
    // =====================================================

    const timeSlots = {

        doctorMobile: doctorMobile,

        appointmentDate: appointmentDate,

        bookedSlots: [
            selectedTimeSlot
        ]

    };


    console.log(
        "Booking Data:",
        data
    );


    console.log(
        "Time Slot Data:",
        timeSlots
    );


    // =====================================================
    // SAVE BOOKING
    // =====================================================

    try {

        const response =
            await fetch(
                "/user/bookingDetails",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(data)
                }
            );


        if (!response.ok) {

            throw new Error(
                "Failed to save booking."
            );

        }


        // =================================================
        // SAVE BOOKED TIME SLOT
        // =================================================

        const slotResponse =
            await fetch(
                "/timeslots/add",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(timeSlots)
                }
            );


        if (!slotResponse.ok) {

            throw new Error(
                "Failed to save time slot."
            );

        }


        // =================================================
        // BOOKING SUCCESS
        // =================================================

        console.log(
            "Booking completed successfully."
        );


        window.location.href =
            "/user/appointmentSuccess";


    } catch (error) {

        console.error(
            "Booking Error:",
            error
        );


        alert(
            "Unable to complete the booking. Please try again."
        );

    }

}