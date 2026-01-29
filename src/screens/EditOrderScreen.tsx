import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function EditOrderScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Edit Order Screen - To be implemented</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f3f4f6' },
  text: { fontSize: 16, color: '#666' },
});
