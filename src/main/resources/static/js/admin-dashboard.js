document.addEventListener("DOMContentLoaded", loadPendingDoctors);

async function loadPendingDoctors() {
    const container = document.getElementById("doctorContainer");
    const emptyMessage = document.getElementById("noDoctors");
    const count = document.getElementById("applicationCount");

    try {
        const response = await fetch("/admin/pending-doctors");

        if (response.status === 401) {
            window.location.href = "/admin/login";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load doctor applications");
        }

        const doctors = await response.json();
        count.textContent = doctors.length;
        container.innerHTML = "";
        emptyMessage.hidden = doctors.length !== 0;

        doctors.forEach(doctor => container.appendChild(createDoctorCard(doctor)));
    } catch (error) {
        console.error("Error loading applications:", error);
        container.innerHTML = '<p class="error-message">Unable to load doctor applications.</p>';
    }
}

function createDoctorCard(doctor) {
    const card = document.createElement("article");
    card.className = "doctor-card";

    const specializations = Array.isArray(doctor.specializations)
        ? doctor.specializations.join(", ")
        : (doctor.specializations || "Not Available");

    card.innerHTML = `
        <div class="doctor-card-header">
            <h3>Dr. ${escapeHtml(doctor.name || "Not Available")}</h3>
            <span class="pending-badge">Pending Verification</span>
        </div>

        <div class="doctor-info-grid">
            ${field("Mobile", doctor.mobile)}
            ${field("Email", doctor.email)}
            ${field("License", doctor.license)}
            ${field("Experience", doctor.experience)}
            ${field("Qualification", doctor.qualification)}
            ${field("Specializations", specializations)}
            ${field("Clinic Name", doctor.clinicName)}
            ${field("Clinic Address", doctor.clinicAddress)}
            ${field("State", doctor.state)}
            ${field("Gender", doctor.gender)}
            ${field("District", doctor.district)}
            ${field("City", doctor.city)}
            ${field("Pincode", doctor.pincode)}
        </div>

        <div class="card-actions">
            <button class="approve-btn">Approve Doctor</button>
        </div>
    `;

    card.querySelector(".approve-btn").addEventListener("click", () => approveDoctor(doctor.id, card));
    return card;
}

function field(label, value) {
    return `<div class="doctor-field"><span>${label}</span><strong>${escapeHtml(value ?? "Not Available")}</strong></div>`;
}

async function approveDoctor(doctorId, card) {
    const button = card.querySelector(".approve-btn");

    if (!confirm("Approve this doctor? The doctor will become visible to users and can log in.")) {
        return;
    }

    button.disabled = true;
    button.textContent = "Approving...";

    try {
        const response = await fetch(`/admin/approve-doctor/${encodeURIComponent(doctorId)}`, {
            method: "POST"
        });

        if (response.status === 401) {
            window.location.href = "/admin/login";
            return;
        }

        const message = await response.text();

        if (!response.ok) {
            throw new Error(message || "Approval failed.");
        }

        alert(message || "Doctor approved successfully.");
        card.remove();

        const count = document.getElementById("applicationCount");
        const remaining = document.querySelectorAll(".doctor-card").length;
        count.textContent = remaining;
        document.getElementById("noDoctors").hidden = remaining !== 0;
    } catch (error) {
        console.error("Approval error:", error);
        alert(error.message || "Unable to approve doctor.");
        button.disabled = false;
        button.textContent = "Approve Doctor";
    }
}

function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = String(value);
    return div.innerHTML;
}

document.getElementById("logoutButton")?.addEventListener("click", async () => {
    try {
        await fetch("/admin/logout", { method: "POST" });
    } finally {
        window.location.href = "/admin/login";
    }
});
