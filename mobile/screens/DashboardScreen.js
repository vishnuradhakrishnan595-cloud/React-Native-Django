
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, RefreshControl,
} from 'react-native';

import Colors from '../constants/Colors';
import { getStudents, getTasks } from '../services/api';

export default function DashboardScreen({ navigation }) {
  const [students, setStudents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = async () => {
    try {
      const [studentData, taskData] = await Promise.all([
        getStudents(),
        getTasks(),
      ]);

      setStudents(Array.isArray(studentData) ? studentData : studentData.results || []);
      setTasks(Array.isArray(taskData) ? taskData : taskData.results || []);
    } catch (error) {
      console.log('Dashboard error:', error.message);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadDashboard);
    return unsubscribe;
  }, [navigation]);

  const completed = tasks.filter(
    task => task.completed === true || task.status === 'completed'
  ).length;

  const Card = ({ title, value, onPress }) => (
    <TouchableOpacity style={styles.statCard} onPress={onPress}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.cardLink}>View details →</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.page}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={async () => {
          setRefreshing(true);
          await loadDashboard();
          setRefreshing(false);
        }} />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back!</Text>
          <Text style={styles.heading}>Dashboard</Text>
        </View>

        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.profileText}>U</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>MobileDev</Text>
        <Text style={styles.bannerText}>
          Manage your students and tasks in one place.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Overview</Text>

      <View style={styles.grid}>
        <Card
          title="Total Students"
          value={students.length}
          onPress={() => navigation.navigate('Students')}
        />
        <Card
          title="Total Tasks"
          value={tasks.length}
          onPress={() => navigation.navigate('Tasks')}
        />
        <Card
          title="Completed"
          value={completed}
          onPress={() => navigation.navigate('Tasks')}
        />
        <Card
          title="Pending"
          value={tasks.length - completed}
          onPress={() => navigation.navigate('Tasks')}
        />
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <TouchableOpacity
        style={styles.action}
        onPress={() => navigation.navigate('Students')}
      >
        <Text style={styles.actionTitle}>Manage Students</Text>
        <Text style={styles.actionDescription}>Add, edit and view students</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.action}
        onPress={() => navigation.navigate('Tasks')}
      >
        <Text style={styles.actionTitle}>Manage Tasks</Text>
        <Text style={styles.actionDescription}>Track your daily activities</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background, padding: 20 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 35, marginBottom: 22,
  },
  greeting: { color: Colors.textSecondary, fontSize: 14 },
  heading: { color: Colors.secondary, fontSize: 27, fontWeight: 'bold' },
  profileButton: {
    width: 45, height: 45, borderRadius: 15,
    backgroundColor: Colors.primary, alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: { color: Colors.white, fontSize: 20, fontWeight: 'bold' },
  banner: {
    backgroundColor: Colors.secondary, padding: 24,
    borderRadius: 18, marginBottom: 25,
  },
  bannerTitle: { color: Colors.white, fontSize: 23, fontWeight: 'bold' },
  bannerText: { color: '#DCE3F5', marginTop: 8, lineHeight: 21 },
  sectionTitle: {
    fontSize: 19, fontWeight: 'bold',
    color: Colors.secondary, marginBottom: 14,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 25 },
  statCard: {
    width: '48%', flexGrow: 1, backgroundColor: Colors.white,
    padding: 17, borderRadius: 15, elevation: 2,
  },
  statValue: { fontSize: 28, fontWeight: 'bold', color: Colors.primary },
  statTitle: { fontSize: 13, color: Colors.secondary, marginTop: 5 },
  cardLink: { fontSize: 11, color: Colors.textSecondary, marginTop: 12 },
  action: {
    backgroundColor: Colors.white, padding: 18,
    borderRadius: 14, marginBottom: 12,
  },
  actionTitle: { fontSize: 16, fontWeight: 'bold', color: Colors.secondary },
  actionDescription: { color: Colors.textSecondary, marginTop: 5 },
});
