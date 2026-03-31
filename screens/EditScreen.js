import React, { useState, useEffect } from 'react';
import {
  View, TextInput, TouchableOpacity, Text, StyleSheet,
  SafeAreaView, ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import Markdown from 'react-native-markdown-display';
import { saveNote, getNote, deleteNote } from '../utils/storage';

export default function EditScreen({ route, navigation }) {
  const { filename } = route.params;
  const isNew = !filename;

  const [content, setContent] = useState('');
  const [preview, setPreview] = useState(false);
  const [saved, setSaved] = useState(false);
  const [currentFilename, setCurrentFilename] = useState(filename);

  useEffect(() => {
    if (!isNew) {
      getNote(filename).then(setContent);
    }
  }, []);

  const save = async () => {
    if (!content.trim()) return;
    const name = await saveNote(content, currentFilename);
    setCurrentFilename(name);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const confirmDelete = () => {
    Alert.alert('删除', '确定删除这条记录吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除', style: 'destructive', onPress: async () => {
          if (currentFilename) await deleteNote(currentFilename);
          navigation.goBack();
        }
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* 顶部栏 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => setPreview(!preview)} style={styles.toggleBtn}>
            <Text style={styles.toggleBtnText}>{preview ? '编辑' : '预览'}</Text>
          </TouchableOpacity>
          {!isNew && (
            <TouchableOpacity onPress={confirmDelete} style={styles.deleteBtn}>
              <Text style={styles.deleteBtnText}>删除</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={save} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>{saved ? '已保存' : '保存'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 内容区 */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {preview ? (
          <ScrollView style={styles.previewArea} contentContainerStyle={styles.previewContent}>
            <Markdown style={markdownStyles}>{content || '*空内容*'}</Markdown>
          </ScrollView>
        ) : (
          <TextInput
            style={styles.editor}
            multiline
            autoFocus={isNew}
            value={content}
            onChangeText={setContent}
            placeholder={'# 标题\n\n写下你的想法...'}
            placeholderTextColor="#bbb"
            textAlignVertical="top"
            scrollEnabled
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5F2' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#ECECEC',
  },
  backBtn: { fontSize: 22, color: '#555', paddingRight: 8 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  toggleBtn: {
    paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: '#E8E4DF', borderRadius: 8,
  },
  toggleBtnText: { fontSize: 14, color: '#555' },
  deleteBtn: {
    paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: '#FFE8E8', borderRadius: 8,
  },
  deleteBtnText: { fontSize: 14, color: '#E05555' },
  saveBtn: {
    paddingHorizontal: 14, paddingVertical: 6,
    backgroundColor: '#1A1A1A', borderRadius: 8,
  },
  saveBtnText: { fontSize: 14, color: '#fff', fontWeight: '600' },
  editor: {
    flex: 1, padding: 20, fontSize: 16,
    color: '#1A1A1A', lineHeight: 26,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  previewArea: { flex: 1 },
  previewContent: { padding: 20 },
});

const markdownStyles = {
  body: { fontSize: 16, color: '#333', lineHeight: 26 },
  heading1: { fontSize: 22, fontWeight: '700', color: '#1A1A1A', marginBottom: 8 },
  heading2: { fontSize: 18, fontWeight: '600', color: '#333' },
  code_block: { backgroundColor: '#F0EDE8', padding: 12, borderRadius: 6 },
};
