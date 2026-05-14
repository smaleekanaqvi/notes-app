import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, Alert, StatusBar, SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const data = await AsyncStorage.getItem('notes');
      if (data) setNotes(JSON.parse(data));
    } catch (e) {
      console.log('Error loading notes');
    }
  };

  const saveToStorage = async (updatedNotes) => {
    try {
      await AsyncStorage.setItem('notes', JSON.stringify(updatedNotes));
    } catch (e) {
      console.log('Error saving notes');
    }
  };

  const handleSave = () => {
    if (!title.trim() && !body.trim()) {
      Alert.alert('Empty Note', 'Please write something!');
      return;
    }
    let updatedNotes;
    if (editingId) {
      updatedNotes = notes.map(n =>
        n.id === editingId ? { ...n, title, body } : n
      );
    } else {
      const newNote = {
        id: Date.now().toString(),
        title,
        body,
        date: new Date().toLocaleDateString(),
      };
      updatedNotes = [newNote, ...notes];
    }
    setNotes(updatedNotes);
    saveToStorage(updatedNotes);
    setTitle('');
    setBody('');
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (note) => {
    setTitle(note.title);
    setBody(note.body);
    setEditingId(note.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete', 'Delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => {
          const updatedNotes = notes.filter(n => n.id !== id);
          setNotes(updatedNotes);
          saveToStorage(updatedNotes);
        }
      }
    ]);
  };

  const handleCancel = () => {
    setTitle('');
    setBody('');
    setEditingId(null);
    setShowForm(false);
  };

  if (showForm) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor="#4F46E5" barStyle="light-content" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{editingId ? 'Edit Note' : 'New Note'}</Text>
        </View>
        <View style={styles.form}>
          <TextInput
            style={styles.titleInput}
            placeholder="Title..."
            placeholderTextColor="#9CA3AF"
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={styles.bodyInput}
            placeholder="Write your note here..."
            placeholderTextColor="#9CA3AF"
            value={body}
            onChangeText={setBody}
            multiline
            textAlignVertical="top"
          />
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Note</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#4F46E5" barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Notes</Text>
        <Text style={styles.noteCount}>{notes.length} notes</Text>
      </View>
      {notes.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📝</Text>
          <Text style={styles.emptyText}>No notes yet!</Text>
          <Text style={styles.emptySubText}>Tap + to add your first note</Text>
        </View>
      ) : (
        <FlatList
          data={notes}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.title || 'Untitled'}</Text>
                <Text style={styles.cardDate}>{item.date}</Text>
              </View>
              <Text style={styles.cardBody} numberOfLines={2}>{item.body || 'No content'}</Text>
              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item)}>
                  <Text style={styles.editBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                  <Text style={styles.deleteBtnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
      <TouchableOpacity style={styles.fab} onPress={() => setShowForm(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5FF' },
  header: { backgroundColor: '#4F46E5', padding: 20, paddingTop: 40, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  noteCount: { color: '#C7D2FE', fontSize: 14 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyIcon: { fontSize: 60, marginBottom: 16 },
  emptyText: { fontSize: 22, fontWeight: 'bold', color: '#4F46E5' },
  emptySubText: { fontSize: 14, color: '#9CA3AF', marginTop: 8 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 3 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#1F2937', flex: 1 },
  cardDate: { fontSize: 11, color: '#9CA3AF', marginLeft: 8 },
  cardBody: { fontSize: 13, color: '#6B7280', marginBottom: 12 },
  cardActions: { flexDirection: 'row', gap: 10 },
  editBtn: { backgroundColor: '#EDE9FE', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  editBtnText: { color: '#4F46E5', fontWeight: '600', fontSize: 13 },
  deleteBtn: { backgroundColor: '#FEE2E2', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  deleteBtnText: { color: '#EF4444', fontWeight: '600', fontSize: 13 },
  fab: { position: 'absolute', right: 24, bottom: 32, backgroundColor: '#4F46E5', width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', elevation: 6 },
  fabText: { color: '#fff', fontSize: 32, lineHeight: 36 },
  form: { flex: 1, padding: 20 },
  titleInput: { fontSize: 18, fontWeight: '600', color: '#1F2937', borderBottomWidth: 2, borderBottomColor: '#4F46E5', paddingBottom: 10, marginBottom: 20 },
  bodyInput: { flex: 1, fontSize: 15, color: '#374151', lineHeight: 24, marginBottom: 20 },
  saveBtn: { backgroundColor: '#4F46E5', padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 12 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  cancelBtn: { backgroundColor: '#F3F4F6', padding: 16, borderRadius: 12, alignItems: 'center' },
  cancelBtnText: { color: '#6B7280', fontSize: 16, fontWeight: '600' },
});