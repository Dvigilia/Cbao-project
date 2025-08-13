import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA_fcBYUgy8E7u6j-zp_wbaRzH3TBQZ04w",
  authDomain: "program-of-work-stage.firebaseapp.com",
  projectId: "program-of-work-stage",
  storageBucket: "program-of-work-stage.appspot.com",
  messagingSenderId: "541617325107",
  appId: "1:541617325107:web:213eb242c362f2c53a8f46"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

document.addEventListener("DOMContentLoaded", () => {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      alert("You must be logged in.");
      return;
    }

    const currentUid = user.uid;
    const tableBody = document.querySelector("#reportsTable tbody");
    tableBody.innerHTML = "";

    const incompleteSnapshot = await getDocs(collection(db, "onGoingProjects"));

    incompleteSnapshot.forEach((docSnap) => {
      const data = docSnap.data();

      const row = document.createElement("tr");
      const canEdit = data.createdBy === currentUid && data.status === "ongoing";

      row.innerHTML = `
        <td>${docSnap.id}</td>
        <td>${data.projectTitle || "N/A"}</td>
        <td>${data.location || "N/A"}</td>
        <td>${data.inCharge || "N/A"}</td>
        <td>${data.sourceOfFunds || "N/A"}</td>
        <td>${data.abc || "N/A"}</td>
        <td>${data.dateAssigned || "N/A"}</td>
        <td>${data.adjustedAssignedDate || "N/A"}</td>
        <td>${data.targetCompletionDate || "N/A"}</td>
        <td>${data.initialSubmissionDate || "N/A"}</td>
        <td>${data.initialReturnDate || "N/A"}</td>
        <td>${data.revisedSubmissionDate || "N/A"}</td>
        <td>${data.revisedReturnDate || "N/A"}</td>
        <td>${data.additionalRevisedSubmissionDate || "N/A"}</td>
        <td>${data.additionalRevisedReturnDate || "N/A"}</td>
        <td>${data.finalSubmissionDate || "N/A"}</td>
        <td>${data.finalReturnDate || "N/A"}</td>
        <td>${data.actualApprovalDate || "N/A"}</td>
        <td>${data.typeCategory || "N/A"}</td>
        <td>${data.status || "N/A"}</td>
        <td>${data.remarks || "N/A"}</td>
        <td>${data.cabinetNumber || "N/A"}</td>
        <td>${data.drawerNumber || "N/A"}</td>
        <td>${data.folderCode || "N/A"}</td>
        <td>${data.Status || "N/A"}</td>
        <td>${data.powDurationDays || "N/A"}</td>
        <td>${data.PowRemainingDays || "N/A"}</td>
        <td>${data.powElapsedDays || "N/A"}</td>
        <td>${data.powOverdueDays || "N/A"}</td>
        <td>${data.initialDurationDays || "N/A"}</td>
        <td>${data.revisedDurationDays || "N/A"}</td>
        <td>${data.addtionalRevisedDurationDays || "N/A"}</td>
        <td>${data.finalSubmissionDurationDays || "N/A"}</td>
        <td>${data.approvalProcessDuration || "N/A"}</td>
        <td>${data.powProcessesActualDuration || "N/A"}</td>
        <td>${data.newDate || "N/A"}</td>
        <td>${data.reflectTok11 || "N/A"}</td>
        <td>${data.powWorkProgress || "N/A"}</td>
        <td>
          ${canEdit ? `
            <button class="update-btn" data-id="${docSnap.id}">
              <i class="fa fa-edit"></i> Update
            </button>
          ` : ''}
          <button class="print-btn" data-id="${docSnap.id}">
            <i class="fa fa-print"></i> Print
          </button>
        </td>
      `;

      tableBody.appendChild(row);
    });
    
    // Re-attach listeners after rendering
    document.querySelectorAll(".update-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.getAttribute("data-id");
        window.location.href = `/HTML/Ongoing-form.html?id=${id}`;
      });
    });

    document.querySelectorAll(".print-btn").forEach((button) => {
      button.addEventListener("click", async () => {
        const id = button.getAttribute("data-id");
        const docSnap = incompleteSnapshot.docs.find((doc) => doc.id === id);
        if (!docSnap) return;
        const data = docSnap.data();

        const printWindow = window.open("", "_blank");
        printWindow.document.write(`<!DOCTYPE html>
          <html>
            <head><title>${data.projectTitle || "N/A"} #${id}</title>
              <style>
              body { font-family: Arial; padding: 20px; background: #fff; }
              h1 { text-align: center; margin-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; }
              th, td { padding: 10px; border: 1px solid #ddd; vertical-align: top; }
              th { background: #f7f7f7; width: 35%; text-align: left; }
              .header-container { display: flex; align-items: center; justify-content: flex-start; gap: 20px; margin-bottom: 20px; }
              .document-logo img { width: 80px; height: auto; }
              .document-title h1 { font-size: 24px; margin: 0; padding: 0; }
            </style>
            </head>
            <body>
              <div class="header container">
                <div class="document-logo">
                  <img src="/Img/CBAO logo.jpg" alt="logo here" />
                </div>
                <div class="document-title">
                  <h1>Ongoing Project</h1>
                </div>
              </div>
              <table>
                <tr><th>Project Title</th><td>${data.projectTitle || "N/A"}</td></tr>
                <tr><th>Project ID</th><td>${data.projectIdNumber || "N/A"}</td></tr>
                <tr><th>Project Title</th><td>${data.projectTitle || "N/A"}</td></tr>
                <tr><th>Location</th><td>${data.locationBarangayOffice || "N/A"}</td></tr>
                <tr><th>In Charge</th><td>${data.inCharge || "N/A"}</td></tr>
                <tr><th>Source of Funds</th><td>${data.sourceOfFunds || "N/A"}</td></tr>
                <tr><th>ABC</th><td>${data.abc || "N/A"}</td></tr>
                <tr><th>Project Duration</th><td>${data.projectDurationAsPerPow || "N/A"}</td></tr>
                <tr><th>Date Indorsed to BacCity Hall</th><td>${data.dateIndorsedToBacCityHall || "N/A"}</td></tr>
                <tr><th>Date Indorsed to BacBarangay</th><td>${data.dateIndorsedToBacBarangay || "N/A"}</td></tr>
                <tr><th>Date Indorsed to Office</th><td>${data.dateIndorsedToOfficeBarangay || "N/A"}</td></tr>
                <tr><th>Remarks</th><td>${data.remarks || "N/A"}</td></tr>
                <tr><th>Target Completion Date</th><td>${data.targetCompletionDate || "N/A"}</td></tr>
                <tr><th>Feedback Duration</th><td>${data.feedbackDuration || "N/A"}</td></tr>
                <tr><th>NOA Requirements Receive Date</th><td>${data.noaTwgRequirementsReceiveDate || "N/A"}</td></tr>
                <tr><th>NOA Document Date</th><td>${data.noaDocumentDate || "N/A"}</td></tr>
                <tr><th>Project Awarded To</th><td>${data.projectAwardedTo || "N/A"}</td></tr>
                <tr><th>BAC Processes Duration</th><td>${data.bacProcessesDuration || "N/A"}</td></tr>
                <tr><th>Date of Notice to Proceed</th><td>${data.dateOfNoticeToProceed || "N/A"}</td></tr>
                <tr><th>NTP Process Duration</th><td>${data.ntpProcessesDuration || "N/A"}</td></tr>
                <tr><th>Start Date</th><td>${data.startDate || "N/A"}</td></tr>
                <tr><th>End Date</th><td>${data.endDate || "N/A"}</td></tr>
                <tr><th>Cabinet Number</th><td>${data.cabinetNumber || "N/A"}</td></tr>
                <tr><th>Drawer Number</th><td>${data.drawerNumber || "N/A"}</td></tr>
                <tr><th>Folder Code</th><td>${data.folderCode || "N/A"}</td></tr>
                <tr><th>Duration</th><td>${data.powDurationDays || "N/A"}</td></tr>
                <tr><th>Remaining Days</th><td>${data.PowRemainingDays || "N/A"}</td></tr>
                <tr><th>Elapsed Days</th><td>${data.powElapsedDays || "N/A"}</td></tr>
                <tr><th>Overdue Days</th><td>${data.powOverdueDays || "N/A"}</td></tr>
                <tr><th>Initial Duration</th><td>${data.initialDurationDays || "N/A"}</td></tr>
                <tr><th>Revised Duration Days</th><td>${data.revisedDurationDays || "N/A"}</td></tr>
              </table>
              <script>window.print();</script>
            </body>
          </html>`);
        printWindow.document.close();
      });
    });
  });
});
