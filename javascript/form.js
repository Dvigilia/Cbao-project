import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  setDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA_fcBYUgy8E7u6j-zp_wbaRzH3TBQZ04w",
  authDomain: "program-of-work-stage.firebaseapp.com",
  projectId: "program-of-work-stage",
  storageBucket: "program-of-work-stage.appspot.com",
  messagingSenderId: "541617325107",
  appId: "1:541617325107:web:213eb242c362f2c53a8f46",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 🔢 UID Generator (numbers only)
function generateNumericUID(length = 10) {
  let uid = "";
  for (let i = 0; i < length; i++) {
    uid += Math.floor(Math.random() * 10);
  }
  return uid;
}

document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("form");
  const params = new URLSearchParams(window.location.search);
  const docId = params.get("id");

  // 🎯 Load existing data if editing
  if (docId) {
    let docRef = doc(db, "powRecords", docId);
    let docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      docRef = doc(db, "incompleteRecords", docId);
      docSnap = await getDoc(docRef);
    }

    if (docSnap.exists()) {
      const data = docSnap.data();
      const inputs = form.querySelectorAll("input, textarea, select");

      inputs.forEach((input) => {
        const name = input.getAttribute("name");
        if (name && data[name] !== undefined) {
          input.value = data[name];
        }
      });
    }
  }

  // 🎯 Submit logic
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const inputs = form.querySelectorAll("input, textarea, select");
    const data = {};
    inputs.forEach((input) => {
      const name = input.getAttribute("name");
      if (name) {
        data[name] = input.value.trim();
      }
    });

    const requiredFields = [
      "projectTitle",
      "location",
      "inCharge",
      "sourceOfFunds",
      "appropriation",
      "abc",
      "remarks",
    ];
    const isComplete = requiredFields.every(
      (field) => data[field] && data[field].trim() !== ""
    );

    try {
      if (docId) {
        // 🎯 Updating existing record
        const powRef = doc(db, "powRecords", docId);
        const incompleteRef = doc(db, "incompleteRecords", docId);

        if (isComplete) {
          await setDoc(powRef, data);

          const incompleteSnap = await getDoc(incompleteRef);
          if (incompleteSnap.exists()) {
            await deleteDoc(incompleteRef);
          }

          alert("✅ Record updated and moved to completed list.");
          window.location.href = "/HTML/bidding.html";
        } else {
          await setDoc(incompleteRef, data);
          alert("⚠️ Saved as incomplete record.");
          window.location.href = "/HTML/report.html";
        }
      } else {
        if (isComplete) {
          // ✅ Use sequential ID (e.g. POW-001)
          const counterRef = doc(db, "meta", "powCounter");
          const counterSnap = await getDoc(counterRef);
      
          if (!counterSnap.exists()) {
            alert("❌ Counter document not found.");
            return;
          }
      
          const current = counterSnap.data().current || 0;
          const nextNumber = current + 1;
          const newId = `POW-${nextNumber.toString().padStart(3, "0")}`;
      
          await setDoc(doc(db, "powRecords", newId), {
            ...data,
            uid: newId, // optional: save it inside the document too
          });
      
          // ✅ Update counter
          await updateDoc(counterRef, { current: nextNumber });
      
          alert("✅ Complete record saved successfully.");
          form.reset();
          window.location.href = "/HTML/bidding.html";
      
        } else {
          // ❌ Incomplete form, use numeric ID
          let newId;
          let existingDoc;
      
          do {
            newId = generateNumericUID(10);
            existingDoc = await getDoc(doc(db, "incompleteRecords", newId));
          } while (existingDoc.exists());
      
          await setDoc(doc(db, "incompleteRecords", newId), {
            ...data,
            uid: newId,
          });
      
          alert("⚠️ Some required fields are missing. Saved to incompleteRecords.");
          form.reset();
          window.location.href = "/HTML/report.html";
        }
      }      
    } catch (error) {
      console.error("Error adding/updating document: ", error);
      alert("❌ Failed to submit. Please try again.");
    }
  });
});
