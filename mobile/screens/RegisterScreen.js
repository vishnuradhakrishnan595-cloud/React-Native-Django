
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  Alert, TouchableOpacity,
} from 'react-native';

import Colors from '../constants/Colors';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { registerUser } from '../services/api';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Required', 'Please complete all fields.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('Password', 'Use at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password', 'Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      await registerUser({
        username: email.trim(),
        email: email.trim(),
        first_name: name.trim(),
        password,
        password2: confirmPassword,
      });

      Alert.alert('Success', 'Account created. Please login.', [
        { text: 'Login', onPress: () => navigation.replace('Login') },
      ]);
    } catch (error) {
      const data = error.response?.data;
      const message = data
        ? Object.values(data).flat().join('\n')
        : 'Could not create your account. Check your connection.';

      Alert.alert('Registration Failed', String(message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.subtitle}>Join MobileDev today</Text>

      <View style={styles.card}>
        <CustomInput
          label="Full Name"
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
        />

        <CustomInput
          label="Email Address"
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <CustomInput
          label="Password"
          placeholder="Create a password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          showToggle
          onToggle={() => setShowPassword(!showPassword)}
        />

        <CustomInput
          label="Confirm Password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={!showPassword}
        />

        <CustomButton
          title="Create Account"
          onPress={handleRegister}
          loading={loading}
          disabled={loading}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already registered?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}> Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: {
    fontSize: 28, fontWeight: 'bold',
    color: Colors.secondary, textAlign: 'center',
  },
  subtitle: {
    color: Colors.textSecondary, textAlign: 'center',
    marginTop: 8, marginBottom: 25,
  },
  card: {
    backgroundColor: Colors.white, padding: 22,
    borderRadius: 20, elevation: 3,
  },
  footer: {
    flexDirection: 'row', justifyContent: 'center', marginTop: 20,
  },
  footerText: { color: Colors.textSecondary },
  link: { color: Colors.primary, fontWeight: 'bold' },
});
