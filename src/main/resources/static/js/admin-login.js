document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("adminLoginForm");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        try {
            const response = await fetch("/admin/login/check", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });

            const message = await response.text();

            if (response.ok) {
                window.location.href = "/admin/dashboard";
            } else {
                alert(message || "Invalid admin ID or password.");
            }
        } catch (error) {
            console.error("Admin login error:", error);
            alert("Unable to connect to the server.");
        }
    });
});
