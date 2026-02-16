import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text, Button, Surface, useTheme } from 'react-native-paper';

export default function FormHostScreen({ route, navigation }) {
  const theme = useTheme();
  
  // Get the task data passed from the Dashboard
  const { formId, stateCode, candidateToken } = route.params || {};

  return (
    <View style={styles.container}>
      <Surface style={styles.card} elevation={3}>
        <Text variant="headlineSmall" style={styles.title}>
          Task Loading...
        </Text>
        
        <Text variant="bodyMedium" style={styles.subtitle}>
          Form ID: {formId || 'Unknown'}
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          State: {stateCode || 'Unknown'}
        </Text>

        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Connecting to Onboarding Form...</Text>
        </View>

        <Button 
          mode="outlined" 
          onPress={() => navigation.goBack()}
          style={styles.button}
        >
          Go Back to Dashboard
        </Button>
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8fafc', justifyContent: 'center' },
  card: { padding: 24, borderRadius: 16, backgroundColor: '#ffffff', alignItems: 'center' },
  title: { fontWeight: 'bold', marginBottom: 10, color: '#0f172a' },
  subtitle: { color: '#64748b', marginBottom: 5 },
  loaderContainer: { marginVertical: 30, alignItems: 'center' },
  loadingText: { marginTop: 15, color: '#334155', fontWeight: '500' },
  button: { marginTop: 10, width: '100%' }
});