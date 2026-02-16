import React, { useState } from 'react';
import { 
  View, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  TouchableWithoutFeedback, 
  Keyboard,
  Dimensions
} from 'react-native';
import { Text, TextInput, Button, useTheme, Surface } from 'react-native-paper';
import { KeyRound } from 'lucide-react-native'; 
import AsyncStorage from '@react-native-async-storage/async-storage';

import { verifyCandidateToken } from '../api/onboarding'; 

const { height } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }) {
  const theme = useTheme();
  
  const [companyCode, setCompanyCode] = useState('');
  const [token, setToken] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleAccess = async () => {
    if (!companyCode.trim() || !token.trim()) {
      setErrorMessage('Please enter both your Company Code and Access Code.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);
    Keyboard.dismiss();

    try {
      const formattedCompanyCode = companyCode.toLowerCase().trim();
      
      // 🟢 ADB REVERSE TUNNEL URL (Requires phone to be plugged in via USB)
      const tenantApiUrl = `http://${formattedCompanyCode}.lvh.me:8000/api/`;

      await AsyncStorage.setItem('tenant_api_url', tenantApiUrl);

      const candidateData = await verifyCandidateToken(token, formattedCompanyCode);

      console.log("✅ API VERIFICATION SUCCESSFUL");
      
      // 💾 THE MAGIC: Save everything to the phone so they don't have to log in again!
      await AsyncStorage.setItem('candidateToken', token);
      await AsyncStorage.setItem('companyCode', formattedCompanyCode);
      await AsyncStorage.setItem('candidateData', JSON.stringify(candidateData));

      setIsLoading(false);
      navigation.replace('Dashboard', { 
        candidateToken: token,
        candidateData: candidateData,
        companyCode: formattedCompanyCode 
      });

    } catch (error) {
      setIsLoading(false);
      setErrorMessage(error.message || 'Verification failed. Please check your codes.');
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          
          <View style={[styles.topAccent, { backgroundColor: theme.colors.primary }]} />

          <View style={styles.innerContainer}>
            <Surface style={styles.card} elevation={4}>
              
              <View style={[styles.iconPlaceholder, { backgroundColor: theme.colors.primaryContainer }]}>
                <KeyRound color={theme.colors.primary} size={36} strokeWidth={2} />
              </View>

              <Text variant="headlineMedium" style={styles.title}>Welcome Aboard</Text>
              <Text variant="bodyMedium" style={styles.subtitle}>Enter your Company Code and Access Code to begin.</Text>

              <View style={styles.inputContainer}>
                <TextInput
                  mode="outlined"
                  label="Company Code"
                  placeholder="e.g. ubeglobal-6555"
                  value={companyCode}
                  onChangeText={(text) => {
                    setCompanyCode(text);
                    setErrorMessage('');
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                  theme={{ roundness: 12 }} 
                />

                <TextInput
                  mode="outlined"
                  label="Access Code"
                  placeholder="Enter your token"
                  value={token}
                  onChangeText={(text) => {
                    setToken(text);
                    setErrorMessage('');
                  }}
                  error={!!errorMessage}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                  theme={{ roundness: 12 }} 
                />
                
                {errorMessage ? (
                  <Text style={[styles.errorText, { color: theme.colors.error }]}>{errorMessage}</Text>
                ) : null}

                <Button 
                  mode="contained" 
                  onPress={handleAccess} 
                  loading={isLoading}
                  disabled={isLoading}
                  style={styles.button}
                  contentStyle={styles.buttonContent}
                  labelStyle={styles.buttonLabel}
                  theme={{ roundness: 12 }} 
                >
                  {isLoading ? 'Verifying...' : 'Access My Onboarding'}
                </Button>
              </View>

            </Surface>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  topAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: height * 0.35, borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  innerContainer: { flex: 1, paddingHorizontal: 20, justifyContent: 'center' },
  card: { backgroundColor: '#ffffff', borderRadius: 24, paddingVertical: 40, paddingHorizontal: 24, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20 },
  iconPlaceholder: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  title: { fontWeight: '900', color: '#0f172a', textAlign: 'center', marginBottom: 10 },
  subtitle: { color: '#64748b', textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  inputContainer: { width: '100%' },
  input: { backgroundColor: '#ffffff', marginBottom: 12, fontSize: 16 },
  errorText: { fontSize: 13, fontWeight: '500', marginBottom: 12, marginLeft: 4, marginTop: -4 },
  button: { marginTop: 8, elevation: 2 },
  buttonContent: { height: 56 },
  buttonLabel: { fontSize: 16, fontWeight: 'bold' },
});