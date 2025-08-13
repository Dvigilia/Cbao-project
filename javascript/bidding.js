import {
  initializeApp
} from "firebase/app";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  deleteDoc
} from "firebase/firestore";
import { BiddingFormulaEngine } from "./formula.js";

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

document.addEventListener("DOMContentLoaded", async () => {
  const tableBody = document.querySelector("#reportsTable tbody");
  tableBody.innerHTML = "";

  try {
    const powSnapshot = await getDocs(collection(db, "powRecords"));

    if (powSnapshot.empty) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="27" class="no-records">
            <i class="fas fa-info-circle"></i> No bidding records found
          </td>
        </tr>`;
      return;
    }

    let counter = 1;
    for (const docSnap of powSnapshot.docs) {
      const data = docSnap.data();

      const computedFields = BiddingFormulaEngine.computeBiddingFields(data);
      Object.assign(data, computedFields);
      await setDoc(doc(db, "powRecords", docSnap.id), data, { merge: true });

      if (data.dateOfNoticeToProceed) {
        await moveToOngoingProjects(docSnap.id, data);
        continue;
      }

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${counter}</td>
        <td>${data.projectIdNumber || "N/A"}</td>
        <td>${data.projectTitle || "N/A"}</td>
        <td>${data.locationBarangayOffice || "N/A"}</td>
        <td>${data.inCharge || "N/A"}</td>
        <td>${data.sourceOfFunds || "N/A"}</td>
        <td>${data.abc || "N/A"}</td>
        <td>${data.projectDurationAsPerPow || "N/A"}</td>
        <td>${data.dateIndorsedToBacCityHall || "N/A"}</td>
        <td>${data.dateIndorsedToBacBarangay || "N/A"}</td>
        <td>${data.dateIndorsedToOfficeBarangay || "N/A"}</td>
        <td>${data.remarks || "N/A"}</td>
        <td>${data.targetCompletionDate || "N/A"}</td>
        <td>${data.feedbackDuration || "N/A"}</td>
        <td>${data.noaTwgRequirementsReceiveDate || "N/A"}</td>
        <td>${data.noaDocumentDate || "N/A"}</td>
        <td>${data.projectAwardedTo || "N/A"}</td>
        <td>${data.bacProcessesDuration || "N/A"}</td>
        <td>${data.dateOfNoticeToProceed || "N/A"}</td>
        <td>${data.ntpProcessesDuration || "N/A"}</td>
        <td>${data.startDate || "N/A"}</td>
        <td>${data.endDate || "N/A"}</td>
        <td>${data.cabinetNumber || "N/A"}</td>
        <td>${data.drawerNumber || "N/A"}</td>
        <td>${data.folderCode || "N/A"}</td>
        <td class="status-cell ${data.projectStagePhaseStatus?.toLowerCase() || ''}">
          ${data.projectStagePhaseStatus || "N/A"}
        </td>
        <td class="action-cell">
          <button class="update-btn" data-id="${docSnap.id}" title="Edit record">
            <i class="fas fa-edit"></i> Update
          </button>
          <button class="print-btn" data-id="${docSnap.id}" title="Print record">
            <i class="fas fa-print"></i> Print
          </button>
        </td>
      `;
      tableBody.appendChild(row);
      counter++;
    }

    // ✅ Add listeners AFTER rows are created
    document.querySelectorAll(".update-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault(); // Prevent default if inside form or link
        const id = btn.getAttribute("data-id");
        console.log("Navigating to:", `bidding-form.html?id=${id}`);
        window.location.href = `bidding-form.html?id=${id}`; // Relative path works better
      });
    });

    document.querySelectorAll(".print-btn").forEach(btn => {
      btn.addEventListener("click", () => printDocument(btn.getAttribute("data-id")));
    });

  } catch (error) {
    console.error("Error loading data:", error);
    tableBody.innerHTML = `
      <tr>
        <td colspan="27" class="error-message">
          <i class="fas fa-exclamation-triangle"></i> Error loading data. Please refresh.
        </td>
      </tr>`;
  }
});

async function moveToOngoingProjects(docId, projectData) {
  try {
    await setDoc(doc(db, "onGoingProjects", docId), projectData);
    console.log(`Project ${docId} moved to ongoing projects`);
  } catch (error) {
    console.error("Error moving project to ongoing:", error);
  }
}

// In bidding.js, replace the printDocument function with this:

async function printDocument(id) {
  try {
    let docRef = doc(db, "powRecords", id);
    let docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      docRef = doc(db, "onGoingProjects", id);
      docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        alert("Document not found");
        return;
      }
    }

    const data = docSnap.data();
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`<!DOCTYPE html>
      <html>
        <head>
          <title>${data.projectTitle || "N/A"} #${id}</title>
          <style>
            body { font-family: Arial; padding: 20px; background: #fff; }
            h1 { text-align: center; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 10px; border: 1px solid #ddd; vertical-align: top; }
            th { background: #f7f7f7; width: 35%; text-align: left; }
            .header-container { 
              display: flex; 
              align-items: center; 
              justify-content: flex-start; 
              gap: 20px; 
              margin-bottom: 20px; 
            }
            .document-logo img { width: 80px; height: auto; }
            .document-title h1 { font-size: 24px; margin: 0; padding: 0; }
          </style>
        </head>
        <body>
          <div class="header-container">
            <div class="document-logo">
              <img src="/Img/CBAO logo.jpg" alt="logo here" />
            </div>
            <div class="document-title">
              <h1>Bidding Record</h1>
            </div>
          </div>
          <table>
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
            <tr><th>Project Phase Status</th><td>${data.projectStagePhaseStatus || "N/A"}</td></tr>
          </table>
          <script>window.print();</script>
        </body>
      </html>`);
    printWindow.document.close();
  } catch (error) {
    console.error("Printing error:", error);
    alert("Error generating print preview");
  }
}
