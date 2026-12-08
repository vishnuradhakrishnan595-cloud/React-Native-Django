
import React, { useCallback, useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, Modal, Alert, ActivityIndicator,
} from 'react-native';

import Colors from '../constants/Colors';
import CustomButton from '../components/CustomButton';
import {
  getStudents, createStudent, updateStudent, deleteStudent,
} from '../services/api';

export default function StudentsScreen() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState('');

  const loadStudents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getStudents();
      setStudents(Array.isArray(data) ? data : data.results || []);
    } catch (error) {
      Alert.alert('Error', 'Unable to load students.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const openForm = (student = null) => {
    setEditingId(student?.id || null);
    setName(student?.full_name || '');
    setEmail(student?.email || '');
    setPhone(student?.phone || '');
    setCourse(student?.course || '');
    setModalVisible(true);
  };

  const saveStudent = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Required', 'Name and email are required.');
      return;
    }

    const data = {
      full_name: name.trim(),
      email: email.trim(),
      phone,
      course,
    };

    try {
      if (editingId) {
        await updateStudent(editingId, data);
      } else {
        await createStudent(data);
      }

      setModalVisible(false);
      loadStudents();
    } catch (error) {
      Alert.alert('Error', 'Unable to save student. Check your API fields.');
    }
  };

  const removeStudent = (id) => {
    Alert.alert('Delete Student', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteStudent(id);
            loadStudents();
          } catch (error) {
            Alert.alert('Error', 'Unable to delete student.');
          }
        },
      },
    ]);
  };

  const renderStudent = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(item.full_name || 'S').charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.studentName}>{item.full_name}</Text>
          <Text style={styles.studentEmail}>{item.email}</Text>
        </View>
      </View>

      <Text style={styles.detail}>Phone: {item.phone || 'Not provided'}</Text>
      <Text style={styles.detail}>Course: {item.course || 'Not provided'}</Text>

      <View style={styles.actions}>
        <TouchableOpacity onPress={() => openForm(item)}>
          <Text style={styles.edit}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => removeStudent(item.id)}>
          <Text style={styles.delete}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Students</Text>
          <Text style={styles.subtitle}>Manage student records</Text>
        </View>

        <TouchableOpacity style={styles.addButton} onPress={() => openForm()}>
          <Text style={styles.addText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} />
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderStudent}
          onRefresh={loadStudents}
          refreshing={loading}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <Text style={styles.empty}>No students found. Add your first student.</Text>
          }
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackground}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>
              {editingId ? 'Edit Student' : 'Add Student'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Full name"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              style={styles.input}
              placeholder="Phone"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <TextInput
              style={styles.input}
              placeholder="Course"
              value={course}
              onChangeText={setCourse}
            />

            <CustomButton title="Save Student" onPress={saveStudent} />

            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background, padding: 20 },
  header: {
    marginTop: 35, marginBottom: 22,
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 27, fontWeight: 'bold', color: Colors.secondary },
  subtitle: { color: Colors.textSecondary, marginTop: 5 },
  addButton: {
    backgroundColor: Colors.primary, paddingHorizontal: 16,
    paddingVertical: 12, borderRadius: 10,
  },
  addText: { color: Colors.white, fontWeight: 'bold' },
  card: {
    backgroundColor: Colors.white, padding: 17,
    borderRadius: 15, marginBottom: 13,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  avatar: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: Colors.background, justifyContent: 'center',
    alignItems: 'center', marginRight: 12,
  },
  avatarText: { color: Colors.primary, fontSize: 20, fontWeight: 'bold' },
  studentName: { fontSize: 16, fontWeight: 'bold', color: Colors.secondary },
  studentEmail: { fontSize: 13, color: Colors.textSecondary, marginTop: 3 },
  detail: { color: Colors.textSecondary, marginTop: 5 },
  actions: {
    flexDirection: 'row', justifyContent: 'flex-end',
    gap: 22, marginTop: 15,
  },
  edit: { color: Colors.primary, fontWeight: 'bold' },
  delete: { color: Colors.danger, fontWeight: 'bold' },
  empty: { textAlign: 'center', color: Colors.textSecondary, marginTop: 50 },
  modalBackground: {
    flex: 1, backgroundColor: '#0008',
    justifyContent: 'center', padding: 22,
  },
  modal: { backgroundColor: Colors.white, padding: 22, borderRadius: 18 },
  modalTitle: {
    fontSize: 21, fontWeight: 'bold',
    color: Colors.secondary, marginBottom: 20,
  },
  input: {
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: 10, padding: 13, marginBottom: 12,
    color: Colors.text,
  },
  cancel: {
    textAlign: 'center', color: Colors.textSecondary,
    marginTop: 14, fontWeight: '600',
  },
});
