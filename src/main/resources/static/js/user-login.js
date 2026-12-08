document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const mobileNumber = document.getElementById("mobileNumber").value.trim();
        const password = document.getElementById("password").value.trim();

        if (mobileNumber === "" || password === "") {
            alert("Please enter Mobile Number and Password.");
            return;
        }

         // converting DATA into json
        console.log("Login user:", { mobileNumber, password });
        const requestObject = {
            mobileNumber: mobileNumber,
            password: password,
        };
 
        // Ajax request for Spring boot
        try {
            const response = await fetch("/user/login/check", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestObject)
            });

            console.log("Response from server:", response);

            const message = await response.text();

            if (response.ok) {
                alert(message);
                sessionStorage.setItem("UserMobile",mobileNumber);
                window.location.href = "/user/dashboard";
            } else {
                alert(message);
            }

        } catch (error) {
            console.error("Registration error:", error);
            alert("Something went wrong. Please try again.");
        }

        

    });

});