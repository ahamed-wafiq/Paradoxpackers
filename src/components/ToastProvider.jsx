'use client';

import { Toaster } from 'react-hot-toast';

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4500,
        style: {
          background: '#102A43',
          color: '#FFFFFF',
          fontSize: '17px',
          borderRadius: '10px',
        },
        success: {
          iconTheme: {
            primary: '#F59E0B',
            secondary: '#102A43',
          },
        },
      }}
    />
  );
}
