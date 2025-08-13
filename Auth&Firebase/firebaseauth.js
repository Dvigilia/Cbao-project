// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
import { getFirestore, setDoc, doc } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";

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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function showMessage(message, divId) {
  const messageDiv = document.getElementById(divId);
  messageDiv.style.display = "block";
  messageDiv.innerHTML = message;
  messageDiv.style.opacity = 1;
  setTimeout(() => {
    messageDiv.style.opacity = 0;
  }, 5000);
}

const signUp = document.getElementById('submitSignUp');
signUp.addEventListener('click', (event) => {
  event.preventDefault();
  const email = document.getElementById('rEmail').value;
  const password = document.getElementById('rPassword').value;
  const firstName = document.getElementById('fName').value;
  const lastName = document.getElementById('lName').value;
  const employeeId = document.getElementById('employeeId').value;

  createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      const user = userCredential.user;
      const userData = {
        email,
        firstName,
        lastName,
        employeeId,
        createdAt: Date.now()
      };

      setDoc(doc(db, "users", user.uid), userData)
        .then(() => {
          showMessage('Account Created Successfully', 'signUpMessage');
          window.location.href = 'dashboard.html';
        })
        .catch((error) => {
          console.error("Error writing document", error);
        });
    })
    .catch((error) => {
      const errorCode = error.code;
      if (errorCode === 'auth/email-already-in-use') {
        showMessage('Email Address Already Exists !!!', 'signUpMessage');
      } else {
        showMessage('Unable to create User', 'signUpMessage');
      }
    });
});

const signIn = document.getElementById('submitSignIn');
signIn.addEventListener('click', (event) => {
  event.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      showMessage('Login is successful', 'signInMessage');
      const user = userCredential.user;

      // Optional: store UID if needed elsewhere
      localStorage.setItem('loggedInUserId', user.uid);

      // Redirect to dashboard
      window.location.href = 'dashboard.html';
    })
    .catch((error) => {
      const errorCode = error.code;
      if (errorCode === 'auth/invalid-credential') {
        showMessage('Incorrect Email or Password', 'signInMessage');
      } else {
        showMessage('Account does not Exist', 'signInMessage');
      }
    });
});

// Maintain session even after refresh (optional)
onAuthStateChanged(auth, (user) => {
  if (!user && window.location.pathname.includes("ongoing.html")) {
    window.location.href = "/Auth&Firebase/LoginSignup.html";
  }
});
