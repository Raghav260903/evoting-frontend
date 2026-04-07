import { initializeApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check if Firebase is configured
const isFirebaseConfigured = Object.values(firebaseConfig).every(value => value && value !== 'undefined');

// Initialize Firebase only if configured
let app, auth, db, analytics;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  
  // Initialize analytics if enabled
  if (import.meta.env.VITE_ANALYTICS_ENABLED === 'true') {
    analytics = getAnalytics(app);
  }
} else {
  console.warn('⚠️ Firebase not configured. Using demo mode.');
}

export { app, auth, db, analytics };

// Setup reCAPTCHA Verifier
export const setupRecaptcha = () => {
  if (!auth) {
    console.warn('Firebase Auth not initialized');
    return null;
  }
  
  if (!window.recaptchaVerifier) {
    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      'size': 'invisible',
      'callback': (response) => {
        console.log('reCAPTCHA verified');
      },
      'expired-callback': () => {
        console.log('reCAPTCHA expired');
      }
    });
  }
  return window.recaptchaVerifier;
};

// Send OTP to phone number
export const sendPhoneOTP = async (phoneNumber) => {
  if (!auth) {
    console.log('Demo mode: OTP would be sent to', phoneNumber);
    return { success: true, message: 'OTP sent successfully (demo mode)' };
  }
  
  try {
    const recaptchaVerifier = setupRecaptcha();
    if (!recaptchaVerifier) {
      return { success: false, error: 'reCAPTCHA not available' };
    }
    
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
    window.confirmationResult = confirmationResult;
    return { success: true, message: 'OTP sent successfully' };
  } catch (error) {
    console.error('Error sending OTP:', error);
    return { success: false, error: error.message };
  }
};

// Verify OTP code
export const verifyPhoneOTP = async (otp) => {
  if (!auth) {
    // Demo mode
    if (otp === '123456') {
      return { success: true, user: { uid: 'demo_user', phoneNumber: 'demo' } };
    }
    return { success: false, error: 'Invalid OTP' };
  }
  
  try {
    const confirmationResult = window.confirmationResult;
    if (!confirmationResult) {
      return { success: false, error: 'No confirmation result available' };
    }
    const result = await confirmationResult.confirm(otp);
    return { success: true, user: result.user };
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return { success: false, error: error.message };
  }
};

// Send email notification
export const sendEmailNotification = async (email, subject, message) => {
  try {
    // Using a simple backend API or Firebase Cloud Function
    const response = await fetch('/.netlify/functions/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, subject, message })
    });
    
    if (!response.ok) {
      throw new Error('Failed to send email');
    }
    
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    console.error('Error sending email:', error);
    // Fallback: log instead of failing
    console.log(`Email notification: ${subject} -> ${email}`);
    return { success: true, message: 'Email notification logged' };
  }
};

// Track analytics event
export const trackEvent = (eventName, eventData = {}) => {
  if (!analytics) {
    console.log('Analytics event:', eventName, eventData);
    return;
  }
  
  try {
    const { logEvent } = require('firebase/analytics');
    logEvent(analytics, eventName, eventData);
  } catch (error) {
    console.error('Error tracking event:', error);
  }
};

// Log vote cast
export const logVoteCast = (voterId, candidateId, timestamp) => {
  trackEvent('vote_cast', {
    voter_id: voterId,
    candidate_id: candidateId,
    timestamp: timestamp
  });
};

// Log user authentication
export const logAuthentication = (userId, authMethod) => {
  trackEvent('user_authenticated', {
    user_id: userId,
    auth_method: authMethod,
    timestamp: new Date().toISOString()
  });
};
