# Nova Barter System - Mobile App Setup Guide

This guide covers setting up the React Native mobile app for iOS and Android with the Landing page.

## Project Structure

```
nova-mobile/
├── src/
│   ├── screens/
│   │   ├── LandingScreen.jsx      # Landing page for both iOS and Android
│   │   ├── LoginScreen.jsx        # Face recognition login
│   │   ├── DashboardScreen.jsx    # Main app dashboard
│   │   └── ...
│   ├── navigation/
│   │   └── Navigation.jsx         # Navigation stack setup
│   ├── services/
│   │   └── api.js                 # API service (shared with web)
│   ├── hooks/
│   │   └── useAuth.js             # Authentication hook (cross-platform)
│   └── App.jsx                    # Root component
├── app.json                       # App configuration
├── babel.config.js
├── metro.config.js
└── package.json
```

## Prerequisites

- **Node.js** 18+ and npm/yarn
- **Xcode** 14+ (for iOS development) - macOS only
- **Android Studio** 2021+ (for Android development)
- **React Native CLI**: `npm install -g react-native-cli`
- **Expo CLI** (optional): `npm install -g expo-cli`

## Setup Steps

### 1. Create React Native Project

```bash
# Using React Native CLI
npx react-native@latest init NovaBarter

# Or using Expo (recommended for development)
npx create-expo-app NovaBarter
cd NovaBarter
```

### 2. Install Dependencies

```bash
npm install react-native react-navigation react-native-screens \
  react-native-safe-area-context react-native-gesture-handler \
  react-native-reanimated react-native-vector-icons \
  axios @react-native-async-storage/async-storage
```

### 3. Setup Navigation

Create `src/navigation/Navigation.jsx`:

```jsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import LandingScreen from '../screens/LandingScreen';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';

const Stack = createNativeStackNavigator();

export const Navigation = () => {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {!isAuthenticated ? (
          <>
            <Stack.Screen 
              name="Landing" 
              component={LandingScreen}
              options={{ animationEnabled: false }}
            />
            <Stack.Screen 
              name="Login" 
              component={LoginScreen}
            />
          </>
        ) : (
          <Stack.Screen 
            name="Dashboard" 
            component={DashboardScreen}
            options={{ animationEnabled: false }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
```

### 4. Setup App Root

Create `src/App.jsx`:

```jsx
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './hooks/useAuth';
import { Navigation } from './navigation/Navigation';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Navigation />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
```

Update `app.json`:

```json
{
  "expo": {
    "name": "Nova Barter",
    "slug": "nova-barter",
    "version": "1.0.0",
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTabletMode": true,
      "requireFullScreen": true,
      "infoPlist": {
        "NSCameraUsageDescription": "We need access to your camera for face recognition",
        "NSPhotoLibraryUsageDescription": "We need access to your photo library"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "permissions": [
        "android.permission.CAMERA",
        "android.permission.READ_EXTERNAL_STORAGE"
      ]
    }
  }
}
```

### 5. Create Authentication Hook

Create `src/hooks/useAuth.js` (React Native version):

```jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setIsAuthenticated(true);
        // Fetch user data
        const response = await api.get('/api/auth/verify-token');
        setUser(response.data);
      }
    } catch (error) {
      await logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (faceData) => {
    try {
      const response = await api.post('/api/auth/face-login', { face_data: faceData });
      const { token, user } = response.data;
      
      await AsyncStorage.setItem('auth_token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      setUser(user);
      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('auth_token');
      delete api.defaults.headers.common['Authorization'];
      setIsAuthenticated(false);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
```

### 6. Create API Service

Create `src/services/api.js` (shared between web and mobile):

```js
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
    }
    return Promise.reject(error);
  }
);

export { api };
```

### 7. Run on iOS

```bash
# Install dependencies
npm install

# Run on iOS simulator
npx react-native run-ios

# Or use Expo
npx expo start --ios
```

### 8. Run on Android

```bash
# Make sure Android emulator is running
# or physical device is connected

# Run on Android
npx react-native run-android

# Or use Expo
npx expo start --android
```

## Cross-Platform Features

### Face Recognition

For iOS:
```bash
npm install react-native-vision-camera
```

For Android, use ML Kit or similar.

### Camera Access

```jsx
import { Camera } from 'react-native-vision-camera';

// Request permissions
const cameraPermission = await Camera.requestCameraPermission();

// Use in component
<Camera
  ref={camera}
  style={StyleSheet.absoluteFill}
  device={device}
  isActive={true}
  onCodeScanned={handleCodeScanned}
/>
```

### Local Storage

Use `@react-native-async-storage/async-storage`:

```jsx
import AsyncStorage from '@react-native-async-storage/async-storage';

// Save
await AsyncStorage.setItem('key', JSON.stringify(value));

// Get
const value = await AsyncStorage.getItem('key');
```

## Building for Production

### iOS

```bash
cd ios
pod install
cd ..

# Build
eas build --platform ios
```

### Android

```bash
# Generate signing key (first time only)
keytool -genkey -v -keystore nova-key.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias nova

# Build
eas build --platform android
```

## API Integration Points

The mobile app uses the same backend API as the web version:

- `POST /api/auth/face-login` - Face recognition login
- `GET /api/auth/verify-token` - Token verification
- `GET /api/ledger/balance` - Account balance
- `GET /api/ledger/transactions` - Transaction history
- `POST /api/transactions/barter` - Create barter transaction
- `POST /api/medical/triage` - Medical advice request
- And all other backend endpoints...

## Testing

### Unit Tests

```bash
npm install --save-dev jest @testing-library/react-native
npm test
```

### E2E Tests

```bash
npm install --save-dev detox detox-cli
detox build-framework-ios
detox test
```

## Performance Optimization

1. **Code Splitting**: Use lazy loading for screens
2. **Image Optimization**: Use react-native-fast-image
3. **State Management**: Consider Redux or Zustand for large apps
4. **Memory Management**: Clean up listeners in useEffect cleanup

## Troubleshooting

### Build Issues

```bash
# Clear cache
npx react-native start --reset-cache

# iOS cache
cd ios && rm -rf Pods && pod install && cd ..

# Android cache
cd android && ./gradlew clean && cd ..
```

### Metro Bundler Issues

```bash
npx react-native start --max-workers=1
```

## Resources

- [React Native Docs](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Expo Docs](https://docs.expo.dev/)
- [React Native Vision Camera](https://react-native-vision-camera.com/)

## Next Steps

1. Set up face recognition with CameraX or Vision Camera
2. Implement QR code scanner for payments
3. Add push notifications
4. Setup app store deployment pipeline
5. Implement offline-first capability with SQLite
