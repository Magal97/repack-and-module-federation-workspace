import { StyleSheet, Text, View } from 'react-native';

export default function Remote() {
  return (
    <View style={styles.container}>
      <Text>Remotessss: this text comes from remote csdasdhunk</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
