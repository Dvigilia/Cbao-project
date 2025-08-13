import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";

// Reuse your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyA_fcBYUgy8E7u6j-zp_wbaRzH3TBQZ04w",
  authDomain: "program-of-work-stage.firebaseapp.com",
  databaseURL: "https://program-of-work-stage-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "program-of-work-stage",
  storageBucket: "program-of-work-stage.firebasestorage.app",
  messagingSenderId: "541617325107",
  appId: "1:541617325107:web:213eb242c362f2c53a8f46",
  measurementId: "G-T7ZSK7H59S"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Check auth state
onAuthStateChanged(auth, async (user) => {
  if (user) {
    const uid = user.uid;

    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();

      // Fill in HTML elements
      document.getElementById("employee-name").textContent = `${data.firstName} ${data.lastName}`;
      document.getElementById("employee-id").textContent = data.employeeId;
      document.getElementById("employee-email").textContent = data.email;
    } else {
      console.error("No user data found");
    }
  } else {
    // Redirect to login if not signed in
    window.location.href = "/Auth&Firebase/LoginSignup.html";
  }
});
