
import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, Modal, Alert, ActivityIndicator,
} from 'react-native';

import Colors from '../constants/Colors';
import CustomButton from '../components/CustomButton';
import {
  getTasks, createTask, updateTask, deleteTask,
} from '../services/api';

export default function TasksScreen() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getTasks();
      setTasks(Array.isArray(data) ? data : data.results || []);
    } catch (error) {
      Alert.alert('Error', 'Unable to load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const openForm = (task = null) => {
    setEditingId(task?.id || null);
    setTitle(task?.title || '');
    setDescription(task?.description || '');
    setPriority(task?.priority || 'medium');
    setModalVisible(true);
  };

  const saveTask = async () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Enter a task title.');
      return;
    }

    const data = { title: title.trim(), description, priority };

    try {
      if (editingId) {
        await updateTask(editingId, data);
      } else {
        await createTask(data);
      }

      setModalVisible(false);
      loadTasks();
    } catch (error) {
      Alert.alert('Error', 'Unable to save task. Check your API fields.');
    }
  };

  const toggleTask = async (task) => {
    try {
      const completed =
        task.completed === true || task.status === 'completed';

      await updateTask(task.id, {
        ...task,
        completed: !completed,
        status: completed ? 'pending' : 'completed',
      });

      loadTasks();
    } catch (error) {
      Alert.alert('Error', 'Unable to update task status.');
    }
  };

  const removeTask = (id) => {
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask(id);
            loadTasks();
          } catch (error) {
            Alert.alert('Error', 'Unable to delete task.');
          }
        },
      },
    ]);
  };

  const renderTask = ({ item }) => {
    const completed =
      item.completed === true || item.status === 'completed';

    return (
      <View style={styles.card}>
        <View style={styles.taskHeader}>
          <TouchableOpacity
            style={[styles.check, completed && styles.checked]}
            onPress={() => toggleTask(item)}
          >
            <Text style={styles.checkText}>{completed ? '✓' : ''}</Text>
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={[styles.taskTitle, completed && styles.strike]}>
              {item.title}
            </Text>
            <Text style={styles.description}>
              {item.description || 'No description'}
            </Text>
          </View>
        </View>

        <View style={styles.taskFooter}>
          <Text style={styles.priority}>
            Priority: {item.priority || 'medium'}
          </Text>

          <View style={styles.actions}>
            <TouchableOpacity onPress={() => openForm(item)}>
              <Text style={styles.edit}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => removeTask(item.id)}>
              <Text style={styles.delete}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My Tasks</Text>
          <Text style={styles.subtitle}>Organize your daily work</Text>
        </View>

        <TouchableOpacity style={styles.addButton} onPress={() => openForm()}>
          <Text style={styles.addText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderTask}
          onRefresh={loadTasks}
          refreshing={loading}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <Text style={styles.empty}>No tasks available. Add a task!</Text>
          }
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackground}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>
              {editingId ? 'Edit Task' : 'Create Task'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Task title"
              value={title}
              onChangeText={setTitle}
            />

            <TextInput
              style={[styles.input, styles.multiline]}
              placeholder="Description"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <Text style={styles.label}>Priority</Text>

            <View style={styles.priorityOptions}>
              {['low', 'medium', 'high'].map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() => setPriority(item)}
                  style={[
                    styles.priorityButton,
                    priority === item && styles.prioritySelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.priorityOptionText,
                      priority === item && styles.prioritySelectedText,
                    ]}
                  >
                    {item.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <CustomButton title="Save Task" onPress={saveTask} />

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
  taskHeader: { flexDirection: 'row', alignItems: 'center' },
  check: {
    width: 25, height: 25, borderRadius: 8,
    borderWidth: 2, borderColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  checked: { backgroundColor: Colors.primary },
  checkText: { color: Colors.white, fontWeight: 'bold' },
  taskTitle: { fontSize: 16, fontWeight: 'bold', color: Colors.secondary },
  strike: { textDecorationLine: 'line-through', color: Colors.textSecondary },
  description: { color: Colors.textSecondary, marginTop: 5 },
  taskFooter: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 17,
  },
  priority: { color: Colors.textSecondary, fontSize: 12 },
  actions: { flexDirection: 'row', gap: 18 },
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
  multiline: { minHeight: 85, textAlignVertical: 'top' },
  label: { fontWeight: '600', color: Colors.secondary, marginBottom: 10 },
  priorityOptions: { flexDirection: 'row', gap: 8, marginBottom: 15 },
  priorityButton: {
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: 10, flex: 1, alignItems: 'center',
  },
  prioritySelected: {
    backgroundColor: Colors.primary, borderColor: Colors.primary,
  },
  priorityOptionText: { color: Colors.textSecondary, fontSize: 11 },
  prioritySelectedText: { color: Colors.white, fontWeight: 'bold' },
  cancel: {
    textAlign: 'center', color: Colors.textSecondary,
    marginTop: 14, fontWeight: '600',
  },
});
