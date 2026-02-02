export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

export interface Environment {
  production: boolean;
  firebaseConfig: FirebaseConfig;
}

export const environment: Environment = {
  production: false,
  firebaseConfig: {
    apiKey: "AIzaSyDbI32N4hmRHiE9bLUGRP7VWP87HF98CmE",
  authDomain: "task-manager-pro-2bbe3.firebaseapp.com",
  projectId: "task-manager-pro-2bbe3",
  storageBucket: "task-manager-pro-2bbe3.firebasestorage.app",
  messagingSenderId: "93637238111",
  appId: "1:93637238111:web:6a7845de3b3a1babf9aaea",
  measurementId: "G-KBZ8Q16V9X",
  },
};