import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Screens
import WelcomeScreen from './src/screens/WelcomeScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import EmergencyContactScreen from './src/screens/EmergencyContactScreen';
// 🟢 NEW: Import your Personal Details workflow screen!
import PersonalDetailsScreen from './src/screens/PersonalDetailsScreen';

// Dummy FormHost (kept just in case)
function FormHostScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#0000ff" />
    </View>
  );
}

const Stack = createNativeStackNavigator();

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [initialRoute, setInitialRoute] = useState('Welcome');
  const [savedParams, setSavedParams] = useState({});

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('candidateToken');
        const companyCode = await AsyncStorage.getItem('companyCode');
        const candidateDataStr = await AsyncStorage.getItem('candidateData');

        if (token && companyCode && candidateDataStr) {
          setSavedParams({
            candidateToken: token,
            companyCode: companyCode,
            candidateData: JSON.parse(candidateDataStr)
          });
          setInitialRoute('Dashboard');
        }
      } catch (error) {
        console.log("Error checking login status:", error);
      } finally {
        setIsReady(true);
      }
    };

    checkLoginStatus();
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
          
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          
          <Stack.Screen 
            name="Dashboard" 
            component={DashboardScreen} 
            initialParams={savedParams}
          />

          {/* 🟢 NEW: Add the Personal Details screen to the router */}
          <Stack.Screen 
            name="PersonalDetails" 
            component={PersonalDetailsScreen} 
          />


          <Stack.Screen name="EmergencyContactScreen" component={EmergencyContactScreen} />

          <Stack.Screen 
            name="FormHost" 
            component={FormHostScreen} 
            options={{ headerShown: true, title: 'Complete Task' }} 
          />
          
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}