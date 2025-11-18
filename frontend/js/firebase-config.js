/**
 * Firebase Configuration
 * Replace with your Firebase project credentials
 */

// Your Firebase configuration object
// Get this from Firebase Console → Project Settings → Your Apps → Firebase SDK snippet
const firebaseConfig = {
    apiKey: "YOUR_API_KEY_HERE",
    authDomain: "your-project-id.firebaseapp.com",
    databaseURL: "https://your-project-id-default-rtdb.firebaseio.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef123456"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get a reference to the database service
const database = firebase.database();

// Export for use in other modules
window.firebaseDB = database;

console.log('Firebase initialized successfully');
