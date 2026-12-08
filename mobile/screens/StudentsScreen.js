import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Colors from '../constants/Colors';

const STUDENTS_KEY = '@mobiledev_students';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  course: '',
};

export default function StudentsScreen() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadStudents = useCallback(async () => {
    try {
      setLoading(true);
      const savedStudents = await AsyncStorage.getItem(STUDENTS_KEY);
      const parsedStudents = savedStudents ? JSON.parse(savedStudents) : [];
      setStudents(Array.isArray(parsedStudents) ? parsedStudents : []);
    } catch (error) {
      Alert.alert('Error', 'Could not load saved students.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      setFilteredStudents(students);
      return;
    }

    setFilteredStudents(
      students.filter((student) =>
        [student.name, student.email, student.phone, student.course]
          .join(' ')
          .toLowerCase()
          .includes(normalizedSearch)
      )
    );
  }, [search, students]);

  const saveStudents = async (nextStudents) => {
    await AsyncStorage.setItem(STUDENTS_KEY, JSON.stringify(nextStudents));
    setStudents(nextStudents);
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setForm(EMPTY_FORM);
    setModalVisible(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setForm({
      name: student.name || '',
      email: student.email || '',
      phone: student.phone || '',
      course: student.course || '',
    });
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingStudent(null);
    setForm(EMPTY_FORM);
  };

  const updateForm = (field, value) => {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  };

  const validateForm = () => {
    if (!form.name.trim()) return 'Student name is required.';
    if (!form.email.trim()) return 'Email address is required.';

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(form.email.trim())) {
      return 'Enter a valid email address.';
    }

    if (!form.course.trim()) return 'Course is required.';

    const duplicate = students.find(
      (student) =>
        student.email.toLowerCase() === form.email.trim().toLowerCase() &&
        (!editingStudent || student.id !== editingStudent.id)
    );

    if (duplicate) return 'A student with this email already exists.';
    return null;
  };

  const handleSave = async () => {
    const error = validateForm();
    if (error) {
      Alert.alert('Check Details', error);
      return;
    }

    try {
      let nextStudents;

      if (editingStudent) {
        nextStudents = students.map((student) =>
          student.id === editingStudent.id
            ? {
                ...student,
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                course: form.course.trim(),
                updatedAt: new Date().toISOString(),
              }
            : student
        );
      } else {
        const newStudent = {
          id: Date.now().toString(),
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          course: form.course.trim(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        nextStudents = [newStudent, ...students];
      }

      await saveStudents(nextStudents);
      const wasEditing = Boolean(editingStudent);
      closeModal();
      Alert.alert(
        'Success',
        wasEditing ? 'Student updated successfully.' : 'Student added successfully.'
      );
    } catch (error) {
      Alert.alert('Error', 'Could not save the student.');
    }
  };

  const deleteStudent = (student) => {
    Alert.alert(
      'Delete Student',
      `Delete ${student.name}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const nextStudents = students.filter((item) => item.id !== student.id);
              await saveStudents(nextStudents);
              Alert.alert('Deleted', `${student.name} was deleted.`);
            } catch (error) {
              Alert.alert('Error', 'Could not delete the student.');
            }
          },
        },
      ]
    );
  };

  const renderStudent = ({ item }) => (
    <View style={styles.studentCard}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {item.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.studentInfo}>
        <Text style={styles.studentName}>{item.name}</Text>
        <Text style={styles.studentDetail}>{item.email}</Text>
        {item.phone ? (
          <Text style={styles.studentDetail}>{item.phone}</Text>
        ) : null}
        <View style={styles.courseBadge}>
          <Text style={styles.courseText}>{item.course}</Text>
        </View>
      </View>

      <View style={styles.cardActions}>
        <Pressable
          style={styles.editButton}
          onPress={() => openEditModal(item)}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${item.name}`}
        >
          <Text style={styles.editButtonText}>Edit</Text>
        </Pressable>
        <Pressable
          style={styles.deleteButton}
          onPress={() => deleteStudent(item)}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${item.name}`}
        >
          <Text style={styles.deleteButtonText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Students</Text>
          <Text style={styles.subtitle}>
            {students.length} {students.length === 1 ? 'student' : 'students'} enrolled
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={openAddModal}
          accessibilityRole="button"
          accessibilityLabel="Add student"
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.searchInput}
        value={search}
        onChangeText={setSearch}
        placeholder="Search name, email, phone, or course"
        placeholderTextColor={Colors.textSecondary}
        autoCapitalize="none"
      />

      <FlatList
        data={filteredStudents}
        keyExtractor={(item) => item.id}
        renderItem={renderStudent}
        contentContainerStyle={
          filteredStudents.length === 0 ? styles.emptyList : styles.list
        }
        refreshing={loading}
        onRefresh={loadStudents}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={!loading ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>S</Text>
            <Text style={styles.emptyTitle}>
              {search ? 'No matching students' : 'No students yet'}
            </Text>
            <Text style={styles.emptyText}>
              {search
                ? 'Try using a different search term.'
                : 'Tap Add to create your first student.'}
            </Text>
          </View>
        ) : null}
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={closeModal} />

          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingStudent ? 'Edit Student' : 'Add Student'}
              </Text>
              <Pressable onPress={closeModal} accessibilityRole="button">
                <Text style={styles.closeText}>Close</Text>
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>Full Name *</Text>
            <TextInput
              style={styles.fieldInput}
              value={form.name}
              onChangeText={(value) => updateForm('name', value)}
              placeholder="Enter student name"
              placeholderTextColor={Colors.textSecondary}
            />

            <Text style={styles.fieldLabel}>Email Address *</Text>
            <TextInput
              style={styles.fieldInput}
              value={form.email}
              onChangeText={(value) => updateForm('email', value)}
              placeholder="student@example.com"
              placeholderTextColor={Colors.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.fieldLabel}>Phone Number</Text>
            <TextInput
              style={styles.fieldInput}
              value={form.phone}
              onChangeText={(value) => updateForm('phone', value)}
              placeholder="Enter phone number"
              placeholderTextColor={Colors.textSecondary}
              keyboardType="phone-pad"
            />

            <Text style={styles.fieldLabel}>Course *</Text>
            <TextInput
              style={styles.fieldInput}
              value={form.course}
              onChangeText={(value) => updateForm('course', value)}
              placeholder="Enter course name"
              placeholderTextColor={Colors.textSecondary}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={closeModal}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>
                  {editingStudent ? 'Update' : 'Save'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.secondary,
  },
  subtitle: {
    marginTop: 4,
    color: Colors.textSecondary,
    fontSize: 14,
  },
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addButtonText: {
    color: Colors.white,
    fontWeight: '700',
  },
  searchInput: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    color: Colors.text,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 12,
  },
  list: {
    paddingBottom: 24,
  },
  emptyList: {
    flexGrow: 1,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '800',
  },
  studentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  studentName: {
    color: Colors.secondary,
    fontSize: 16,
    fontWeight: '700',
  },
  studentDetail: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  courseBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.background,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 7,
  },
  courseText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  cardActions: {
    marginLeft: 8,
  },
  editButton: {
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  editButtonText: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  deleteButton: {
    marginTop: 6,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  deleteButtonText: {
    color: Colors.danger,
    fontWeight: '700',
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.primary,
    color: Colors.white,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 28,
    fontWeight: '800',
    overflow: 'hidden',
  },
  emptyTitle: {
    marginTop: 14,
    color: Colors.secondary,
    fontSize: 18,
    fontWeight: '700',
  },
  emptyText: {
    marginTop: 6,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(16, 19, 46, 0.45)',
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    color: Colors.secondary,
    fontSize: 21,
    fontWeight: '800',
  },
  closeText: {
    color: Colors.primary,
    fontWeight: '700',
  },
  fieldLabel: {
    color: Colors.text,
    fontWeight: '600',
    fontSize: 13,
    marginBottom: 7,
  },
  fieldInput: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    color: Colors.text,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 4,
  },
  modalButton: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelButtonText: {
    color: Colors.secondary,
    fontWeight: '700',
  },
  saveButton: {
    marginLeft: 8,
    backgroundColor: Colors.primary,
  },
  saveButtonText: {
    color: Colors.white,
    fontWeight: '700',
  },
});