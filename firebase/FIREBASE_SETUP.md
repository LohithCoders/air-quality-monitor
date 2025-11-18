# Firebase Service Account Key Setup

## How to Get Your Firebase Service Account Key

1. **Go to Firebase Console**
   - Visit https://console.firebase.google.com/
   - Select your project (or create a new one)

2. **Navigate to Project Settings**
   - Click the gear icon ⚙️ next to "Project Overview"
   - Click "Project settings"

3. **Go to Service Accounts Tab**
   - Click on the "Service accounts" tab
   - Click "Generate new private key"
   - Confirm by clicking "Generate key"

4. **Save the Key File**
   - A JSON file will be downloaded
   - Rename it to `serviceAccountKey.json`
   - Place it in the `backend/` directory

## Security Notes

⚠️ **IMPORTANT**: Never commit `serviceAccountKey.json` to version control!

- Add it to `.gitignore`
- Keep it secure and private
- Regenerate if compromised

## Alternative: Use Environment Variable

Instead of a file, you can use the `GOOGLE_APPLICATION_CREDENTIALS` environment variable:

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccountKey.json"
```

## Database URL

Your Firebase Realtime Database URL will look like:
```
https://your-project-id-default-rtdb.firebaseio.com
```

Or for some regions:
```
https://your-project-id.firebaseio.com
```

Find it in Firebase Console → Realtime Database section.
