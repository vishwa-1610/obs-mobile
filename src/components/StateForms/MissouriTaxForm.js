import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const MissouriTaxForm = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Missouri Tax Form</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 18, fontWeight: 'bold' }
});

export default MissouriTaxForm;