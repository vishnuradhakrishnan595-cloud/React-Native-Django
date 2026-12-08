
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert,
} from 'react-native';

import Colors from '../constants/Colors';
import CustomButton from '../components/CustomButton';
import { getProfile, logoutUser } from '../services/api';

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getProfile();
        setProfile(data);
      } catch (error) {
        Alert.alert('Error', 'Unable to load profile information.');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logoutUser();
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <Text style={styles.title}>My Profile</Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(profile?.first_name || profile?.username || 'U')
              .charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.name}>
          {profile?.first_name || profile?.username || 'User'}
        </Text>

        <Text style={styles.email}>
          {profile?.email || 'Email not available'}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.label}>Username</Text>
        <Text style={styles.value}>{profile?.username || '-'}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>First Name</Text>
        <Text style={styles.value}>{profile?.first_name || '-'}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>Email Address</Text>
        <Text style={styles.value}>{profile?.email || '-'}</Text>
      </View>

      <CustomButton title="Logout" onPress={handleLogout} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background, padding: 22 },
  center: {
    flex: 1, justifyContent: 'center',
    alignItems: 'center', backgroundColor: Colors.background,
  },
  title: {
    fontSize: 27, fontWeight: 'bold',
    color: Colors.secondary, marginTop: 35, marginBottom: 22,
  },
  profileCard: {
    backgroundColor: Colors.secondary, borderRadius: 18,
    alignItems: 'center', padding: 25,
  },
  avatar: {
    width: 75, height: 75, borderRadius: 25,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: Colors.white, fontSize: 32, fontWeight: 'bold' },
  name: { color: Colors.white, fontSize: 21, fontWeight: 'bold', marginTop: 15 },
  email: { color: '#DCE3F5', marginTop: 6 },
  infoCard: {
    backgroundColor: Colors.white, padding: 20,
    borderRadius: 15, marginVertical: 20,
  },
  label: { color: Colors.textSecondary, fontSize: 12 },
  value: {
    color: Colors.secondary, fontSize: 15,
    fontWeight: '600', marginTop: 5,
  },
  divider: {
    height: 1, backgroundColor: Colors.border, marginVertical: 15,
  },
});
