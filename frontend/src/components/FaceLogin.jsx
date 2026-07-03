import React, { useState, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import '../styles/FaceLogin.css';

export const FaceLogin = () => {
  const [cameraStream, setCameraStream] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const { login } = useAuth();

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraStream(stream);
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
    }
  };

  const captureAndLogin = async () => {
    setIsCapturing(true);
    if (canvasRef.current && videoRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
      const faceData = canvasRef.current.toDataURL('image/jpeg');
      
      try {
        await login(faceData);
      } finally {
        setIsCapturing(false);
      }
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  };

  return (
    <div className="face-login-container">
      <h1>Face Login</h1>
      {!cameraStream ? (
        <button onClick={startCamera} className="btn-primary">
          Start Camera
        </button>
      ) : (
        <div className="camera-container">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="video-stream"
          />
          <canvas
            ref={canvasRef}
            width={320}
            height={240}
            style={{ display: 'none' }}
          />
          <div className="controls">
            <button
              onClick={captureAndLogin}
              disabled={isCapturing}
              className="btn-primary"
            >
              {isCapturing ? 'Authenticating...' : 'Login with Face'}
            </button>
            <button onClick={stopCamera} className="btn-secondary">
              Close Camera
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
