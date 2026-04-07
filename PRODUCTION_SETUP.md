# SecureVote - Production Deployment Guide

## Overview
This guide covers setting up your e-voting application for production with Firebase, email notifications, and analytics.

## Prerequisites
- Node.js 16+ installed
- npm or yarn
- Firebase project (create at https://console.firebase.google.com)
- Email service account (SendGrid, Gmail, or Firebase Cloud Functions)

---

## Phase 1: Firebase Configuration

### 1.1 Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add Project**
3. Enter project name: "SecureVote"
4. Enable Google Analytics (optional)
5. Create project

### 1.2 Enable Authentication
1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Click **Phone**
3. Toggle **ON**
4. Add authorized domains:
   ```
   localhost:5173  (for development)
   yourdomain.com  (for production)
   ```

### 1.3 Get Firebase Credentials
1. Go to **Project Settings** (⚙️ icon)
2. Find **Your apps** section
3. Click **Web** to create web app
4. Copy the entire config object

### 1.4 Setup Environment Variables

Create `.env.local` in project root:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_id
VITE_FIREBASE_APP_ID=your_app_id

# Email Service (SendGrid)
VITE_EMAIL_API_KEY=your_sendgrid_API_key
VITE_EMAIL_SERVICE_ID=your_email_service_id

# Analytics
VITE_ANALYTICS_ENABLED=true
```

**⚠️ Important:** Never commit `.env.local` to git. Use `.env.example` as template.

---

## Phase 2: Email Notification Service

### Option A: Firebase Cloud Functions (Recommended)

1. **Install Firebase CLI:**
   ```bash
   npm install -g firebase-tools
   firebase login
   ```

2. **Create Cloud Function:**
   ```bash
   firebase init functions
   cd functions
   npm install nodemailer
   ```

3. **Create `functions/index.js`:**
   ```javascript
   const functions = require('firebase-functions');
   const nodemailer = require('nodemailer');

   const transporter = nodemailer.createTransport({
     service: 'gmail',
     auth: {
       user: process.env.EMAIL_USER,
       pass: process.env.EMAIL_PASSWORD
     }
   });

   exports.sendVoteConfirmation = functions.https.onRequest(async (req, res) => {
     const { email, candidateName, voterId } = req.body;

     try {
       await transporter.sendMail({
         from: 'noreply@securevote.com',
         to: email,
         subject: 'Vote Confirmation - SecureVote',
         html: `
           <h2>Your Vote Has Been Recorded</h2>
           <p>Your vote for <strong>${candidateName}</strong> has been securely recorded.</p>
           <p>Voter ID: ${voterId}</p>
           <p>Time: ${new Date().toLocaleString()}</p>
           <hr>
           <p style="color: #666; font-size: 12px;">
             This is an automated message. Please do not reply.
           </p>
         `
       });
       res.json({ success: true });
     } catch (error) {
       console.error(error);
       res.status(500).json({ error: error.message });
     }
   });
   ```

4. **Deploy:**
   ```bash
   firebase deploy --only functions
   ```

### Option B: SendGrid API

1. **Get SendGrid API Key:**
   - Sign up at https://sendgrid.com
   - Create API key in Settings

2. **Install SendGrid SDK:**
   ```bash
   npm install @sendgrid/mail
   ```

3. **Create email function:**
   ```javascript
   const sgMail = require('@sendgrid/mail');
   sgMail.setApiKey(process.env.SENDGRID_API_KEY);

   export const sendVoteConfirmation = async (email, candidateName) => {
     try {
       await sgMail.send({
         to: email,
         from: 'noreply@securevote.com',
         subject: 'Vote Confirmation',
         html: `<h2>Your vote for ${candidateName} has been recorded.</h2>`
       });
     } catch (error) {
       console.error(error);
     }
   };
   ```

---

## Phase 3: Analytics Tracking

### 3.1 Enable Firebase Analytics
1. In Firebase Console, go to **Analytics**
2. Click **Enable**
3. Choose data retention period (14 or 30 days)

### 3.2 Track Custom Events
Already implemented in the app:
- `vote_cast` - When voter casts vote
- `user_authenticated` - When user logs in

View analytics:
1. Firebase Console > **Analytics** > **Events**
2. Real-time viewer shows live events

### 3.3 Custom Dashboard (Optional)
Create Looker Studio dashboard:
1. Go to [Looker Studio](https://lookerstudio.google.com)
2. Create new report
3. Connect Firebase data source
4. Build custom visualizations

---

## Phase 4: Deployment

### 4.1 Firebase Hosting

1. **Initialize Firebase Hosting:**
   ```bash
   firebase init hosting
   ```

2. **Build the app:**
   ```bash
   npm run build
   ```

3. **Deploy:**
   ```bash
   firebase deploy --only hosting
   ```

4. **Your app is live at:**
   ```
   https://your-project-id.web.app
   ```

### 4.2 Custom Domain
1. In Firebase Console > **Hosting**
2. Click **Add custom domain**
3. Follow DNS setup instructions
4. Point your domain to Firebase

### 4.3 Environment Setup for Production

Update `.env.local` with production values and deploy.

---

## Phase 5: Security Hardening

### 5.1 Firebase Firestore Rules
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /votes/{document=**} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if false;
    }
    match /voters/{document=**} {
      allow read: if request.auth.token.admin == true;
      allow write: if false;
    }
  }
}
```

### 5.2 Enable reCAPTCHA Enterprise
1. Firebase Console > **Authentication** > **Settings**
2. Enable reCAPTCHA Enterprise for Phone Auth

### 5.3 Configure Admin SDK
For backend admin operations:
```bash
firebase init admin
```

---

## Phase 6: Monitoring & Maintenance

### 6.1 Firebase Console Monitoring
- **Performance** - App loading times
- **Stability** - Crash reports
- **Analytics** - User behavior

### 6.2 View Logs
```bash
firebase functions:log
```

### 6.3 Set Up Alerts
1. Firebase Console > **Monitoring** > **Create Alert**
2. Configure for:
   - High error rates
   - Slow performance
   - Quota limits

---

## Testing Checklist

- [ ] Test voter login with demo credentials
- [ ] Test OTP verification (use 123456)
- [ ] Test biometric verification flow
- [ ] Test vote casting and confirmation
- [ ] Test admin dashboard
- [ ] Verify email notifications sent
- [ ] Check analytics events in console
- [ ] Test on mobile devices
- [ ] Test with real Firebase project
- [ ] Load test with multiple users

---

## Demo Credentials (For Testing)

**Admin:**
- Username: `admin`
- Password: `admin123`

**Voter:**
- Voter ID: `V123456`
- Phone: `+1234567890`
- OTP: `123456`

---

## Troubleshooting

### Firebase Authentication Not Working
- [ ] Check environment variables loaded
- [ ] Verify domain in Firebase Console
- [ ] Check reCAPTCHA configuration
- [ ] Look at browser console for errors

### Emails Not Sending
- [ ] Verify SendGrid API key
- [ ] Check email address is valid
- [ ] Review SendGrid logs
- [ ] Verify sender domain is authorized

### Low Analytics Events
- [ ] Ensure analytics enabled in Firebase
- [ ] Check `VITE_ANALYTICS_ENABLED=true`
- [ ] Wait 24 hours for data to appear
- [ ] Check user privacy settings

### Deployment Issues
- [ ] Run `npm run build` locally first
- [ ] Clear Firebase cache: `firebase cache:clear`
- [ ] Check network connectivity
- [ ] Verify Firebase project ID is correct

---

## Performance Optimization

### 6.1 Code Splitting
```bash
npm install react-lazy-load-image-component
```

### 6.2 Lazy Load Components
```javascript
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
```

### 6.3 Enable Caching
Update `firebase.json`:
```json
{
  "hosting": {
    "cacheConfig": {
      "default": 3600
    }
  }
}
```

---

## Scaling Considerations

### Database Selection
- **Firestore:** Best for real-time, auto-scaling
- **Realtime Database:** Lightweight, good for voting events

### Transaction Handling
```javascript
batch.set(voteRef, { /* vote data */ });
batch.update(candidateRef, { votes: increment(1) });
await batch.commit();
```

---

## Support & Resources

- Firebase Docs: https://firebase.google.com/docs
- React Docs: https://react.dev
- Tailwind CSS: https://tailwindcss.com
- SendGrid: https://sendgrid.com/docs

---

## Next Steps

1. ✅ Set up Firebase project
2. ✅ Configure environment variables
3. ✅ Set up email service
4. ✅ Test locally
5. ✅ Deploy to Firebase Hosting
6. ✅ Monitor in production
7. ✅ Gather metrics and optimize
