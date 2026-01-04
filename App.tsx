import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { WorkshopProvider } from './src/context/WorkshopContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <WorkshopProvider>
      <StatusBar style="dark" />
      <AppNavigator />
    </WorkshopProvider>
  );
}
