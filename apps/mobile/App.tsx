import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Placeholder shell. Screens are built after the web app and API are working —
 * see docs/ROADMAP.md.
 */
export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.wordmark}>EVAHHGLAM</Text>
      <Text style={styles.tagline}>Mobile app scaffold</Text>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FDFBF7',
  },
  wordmark: {
    fontSize: 28,
    letterSpacing: 6,
    color: '#1C1A17',
  },
  tagline: {
    marginTop: 12,
    fontSize: 13,
    letterSpacing: 1,
    color: '#8A857D',
  },
});
