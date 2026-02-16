import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import our screens (We will create dummy versions of these next)
import WelcomeScreen from '../screens/WelcomeScreen';
import DashboardScreen from '../screens/DashboardScreen';
import FormHostScreen from '../screens/FormHostScreen';



const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator 
      initialRouteName="Welcome"
      screenOptions={{
        headerStyle: { backgroundColor: '#2563eb' }, // Brand blue
        headerTintColor: '#fff',
        headerTitleStyle: { fontFamily: 'Inter_700Bold' },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen 
        name="Welcome" 
        component={WelcomeScreen} 
        options={{ headerShown: false }} // Hide header for clean login screen
      />
      <Stack.Screen 
        name="Dashboard" 
        component={DashboardScreen} 
        options={{ title: 'My Onboarding', headerBackVisible: false }} // Can't go back to login
      />
      <Stack.Screen 
        name="FormHost" 
        component={FormHostScreen} 
        // Dynamically set the header title based on which form they clicked
        options={({ route }) => ({ title: route.params?.formName || 'Complete Form' })} 
      />
     
    </Stack.Navigator>
  );
}