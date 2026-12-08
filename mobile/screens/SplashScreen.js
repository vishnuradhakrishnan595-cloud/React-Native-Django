
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Colors from '../constants/Colors';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const token = await AsyncStorage.getItem('access_token');

        setTimeout(() => {
          navigation.replace(token ? 'Dashboard' : 'Login');
        }, 1200);
      } catch (error) {
        navigation.replace('Login');
      }
    };

    checkLogin();
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>M</Text>
      </View>

      <Text style={styles.title}>MobileDev</Text>
      <Text style={styles.subtitle}>Learn. Manage. Grow.</Text>

      <ActivityIndicator
        size="large"
        color={Colors.primary}
        style={styles.loader}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 85,
    height: 85,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: Colors.white,
    fontSize: 45,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: Colors.secondary,
    marginTop: 18,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginTop: 6,
  },
  loader: {
    marginTop: 35,
  },
});
