# 🎭 FaceAuth Pro

<div align="center">

![FaceAuth Banner](https://user-images.githubusercontent.com/assets/banner-face-auth.png)

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![face-api.js](https://img.shields.io/badge/face--api.js-FA8072?style=for-the-badge&logo=tensorflow&logoColor=white)](https://github.com/justadudewhohacks/face-api.js/)

🔐 Secure Face Authentication | 🎯 Real-time Detection | 🚀 Express + MongoDB

[Demo](#demo) • [Quick Start](#quick-start-windows-powershell) • [Features](#features) • [Tech Stack](#tech-stack)

</div>

## ✨ Features

- 🎥 Real-time face detection and tracking
- 🔒 Secure face descriptor storage (no raw images)
- 📊 Modern, responsive UI with animated gradients
- ⚡ Fast face recognition and matching
- 🌐 MongoDB Atlas integration
- 🛡️ Email-based user management

## 🎯 Demo

<div align="center">

![Demo GIF](https://user-images.githubusercontent.com/assets/demo.gif)

</div>

A modern face authentication system built with face-api.js, Node.js, and MongoDB. Perfect for learning facial recognition concepts or as a starting point for more advanced implementations.

⚠️ **Note**: Model weight files (face-api) are large and are intentionally ignored from Git. See the [Models section](#-models) below.

## 🚀 Quick Start (Windows PowerShell)

```powershell
# Clone the repository
git clone https://github.com/kd-26-08-04/Face-Recognition.git
cd Face-Recognition

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your MongoDB URI

# Start the server
npm start
```

## 💻 Tech Stack

<div align="center">

### Frontend
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

### Backend
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

### ML/AI
[![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)](https://www.tensorflow.org/js)
[![face-api.js](https://img.shields.io/badge/face--api.js-FA8072?style=for-the-badge&logo=tensorflow&logoColor=white)](https://github.com/justadudewhohacks/face-api.js/)

</div>

## 📂 Models

The project uses several pre-trained models from face-api.js:

- 🎯 Face Detection (SSD)
- 👤 68 Point Face Landmarks
- 🎭 Face Expression Recognition
- 👥 Face Recognition & Matching

Download the models from the [face-api.js repo](https://github.com/justadudewhohacks/face-api.js/tree/master/weights) and place them in `public/models/`.

## 🌟 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

## 🤝 Contact

[![GitHub](https://img.shields.io/badge/GitHub-kd--26--08--04-181717?style=for-the-badge&logo=github)](https://github.com/kd-26-08-04)

## 🙏 Acknowledgments

- [face-api.js](https://github.com/justadudewhohacks/face-api.js/) - For the amazing facial recognition library
- [TensorFlow.js](https://www.tensorflow.org/js) - For the underlying ML capabilities
- [MongoDB Atlas](https://www.mongodb.com/atlas) - For cloud database hosting

---

<div align="center">

Made with ❤️ by [kd-26-08-04](https://github.com/kd-26-08-04)

⭐ Star this repo if you found it helpful!

</div>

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
