import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../theme/tokens';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.wrap}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.msg}>{this.state.message}</Text>
          <Pressable style={styles.btn} onPress={() => this.setState({ hasError: false, message: '' })}>
            <Text style={styles.btnTxt}>Retry</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { color: colors.text, fontFamily: fonts.bold, fontSize: 20, marginBottom: 8 },
  msg: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13, textAlign: 'center', marginBottom: 18 },
  btn: { backgroundColor: colors.lime, paddingHorizontal: 22, paddingVertical: 12, borderRadius: radius.sm },
  btnTxt: { color: colors.bg, fontFamily: fonts.bold, fontSize: 14 },
});
