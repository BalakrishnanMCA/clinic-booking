document.addEventListener("DOMContentLoaded", () => {

    const registerForm = document.getElementById("registerForm");
    const otpModal = document.getElementById("otpModal");
    const closeOtpModal = document.getElementById("closeOtpModal");
    const verifyOtpButton = document.getElementById("verifyOtpButton");
    const resendOtpButton = document.getElementById("resendOtpButton");
    const resendTimer = document.getElementById("resendTimer");
    const otpError = document.getElementById("otpError");
    const otpMessage = document.getElementById("otpMessage");
    const otpInputs = Array.from(document.querySelectorAll(".otp-digit"));

    let resendInterval = null;

    function getDoctorData() {
        const name = document.getElementById("name").value.trim();
        const mobile = document.getElementById("mobile").value.trim();
        const email = document.getElementById("email").value.trim();
        const license = document.getElementById("license").value.trim();
        const experience = document.getElementById("experience").value;
        const qualification = document.getElementById("qualification").value;

        const specializationElements =
            document.querySelectorAll('input[name="specialization"]:checked');

        const specializations = Array.from(specializationElements)
            .map(element => element.value);

        if (specializations.length === 0) {
            alert("Please select at least one specialization.");
            return null;
        }

        if (specializations.length > 4) {
            alert("You can select maximum 4 specializations.");
            return null;
        }

        const clinicName = document.getElementById("clinicName").value.trim();
        const clinicAddress = document.getElementById("clinicAddress").value.trim();
        const state = document.getElementById("state").value;
        const district = document.getElementById("district").value;
        const city = document.getElementById("city").value.trim();
        const pincode = document.getElementById("pincode").value;
        const consultationFee = document.getElementById("consultationFee").value;
        const mapsLink = document.getElementById("mapsLink").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (!/^\d{10}$/.test(mobile)) {
            alert("Please enter a valid 10-digit mobile number.");
            return null;
        }

        if (password !== confirmPassword) {
            alert("Password and Confirm Password do not match.");
            return null;
        }

        if (!name || !email || !license || !experience || !qualification ||
            !clinicName || !clinicAddress || !state || !district || !city ||
            !pincode || !consultationFee || !password) {
            alert("Please fill all required fields.");
            return null;
        }

        return {
            name,
            mobile,
            email,
            license,
            experience: Number(experience),
            qualification,
            specializations,
            clinicName,
            clinicAddress,
            state,
            district,
            city,
            pincode: Number(pincode),
            consultationFee: Number(consultationFee),
            mapsLink,
            password
        };
    }

    function openOtpModal(mobile) {
        otpModal.hidden = false;
        otpError.textContent = "";
        otpMessage.textContent =
            `We sent a 6-digit OTP to ******${mobile.slice(-4)}.`;
        otpInputs.forEach(input => input.value = "");
        otpInputs[0].focus();
        startResendTimer(30);
    }

    function closeModal() {
        otpModal.hidden = true;
        clearInterval(resendInterval);
    }

    function startResendTimer(seconds) {
        clearInterval(resendInterval);
        let remaining = seconds;
        resendOtpButton.disabled = true;
        resendTimer.textContent = `(${remaining}s)`;

        resendInterval = setInterval(() => {
            remaining--;

            if (remaining <= 0) {
                clearInterval(resendInterval);
                resendOtpButton.disabled = false;
                resendTimer.textContent = "";
                return;
            }

            resendTimer.textContent = `(${remaining}s)`;
        }, 1000);
    }

    function getOtp() {
        return otpInputs.map(input => input.value).join("");
    }

    otpInputs.forEach((input, index) => {
        input.addEventListener("input", () => {
            input.value = input.value.replace(/\D/g, "").slice(0, 1);

            if (input.value && index < otpInputs.length - 1) {
                otpInputs[index + 1].focus();
            }
        });

        input.addEventListener("keydown", event => {
            if (event.key === "Backspace" && !input.value && index > 0) {
                otpInputs[index - 1].focus();
            }
        });

        input.addEventListener("paste", event => {
            event.preventDefault();

            const pasted = (event.clipboardData.getData("text") || "")
                .replace(/\D/g, "")
                .slice(0, otpInputs.length);

            pasted.split("").forEach((digit, i) => {
                otpInputs[i].value = digit;
            });

            otpInputs[Math.min(pasted.length, otpInputs.length - 1)].focus();
        });
    });

    registerForm.addEventListener("submit", async event => {
        event.preventDefault();

        const doctor = getDoctorData();
        if (!doctor) return;

        const registerButton = registerForm.querySelector(".register-btn");
        registerButton.disabled = true;
        registerButton.textContent = "Sending OTP...";

        try {
            const response = await fetch("/doctor/register/send-otp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(doctor)
            });

            const message = await response.text();

            if (!response.ok) {
                alert(message || "Unable to send OTP.");
                return;
            }

            openOtpModal(doctor.mobile);

        } catch (error) {
            console.error("OTP send error:", error);
            alert("Unable to connect to the server.");
        } finally {
            registerButton.disabled = false;
            registerButton.textContent = "Register";
        }
    });

    verifyOtpButton.addEventListener("click", async () => {
        const otp = getOtp();

        if (!/^\d{6}$/.test(otp)) {
            otpError.textContent = "Please enter the complete 6-digit OTP.";
            return;
        }

        verifyOtpButton.disabled = true;
        verifyOtpButton.textContent = "Verifying...";
        otpError.textContent = "";

        try {
            const response = await fetch("/doctor/register/verify-otp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ otp })
            });

            const message = await response.text();

            if (!response.ok) {
                otpError.textContent = message || "Invalid or expired OTP.";
                return;
            }

            closeModal();

            alert(
                "Mobile number verified successfully.\n\n" +
                "Your doctor registration has been submitted and is waiting for admin approval."
            );

            window.location.href = "/doctor/login";

        } catch (error) {
            console.error("OTP verification error:", error);
            otpError.textContent = "Unable to verify OTP. Please try again.";
        } finally {
            verifyOtpButton.disabled = false;
            verifyOtpButton.textContent = "Verify OTP";
        }
    });

    resendOtpButton.addEventListener("click", async () => {
        resendOtpButton.disabled = true;
        otpError.textContent = "";

        try {
            const response = await fetch("/doctor/register/resend-otp", {
                method: "POST"
            });

            const message = await response.text();

            if (!response.ok) {
                otpError.textContent = message || "Unable to resend OTP.";
                resendOtpButton.disabled = false;
                return;
            }

            otpInputs.forEach(input => input.value = "");
            otpInputs[0].focus();
            otpMessage.textContent = "A new OTP has been sent to your mobile number.";
            startResendTimer(30);

        } catch (error) {
            console.error("Resend OTP error:", error);
            otpError.textContent = "Unable to resend OTP.";
            resendOtpButton.disabled = false;
        }
    });

    closeOtpModal.addEventListener("click", closeModal);

    otpModal.addEventListener("click", event => {
        if (event.target === otpModal) {
            closeModal();
        }
    });
});
