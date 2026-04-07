# Firebase Phone Number Verification Setup Guide

## Overview
This project now integrates Firebase Authentication with Phone Number Verification (PNV) for secure voter authentication.

## Installation Status
✅ Firebase SDK installed (`npm install firebase`)

## Configuration Steps

### 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and enter project name
3. Enable Google Analytics (optional)
4. Create the project

### 2. Enable Phone Authentication
1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Click on **Phone** and toggle it **ON**
3. Add your domain to the authorized list:
   - For local testing: `localhost`
   - For production: your domain

### 3. Get Firebase Config
1. Go to **Project Settings** (gear icon)
2. Click **Your apps** section
3. Click **Web** icon to create a web app
4. Copy the Firebase config object

### 4. Update Firebase Configuration
Edit `src/firebase.js` and replace the config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 5. Set up reCAPTCHA (Required for Phone Auth)
Firebase Phone Authentication requires reCAPTCHA verification for security.

**Web reCAPTCHA is automatically configured** when you enable Phone auth in Firebase.

## Usage

### Voter Login Flow
1. Voter enters their Voter ID and phone number
2. Firebase sends OTP to the phone number
3. Voter enters the OTP in the verification screen
4. Upon successful verification, voter proceeds to biometric authentication

### Code Integration
The following functions are available in `src/firebase.js`:

```javascript
// Send OTP to phone
await sendPhoneOTP(phoneNumber);

// Verify OTP code
await verifyPhoneOTP(otpCode);
```

## Testing

### Demo Mode
For testing without Firebase setup, use demo credentials:
- **Voter ID:** V123456
- **Phone:** +1234567890
- **Demo OTP:** 123456

### Production Mode
Once Firebase is configured:
1. Actual OTP will be sent to the phone number
2. Voter must enter the correct OTP
3. Firebase handles all security and verification

## Security Features
✅ **reCAPTCHA Protection** - Prevents automated attacks
✅ **Phone Number Verification** - Firebase handles OTP generation and validation
✅ **Multi-layer Authentication** - OTP + Biometric verification
✅ **Secure Storage** - User credentials stored securely in Firebase

## Troubleshooting

### "Phone authentication not enabled"
- Go to Firebase Console > Authentication > Sign-in method
- Enable Phone provider

### "reCAPTCHA container not found"
- Ensure `<div id="recaptcha-container"></div>` is rendered
- Check console for errors

### OTP not received
- Verify phone number format (includes country code: +1234567890)
- Check Firebase project limits/quotas
- Verify phone number is in authorized list

## Environment Variables (Optional)
You can use environment variables for Firebase config:

Create `.env.local`:
```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
```

## Additional Resources
- [Firebase Phone Authentication Docs](https://firebase.google.com/docs/auth/web/phone-auth)
- [Firebase Console](https://console.firebase.google.com/)
- [reCAPTCHA Documentation](https://www.google.com/recaptcha/admin)

## Current Status
- ✅ Firebase SDK installed
- ✅ OTPVerification component updated for Firebase
- ✅ LoginPage updated to send OTP via Firebase
- ⏳ Awaiting Firebase configuration
