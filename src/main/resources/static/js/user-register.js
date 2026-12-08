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

    function getUserData() {
        const name = document.getElementById("name").value.trim();
        const mobileNumber = document.getElementById("mobileNumber").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (!name || !mobileNumber || !password || !confirmPassword) {
            alert("Please fill all fields.");
            return null;
        }

        if (!/^\d{10}$/.test(mobileNumber)) {
            alert("Please enter a valid 10-digit mobile number.");
            return null;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return null;
        }

        return {
            name,
            mobileNumber,
            email: null,
            gender: null,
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

        const user = getUserData();
        if (!user) return;

        const registerButton = registerForm.querySelector(".primary-btn");
        registerButton.disabled = true;
        registerButton.textContent = "Sending OTP...";

        try {
            const response = await fetch("/user/register/send-otp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(user)
            });

            const message = await response.text();

            if (!response.ok) {
                alert(message || "Unable to send OTP.");
                return;
            }

            openOtpModal(user.mobileNumber);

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
            const response = await fetch("/user/register/verify-otp", {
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

            alert("Mobile number verified. User registration completed.");
            window.location.href = "/user/login";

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
            const response = await fetch("/user/register/resend-otp", {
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
