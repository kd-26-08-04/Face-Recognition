// public/script.js
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const message = document.getElementById('message');
const startVerifyBtn = document.getElementById('startVerify');
const registerSection = document.getElementById('registerSection');
const startRegisterBtn = document.getElementById('startRegister');
const emailInput = document.getElementById('email');
const overlay = document.getElementById('overlay');
const userCard = document.getElementById('userCard');
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const userEmail = document.getElementById('userEmail');

let stream;
let stableFaceFrames = 0;
// Tweak these to make small movements acceptable. Lower STABLE_THRESHOLD
// means less time required to be 'stable'. STABILITY_DISTANCE controls
// how similar descriptors must be between frames.
const STABLE_THRESHOLD = 8; // smaller: ~0.8s at 10fps
const STABILITY_DISTANCE = 0.6; // relaxed threshold for small movement
let lastDescriptor = null;
let isCapturing = false;

// Load models
Promise.all([
  faceapi.nets.ssdMobilenetv1.loadFromUri('/models'),
  faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
  faceapi.nets.faceRecognitionNet.loadFromUri('/models')
]).then(() => console.log('Models loaded'));

// ---------- CAMERA ----------
async function openCamera() {
  stream = await navigator.mediaDevices.getUserMedia({ video: true });
  video.srcObject = stream;
  video.onloadedmetadata = () => {
    video.play();
    // Make overlay/canvas match the video size for accurate drawing
    overlay.width = video.videoWidth;
    overlay.height = video.videoHeight;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
  };
}

// ---------- CAPTURE ----------
function capture() {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);
  return canvas.toDataURL('image/jpeg');
}

// ---------- GET DESCRIPTOR ----------
async function getDescriptor() {
  const detection = await faceapi.detectSingleFace(video)
    .withFaceLandmarks()
    .withFaceDescriptor();
  if (!detection) return null;
  return Array.from(detection.descriptor);
}

// ---------- EUCLIDEAN DISTANCE (client side stability) ----------
function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2;
  return Math.sqrt(sum);
}

// ---------- STABLE FACE CHECK ----------
async function checkStableFace() {
  const desc = await getDescriptor();
  if (!desc) {
    stableFaceFrames = 0;
    lastDescriptor = null;
    return false;
  }

  if (lastDescriptor && distance(desc, lastDescriptor) < 0.3) {
    stableFaceFrames++;
  } else {
    stableFaceFrames = 1;
  }
  lastDescriptor = desc;

  return stableFaceFrames >= STABLE_THRESHOLD;
}

// ---------- AUTO CAPTURE AFTER 5 SEC ----------
async function startAutoCapture() {
  if (isCapturing) return;
  isCapturing = true;

  message.textContent = 'Camera ON. Hold still for 5 seconds...';
  let countdown = 5;
  const interval = setInterval(async () => {
    countdown--;
    message.textContent = `Capturing in ${countdown} sec... Hold still!`;

    if (countdown === 0) {
      clearInterval(interval);
      message.textContent = 'Analyzing face...';

      // Check stability — allow a relaxed fallback for small movement
      const isStable = await checkStableFace();
      if (!isStable) {
        // try a relaxed check: obtain a fresh descriptor and compare to lastDescriptor
        const currentDesc = await getDescriptor();
        if (currentDesc && lastDescriptor && distance(currentDesc, lastDescriptor) < STABILITY_DISTANCE) {
          // Accept small movement
          message.textContent = 'Slight movement detected — accepting capture.';
        } else {
          message.textContent = 'Face moved! Try again.';
          stopCamera();
          isCapturing = false;
          startVerifyBtn.disabled = false;
          return;
        }
      }

      // CAPTURE
      const descriptor = lastDescriptor;
      capture(); // just for visual

      // SEND TO SERVER
      const res = await fetch('/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ descriptor })
      }).then(r => r.json());

      stopCamera();
      isCapturing = false;
      startVerifyBtn.disabled = false;

      if (res.match) {
        // Show friendly user card and hide registration UI
        showUserCard(res.email);
        message.textContent = `Welcome back, ${res.email}`;
        message.className = 'msg detected';
      } else {
        hideUserCard();
        message.textContent = 'UNKNOWN PERSON';
        message.className = 'msg multiple';
        registerSection.classList.remove('hidden');
      }
    }
  }, 1000);

  // Start face detection loop
  // Add this near the top of script.js (after other const declarations)
