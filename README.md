# FaceAuth Pro

A small face-based verification demo using face-api.js on the client and Node/Express + MongoDB on the server.

This repository contains the web UI (`public/`), a simple Express server (`server/`), and a small Mongoose model for storing user descriptors.

Important: model weight files (face-api) are large and are intentionally ignored from Git. See the Models section below.

## Quick start (Windows PowerShell)

1. Install dependencies:

```powershell
npm install
```

2. Create a `.env` file in the repository root with your MongoDB connection (Atlas) string. Example `.env` (do NOT commit this file):

```
MONGO_URI="mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net"
# Optional: specify DB name (defaults to 'adminlogin')
# DB_NAME="adminlogin"
```

Alternatively you can set the environment variable in PowerShell before starting the server:

```powershell
$env:MONGO_URI = "mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net"
npm start
```

3. Download face-api model files and place them in `public/models/`.

- face-api.js weights repository:
  https://github.com/justadudewhohacks/face-api.js/tree/master/weights

You need the detector and recognition manifest + shard files (for example):
- `ssd_mobilenetv1_model-weights_manifest.json` and its shard files
- `face_landmark_68_model-weights_manifest.json` and its shard files
- `face_recognition_model-weights_manifest.json` and its shard files

The repository intentionally ignores `public/models/` so you must download these separately.

4. Start the server:

```powershell
npm start
# or to run directly
node server/server.js
```

5. Open the web UI:

- Visit `http://localhost:3000` in a browser and allow camera access.

## Register / Verify
- Use the Register flow to create a user. The server will store the 128-d face descriptor in MongoDB associated with the email.
- Use Verify to capture and compare descriptors against stored users.

## Notes and security
- Do not commit `.env` or model weights to GitHub.
- Use a restricted MongoDB user for Atlas and whitelist the IPs needed.
- This project stores face descriptors (numeric arrays) but not raw images. Be mindful of privacy and legal considerations for biometric data.

## Troubleshooting
- If the client logs 404s for model files, check `public/models/` and download the missing manifests/shards.
- If MongoDB falls back to `localhost`, ensure `MONGO_URI` is present in `.env` or your environment and restart the server. See `server/db.js` logging on startup for a masked preview of the URI used.

## License
MIT
