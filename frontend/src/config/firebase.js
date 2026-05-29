// Firebase Configuration
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

// Firebase configuration from your backend application.properties
// Web API Key: AIzaSyAeKAKhBCoxnSDMjaC3qAAh5estwLkZvpk
// Project: andrew-ju-project
const firebaseConfig = {
  apiKey: "AIzaSyAeKAKhBCoxnSDMjaC3qAAh5estwLkZvpk",
  authDomain: "andrew-ju-project.firebaseapp.com",
  projectId: "andrew-ju-project",
  // Note: storageBucket, messagingSenderId, and appId are optional for authentication
  // They're only needed if you use Firebase Storage, Cloud Messaging, etc.
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app)
export default app

