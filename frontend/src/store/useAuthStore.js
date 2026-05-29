import { create } from 'zustand'
import { authAPI } from '../services/api.service'
import { auth } from '../config/firebase'
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth'

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  loading: true, // Start with loading true to check auth state
  error: null,
  
  // Initialize auth state listener
  initializeAuth: () => {
    // Listen to Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Firebase user is signed in
        try {
          // Get fresh Firebase token and display name
          const firebaseToken = await firebaseUser.getIdToken()
          const firebaseDisplayName = firebaseUser.displayName
          
          // Verify with backend and get/refresh JWT
          const response = await authAPI.verifyFirebaseToken(firebaseToken)
          
          if (response && response.token) {
            // Use Firebase displayName as fallback if backend name is missing or "Unknown"
            const userName = response.name && response.name !== 'Unknown'
              ? response.name
              : (firebaseDisplayName || response.email.split('@')[0] || 'User')
            
            // Store tokens
            localStorage.setItem('token', response.token)
            // Note: verifyFirebaseToken doesn't return refreshToken, 
            // but we keep existing refreshToken if available
            if (response.refreshToken) {
              localStorage.setItem('refreshToken', response.refreshToken)
            }
            // If we have a stored refreshToken, keep it
            const existingRefreshToken = localStorage.getItem('refreshToken')
            if (!existingRefreshToken && response.refreshToken) {
              localStorage.setItem('refreshToken', response.refreshToken)
            }
            
            localStorage.setItem('user', JSON.stringify({
              id: response.userId,
              email: response.email,
              name: userName
            }))
            
            set({
              user: {
                id: response.userId,
                email: response.email,
                name: userName
              },
              token: response.token,
              isAuthenticated: true,
              loading: false
            })
          } else {
            // No valid response, clear auth
            get().clearAuth()
          }
        } catch (error) {
          console.error('Failed to restore session:', error)
          // If backend is temporarily down, try to use stored token
          // This allows the app to work even if backend restarts
          const storedToken = localStorage.getItem('token')
          const storedUser = localStorage.getItem('user')
          
          if (storedToken && storedUser) {
            // Keep stored session - it will be validated on next API call
            // The interceptor will handle token refresh if needed
            try {
              const user = JSON.parse(storedUser)
              set({
                user,
                token: storedToken,
                isAuthenticated: true,
                loading: false
              })
            } catch (parseError) {
              console.error('Failed to parse stored user:', parseError)
              get().clearAuth()
            }
          } else {
            get().clearAuth()
          }
        }
      } else {
        // Firebase user is signed out - clear local session too
        get().clearAuth()
      }
    })
    
    return unsubscribe
  },
  
  // Clear authentication state
  clearAuth: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false
    })
  },

      signup: async (userData) => {
        set({ loading: true, error: null })
        try {
          // Step 1: Create user in Firebase Authentication
          const firebaseUserCredential = await createUserWithEmailAndPassword(
            auth,
            userData.email,
            userData.password
          )
          
          // Step 2: Read the current Firebase display name (token is fetched
          // below, after any profile update, so it reflects the latest claims).
          const firebaseDisplayName = firebaseUserCredential.user.displayName
          
          // Step 3: Update Firebase user profile with name if provided and not already set
          if (userData.name && !firebaseDisplayName) {
            try {
              await firebaseUserCredential.user.updateProfile({
                displayName: userData.name
              })
              // Get new token after profile update
              const newToken = await firebaseUserCredential.user.getIdToken(true)
              firebaseUserCredential.user.getIdToken = () => Promise.resolve(newToken)
            } catch (profileError) {
              console.warn('Failed to update Firebase profile:', profileError)
              // Continue anyway - not critical
            }
          }
          
          // Step 4: Verify token with backend - this will create user in DB if it doesn't exist
          const freshToken = await firebaseUserCredential.user.getIdToken()
          const response = await authAPI.verifyFirebaseToken(freshToken)
          
          // Step 5: Use name from response, userData, or Firebase displayName, or email prefix as fallback
          const userName = response.name && response.name !== 'Unknown'
            ? response.name
            : (userData.name || firebaseDisplayName || response.email.split('@')[0] || 'User')
          
          // Store tokens (note: verifyFirebaseToken may not return refreshToken)
          localStorage.setItem('token', response.token)
          if (response.refreshToken) {
            localStorage.setItem('refreshToken', response.refreshToken)
          }
          localStorage.setItem('user', JSON.stringify({
            id: response.userId,
            email: response.email,
            name: userName
          }))
          
          set({
            user: {
              id: response.userId,
              email: response.email,
              name: userName
            },
            token: response.token,
            isAuthenticated: true,
            loading: false
          })
          return response
        } catch (error) {
          console.error('Signup error details:', error)
          
          // Extract detailed error message
          let errorMessage = 'Signup failed'
          
          // Firebase error codes
          if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'An account with this email already exists. Please sign in instead.'
          } else if (error.code === 'auth/invalid-email') {
            errorMessage = 'Invalid email address format.'
          } else if (error.code === 'auth/weak-password') {
            errorMessage = 'Password is too weak. Please use a stronger password.'
          } else if (error.code === 'auth/network-request-failed') {
            errorMessage = 'Network error. Please check your internet connection.'
          } else if (error.response?.data) {
            if (typeof error.response.data === 'string') {
              errorMessage = error.response.data
            } else if (error.response.data.message) {
              errorMessage = error.response.data.message
            } else if (error.response.data.error) {
              errorMessage = error.response.data.error
            }
          } else if (error.message) {
            if (error.message === 'Network Error' || error.code === 'ERR_NETWORK') {
              errorMessage = 'Cannot connect to server. Please make sure the Auth Service is running on port 8081.'
            } else {
              errorMessage = error.message
            }
          }
          
          set({ error: errorMessage, loading: false })
          throw error
        }
      },

      login: async (credentials) => {
        set({ loading: true, error: null })
        try {
          // Step 1: Authenticate with Firebase
          const firebaseUserCredential = await signInWithEmailAndPassword(
            auth,
            credentials.email,
            credentials.password
          )
          
          // Step 2: Get Firebase ID token and user display name
          const firebaseToken = await firebaseUserCredential.user.getIdToken()
          const firebaseDisplayName = firebaseUserCredential.user.displayName
          
          // Step 3: Verify token with backend and get JWT
          const response = await authAPI.verifyFirebaseToken(firebaseToken)
          
          // Validate response before proceeding
          if (!response || !response.token) {
            const errorMsg = 'Invalid response from server'
            set({ error: errorMsg, loading: false })
            throw new Error(errorMsg)
          }
          
          // Use Firebase displayName as fallback if backend name is missing or "Unknown"
          const userName = response.name && response.name !== 'Unknown' 
            ? response.name 
            : (firebaseDisplayName || response.email.split('@')[0] || 'User')
          
          // Store both access token and refresh token
          localStorage.setItem('token', response.token)
          localStorage.setItem('refreshToken', response.refreshToken)
          localStorage.setItem('user', JSON.stringify({
            id: response.userId,
            email: response.email,
            name: userName
          }))
          set({
            user: {
              id: response.userId,
              email: response.email,
              name: userName
            },
            token: response.token,
            isAuthenticated: true,
            loading: false,
            error: null  // Explicitly clear error on success
          })
          return response
        } catch (error) {
          console.error('Login error:', error)
          
          // Extract error message
          let errorMessage = 'Login failed'
          
          // Firebase error codes
          if (error.code === 'auth/user-not-found') {
            errorMessage = 'No account found with this email address.'
          } else if (error.code === 'auth/wrong-password') {
            errorMessage = 'Incorrect password. Please try again.'
          } else if (error.code === 'auth/invalid-email') {
            errorMessage = 'Invalid email address format.'
          } else if (error.code === 'auth/user-disabled') {
            errorMessage = 'This account has been disabled.'
          } else if (error.code === 'auth/too-many-requests') {
            errorMessage = 'Too many failed login attempts. Please try again later.'
          } else if (error.code === 'auth/network-request-failed') {
            errorMessage = 'Network error. Please check your internet connection.'
          } else if (error.response?.data?.message) {
            errorMessage = error.response.data.message
          } else if (error.response?.data) {
            errorMessage = typeof error.response.data === 'string' 
              ? error.response.data 
              : 'Invalid email or password'
          } else if (error.message) {
            errorMessage = error.message
          }
          
          // Set error and keep it
          set({ 
            error: errorMessage, 
            loading: false,
            isAuthenticated: false,
            user: null,
            token: null
          })
          
          throw error
        }
      },

  logout: async () => {
    try {
      // Sign out from Firebase
      await firebaseSignOut(auth)
      
      // Also notify backend
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        try {
          await authAPI.logout(refreshToken)
        } catch (error) {
          console.warn('Backend logout failed (service may be down):', error)
          // Continue with logout even if backend is unavailable
        }
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      get().clearAuth()
    }
  },

  clearError: () => set({ error: null })
}))

export default useAuthStore

