document.addEventListener("DOMContentLoaded", async () => {

    const DocMob= sessionStorage.getItem("doctorMobile");
    const totalAppoint=document.getElementById("todayAppointments");
    const totalPatients=document.getElementById("totalPatients");
    const totalEarnings=document.getElementById("totalEarnings");


    
    

    try{

        const reponse=await fetch(`/doctor/gettotalappointment/${encodeURIComponent(DocMob)}`,
            {
                method: "GET"
            }
        );

        if(!reponse.ok){
            console.log("fetching total appointment is failed");
        }

        totalAppoint.textContent=await reponse.text();


        const response2= await fetch(`/doctor/gettotalpatients/${encodeURIComponent(DocMob)}`,
            {
                method: "GET"
            }
        );
        if(!response2.ok){
            console.log("fetching total patient is failed");
        }

        totalPatients.textContent=await response2.text();

        const response3=await fetch(`/doctor/getotalearnings/${encodeURIComponent(DocMob)}`,
                                {
                                    method: "GET"
                                }
                                );
        if(!response3.ok){
            console.log("fetching total Earning is failed");
        }

        totalEarnings.textContent=await response3.text();


        const todayAppointmentList=await fetch(`/doctor/gettodayappointmentlist/${encodeURIComponent(DocMob)}`,
                                    {
                                        method: "GET"
                                    }
    
                                    );
                if(!todayAppointmentList.ok){
                    console.log(todayAppointmentList.status)
                }

                

         const appointmentList= await todayAppointmentList.json();


         console.log(appointmentList);
         const tableBody = document.getElementById("todayAppointmentTableBody");

         appointmentList.forEach(appointment => {

            const row = tableBody.insertRow();

            let time=appointment.selectedTimeSlot;

            let [start, end] = time.split("-").map(Number);
            if (start >= 1 && start <= 4) {

                time = `${start}PM-${end}PM`;

            } else {

                if (end === 12) {
                    time = `${start}AM-${end}PM`;
                } else {
                    console.log("Start:", start, "End:", end);
                    time = `${start}AM-${end}AM`;
                }
            }



            row.insertCell(0).textContent = appointment.patientName;
            row.insertCell(1).textContent = time+" on "+appointment.appointmentDate;
            row.insertCell(2).textContent = appointment.patientDescription;
            row.insertCell(3).textContent = appointment.status;
            const actionCell = row.insertCell(4);

            actionCell.innerHTML = `
                <button class="view-btn"
                    onclick="viewPatient('${appointment.id}')">
                    View Patient
                </button>
            `;
            
         });

    }catch(error){
        console.log(error);
    }

    




})

function viewPatient(appointmentId) {

    sessionStorage.setItem(
        "selectedAppointment",
        appointmentId
    );

    window.location.href =
        "/doctor/patientdetails";

}

async function MarkComplete(appointmentId, button) {

    const tableBody = document.getElementById("todayAppointmentTableBody");

    try {

        const response = await fetch(`/doctor/markcomplete/${encodeURIComponent(appointmentId)}`, {
            method: "POST"
        });

        if (!response.ok) {
            console.log("Failed to mark appointment as complete");
            return;
        } 
         // Get the row containing the clicked button
        const row = button.closest("tr");

        // Status is the 4th column
        const statusCell = row.cells[3];

        // Change status immediately
        statusCell.textContent = "Complete";

        // Optional: disable button
        button.disabled = true;
        button.textContent = "Completed";
        
    } catch (error) {
        console.log("Error marking appointment as complete:", error);
    }


}

//     const doctor = DoctorService.getLoggedInDoctor();


//     document.getElementById("doctorName").textContent =
//         doctor.name;

//     const appointments =
//         await AppointmentService.getAppointmentsByDoctor(
//             doctor.doctorId
//         );

//     loadDashboardStatistics(appointments);

//     loadTodayAppointments(appointments);

//     const logoutButton =
//         document.getElementById("logoutButton");

//     if (logoutButton) {

//         logoutButton.addEventListener("click", () => {

//             DoctorService.logout();

//             window.location.href = "/doctor/login";

//         });

//     }

// });



// function loadDashboardStatistics(appointments) {

//     const today =
//         new Date().toISOString().split("T")[0];

//     const todayAppointments =
//         appointments.filter(a =>
//             a.appointmentDate === today
//         );

//     const upcomingAppointments =
//         appointments.filter(a =>
//             a.status === "Upcoming"
//         );

//     const completedAppointments =
//         appointments.filter(a =>
//             a.status === "Completed"
//         );

//     const uniquePatients =
//         new Set(
//             appointments.map(a => a.userId)
//         );

//     const monthlyEarnings =
//         completedAppointments.reduce(
//             (total, appointment) =>
//                 total + (appointment.consultationFee || 0),
//             0
//         );

//     document.getElementById("todayAppointments").textContent =
//         todayAppointments.length;

//     document.getElementById("totalPatients").textContent =
//         uniquePatients.size;

//     document.getElementById("upcomingAppointments").textContent =
//         upcomingAppointments.length;

//     document.getElementById("monthlyEarnings").textContent =
//         "₹" + monthlyEarnings;

//}



//  function loadTodayAppointments(appointments) {

//     const tbody =
//         document.getElementById("todayAppointmentTableBody");

//     const noAppointments =
//         document.getElementById("noAppointments");

//     tbody.innerHTML = "";

//     const today =
//         new Date().toISOString().split("T")[0];

//     const todayAppointments =
//         appointments.filter(a =>
//             a.appointmentDate === today
//         );

//     if (todayAppointments.length === 0) {

//         noAppointments.style.display = "block";
//         return;

//     }

//     noAppointments.style.display = "none";

//     todayAppointments.forEach(appointment => {

//         let time = "-";

//         if (appointment.selectedSlot) {

//             time =
//                 `${appointment.selectedSlot.startTime}
//                  - ${appointment.selectedSlot.endTime}`;

//         }

//         tbody.innerHTML += `

//             <tr>

//                 <td>${appointment.patientName}</td>

//                 <td>${time}</td>

//                 <td>${appointment.reasonForVisit}</td>

//                 <td>${appointment.status}</td>

//             </tr>

//         `;

//     });


// }
