/* ---------------------------
   HOSPITAL COMPLAINT SYSTEM
   MAIN JAVASCRIPT FILE
   app.js
---------------------------- */

// Ensure Firebase is loaded
if (typeof firebase === "undefined") {
    console.error("Firebase SDK not loaded!");
}


/* =====================================================
   1. COMPLAINT REGISTRATION (new-complaint.html)
===================================================== */
const submitComplaintBtn = document.getElementById("submitComplaint");

if (submitComplaintBtn) {
    submitComplaintBtn.addEventListener("click", async () => {
        const name = document.getElementById("patientName").value.trim();
        const email = document.getElementById("patientEmail").value.trim();
        const phone = document.getElementById("patientPhone").value.trim();
        const department = document.getElementById("department").value;
        const complaint = document.getElementById("complaintDetails").value.trim();

        if (!name || !email || !phone || !department || !complaint) {
            alert("Please fill all fields.");
            return;
        }

        // Generate Unique Complaint ID
        const complaintID = "CMP-" + Date.now();

        const complaintData = {
            complaintID,
            name,
            email,
            phone,
            department,
            complaint,
            status: "Pending",
            assignedTo: "Not Assigned",
            timestamp: new Date().toISOString()
        };

        try {
            await firebase.database().ref("complaints/" + complaintID).set(complaintData);

            document.getElementById("complaintSuccess").innerHTML =
                `✔ Complaint Registered Successfully!<br>Your Complaint ID is: <b>${complaintID}</b>`;
            document.getElementById("complaintSuccess").style.display = "block";

            // Clear form
            document.getElementById("complaintForm").reset();

        } catch (error) {
            console.error(error);
            alert("Error submitting complaint!");
        }
    });
}



/* =====================================================
   2. CHECK COMPLAINT STATUS (check-status.html)
===================================================== */
const checkStatusBtn = document.getElementById("checkStatusBtn");

if (checkStatusBtn) {
    checkStatusBtn.addEventListener("click", async () => {
        const id = document.getElementById("statusComplaintID").value.trim();

        if (!id) {
            alert("Please enter your Complaint ID");
            return;
        }

        firebase.database().ref("complaints/" + id).once("value", snapshot => {
            if (!snapshot.exists()) {
                document.getElementById("statusResult").innerHTML =
                    "<span style='color:red;'>❌ No complaint found with this ID.</span>";
                return;
            }

            const data = snapshot.val();

            document.getElementById("statusResult").innerHTML = `
                <h3>Complaint Status</h3>
                <p><strong>Name:</strong> ${data.name}</p>
                <p><strong>Department:</strong> ${data.department}</p>
                <p><strong>Status:</strong> ${data.status}</p>
                <p><strong>Assigned To:</strong> ${data.assignedTo}</p>
                <p><strong>Complaint Details:</strong><br>${data.complaint}</p>
            `;
        });
    });
}



/* =====================================================
   3. ADMIN LOGIN (admin-login.html)
===================================================== */
const adminLoginBtn = document.getElementById("adminLoginBtn");

if (adminLoginBtn) {
    adminLoginBtn.addEventListener("click", () => {
        const email = document.getElementById("adminEmail").value.trim();
        const password = document.getElementById("adminPassword").value.trim();

        firebase.auth().signInWithEmailAndPassword(email, password)
            .then(() => {
                window.location.href = "admin-dashboard.html";
            })
            .catch(error => {
                alert("Login Failed: " + error.message);
            });
    });
}



/* =====================================================
   4. ADMIN DASHBOARD (admin-dashboard.html)
===================================================== */
const complaintTable = document.getElementById("complaintTable");

if (complaintTable) {
    firebase.database().ref("complaints").on("value", snapshot => {
        complaintTable.innerHTML = ""; // Clear old rows

        snapshot.forEach(child => {
            const c = child.val();

            const row = `
                <tr>
                    <td>${c.complaintID}</td>
                    <td>${c.name}</td>
                    <td>${c.department}</td>
                    <td>${c.status}</td>
                    <td>${c.assignedTo}</td>

                    <td>
                        <select id="assign-${c.complaintID}">
                            <option value="Not Assigned">Not Assigned</option>
                            <option value="Medical Superintendent">Medical Superintendent</option>
                            <option value="Nursing Officer">Nursing Officer</option>
                            <option value="Ward Incharge">Ward Incharge</option>
                        </select>
                        <button onclick="assignComplaint('${c.complaintID}')">Assign</button>
                    </td>

                    <td>
                        <select id="status-${c.complaintID}">
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                        </select>
                        <button onclick="updateStatus('${c.complaintID}')">Update</button>
                    </td>
                </tr>
            `;

            complaintTable.innerHTML += row;
        });
    });
}



/* =====================================================
   5. FUNCTIONS — Update Complaint Assignment
===================================================== */
function assignComplaint(id) {
    const assignedTo = document.getElementById("assign-" + id).value;

    firebase.database().ref("complaints/" + id).update({
        assignedTo
    });

    alert("Assigned successfully!");
}


/* =====================================================
   6. FUNCTIONS — Update Complaint Status
===================================================== */
function updateStatus(id) {
    const status = document.getElementById("status-" + id).value;

    firebase.database().ref("complaints/" + id).update({
        status
    });

    alert("Status updated successfully!");
}



/* =====================================================
   END OF FILE
===================================================== */
