
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Alert, KeyboardAvoidingView, ScrollView, Platform,
} from 'react-native';

import Colors from '../constants/Colors';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { loginUser } from '../services/api';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Required', 'Enter your email and password.');
      return;
    }

    try {
      setLoading(true);
      await loginUser(email.trim(), password);
      navigation.replace('Dashboard');
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        error.response?.data?.non_field_errors?.[0] ||
        'Unable to login. Check your details and try again.';

      Alert.alert('Login Failed', String(message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>M</Text>
        </View>

        <Text style={styles.brand}>MobileDev</Text>
        <Text style={styles.subtitle}>Welcome back!</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>Login to your account</Text>

          <CustomInput
            label="Email Address"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <CustomInput
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            showToggle
            onToggle={() => setShowPassword(!showPassword)}
          />

          <CustomButton
            title="Login"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.link}> Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: {
    width: 70, height: 70, borderRadius: 20,
    backgroundColor: Colors.primary, alignSelf: 'center',
    alignItems: 'center', justifyContent: 'center',
  },
  logoText: { color: Colors.white, fontSize: 38, fontWeight: 'bold' },
  brand: {
    textAlign: 'center', fontSize: 28, fontWeight: 'bold',
    color: Colors.secondary, marginTop: 12,
  },
  subtitle: {
    textAlign: 'center', color: Colors.textSecondary,
    marginTop: 6, marginBottom: 25,
  },
  card: {
    backgroundColor: Colors.white, padding: 22,
    borderRadius: 20, elevation: 3,
  },
  heading: {
    fontSize: 21, fontWeight: 'bold',
    color: Colors.secondary, marginBottom: 24,
  },
  footer: {
    flexDirection: 'row', justifyContent: 'center', marginTop: 20,
  },
  footerText: { color: Colors.textSecondary },
  link: { color: Colors.primary, fontWeight: 'bold' },
});