const overlay = document.getElementById('overlay');

// ---------- ENHANCED DETECTION LOOP ----------
const detectionLoop = async () => {
  if (countdown > 0) {
    // 1. Check face stability
    await checkStableFace();
    
    // 2. LIVE FACE DETECTION + VISUALIZATION
    const detections = await faceapi.detectAllFaces(video)
      .withFaceLandmarks()
      .withFaceDescriptors();
    
    // Clear previous drawings
    const overlayCtx = overlay.getContext('2d');
    overlayCtx.clearRect(0, 0, overlay.width, overlay.height);
    
  // Draw face boxes — use faceapi.resizeResults to scale to display size
  const displaySize = { width: overlay.width, height: overlay.height };
  const resizedDetections = faceapi.resizeResults(detections, displaySize);
  faceapi.draw.drawDetections(overlay, resizedDetections);
    
    // 3. Show face count in message
    if (detections.length === 0) {
      message.textContent = `Capturing in ${countdown} sec... No face detected`;
    } else if (detections.length === 1) {
      message.textContent = `Capturing in ${countdown} sec... Face detected ✓`;
    } else {
      message.textContent = `Capturing in ${countdown} sec... Multiple faces (${detections.length})`;
      stableFaceFrames = 0; // Reset stability if multiple faces
    }
    
    // 4. Continue loop
    requestAnimationFrame(detectionLoop);
  }
};
detectionLoop();
}

// ---------- VERIFY FLOW ----------
async function verifyFlow() {
  startVerifyBtn.disabled = true;
  registerSection.classList.add('hidden');
  stableFaceFrames = 0;
  lastDescriptor = null;

  try {
    await openCamera();
    await new Promise(r => setTimeout(r, 500)); // warm-up
    await startAutoCapture();
  } catch (err) {
    message.textContent = 'Camera error. Please allow access.';
    stopCamera();
    startVerifyBtn.disabled = false;
  }
}

// ---------- REGISTER FLOW ----------
async function registerFlow() {
  const email = emailInput.value.trim();
  if (!email || !email.includes('@')) return alert('Enter valid email');

  message.textContent = 'Registering... Look at camera';
  startRegisterBtn.disabled = true;

  try {
    await openCamera();
    await new Promise(r => setTimeout(r, 1000));

    const descriptor = await getDescriptor();
    if (!descriptor) throw new Error('No face');

    // Quick debug: log descriptor length so we can see validation issues
    console.log('Register: descriptor length =', descriptor.length);

    // Send registration and surface server errors clearly
    const resp = await fetch('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, descriptor })
    });
    let res;
    try {
      res = await resp.json();
    } catch (e) {
      res = null;
    }
    if (!resp.ok) {
      console.error('Register failed', resp.status, res);
      message.textContent = res && res.error ? `Register error: ${res.error}` : `Register failed (${resp.status})`;
      startRegisterBtn.disabled = false;
      stopCamera();
      return;
    }

    stopCamera();

    if (res.success) {
      message.textContent = 'Registered! Verifying...';
      registerSection.classList.add('hidden');
      emailInput.value = '';
      setTimeout(verifyFlow, 1500);
    } else {
      message.textContent = res.error || 'Failed';
    }
  } catch (err) {
    message.textContent = 'Face not detected';
  } finally {
    startRegisterBtn.disabled = false;
  }
}

// ---------- STOP CAMERA ----------
function stopCamera() {
  if (stream) stream.getTracks().forEach(t => t.stop());
  stream = null;
}

// ---------- USER CARD UI ----------
function initialsFromEmail(email) {
  if (!email) return '?';
  const parts = email.split('@')[0].split(/[._\-]/).filter(Boolean);
  if (parts.length === 0) return email.slice(0,1).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0,2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function showUserCard(email) {
  if (!userCard) return;
  userAvatar.textContent = initialsFromEmail(email);
  userName.textContent = 'Welcome back';
  userEmail.textContent = email;
  userCard.classList.remove('hidden');
  registerSection.classList.add('hidden');
}

function hideUserCard() {
  if (!userCard) return;
  userCard.classList.add('hidden');
  userAvatar.textContent = '?';
  userName.textContent = '';
  userEmail.textContent = '';
}

// ---------- BUTTONS ----------
startVerifyBtn.onclick = verifyFlow;
startRegisterBtn.onclick = registerFlow;