import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, SafeAreaView, Alert, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { getAllNotes, extractTitle, importNotes } from '../utils/storage';

export default function BrowseScreen({ navigation }) {
  const [notes, setNotes] = useState([]);

  useFocusEffect(useCallback(() => {
    getAllNotes().then(setNotes);
  }, []));

  const handleImport = async () => {
    if (Platform.OS === 'web') {
      // Web：用 input[webkitdirectory] 选文件夹
      const input = document.createElement('input');
      input.type = 'file';
      input.multiple = true;
      input.accept = '.md';
      input.webkitdirectory = true;
      input.onchange = async (e) => {
        const files = Array.from(e.target.files).filter(f => f.name.endsWith('.md'));
        if (files.length === 0) return;
        const toImport = await Promise.all(
          files.map(async f => ({
            filename: `${Date.now()}_${f.name}`,
            content: await f.text(),
          }))
        );
        const count = await importNotes(toImport);
        const all = await getAllNotes();
        setNotes(all);
        Alert.alert('导入完成', `成功导入 ${count} 个文件`);
      };
      input.click();
    } else {
      // Native：多选 md 文件
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/markdown', 'text/plain'],
        multiple: true,
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const { default: FileSystem } = await import('expo-file-system');
      const toImport = await Promise.all(
        result.assets
          .filter(a => a.name.endsWith('.md'))
          .map(async a => ({
            filename: `${Date.now()}_${a.name}`,
            content: await FileSystem.readAsStringAsync(a.uri),
          }))
      );
      const count = await importNotes(toImport);
      const all = await getAllNotes();
      setNotes(all);
      Alert.alert('导入完成', `成功导入 ${count} 个文件`);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate('Edit', { filename: item.filename })}
    >
      <Text style={styles.itemTitle} numberOfLines={1}>{extractTitle(item.content)}</Text>
      <Text style={styles.itemPreview} numberOfLines={2}>
        {item.content.replace(/^#+\s*.+\n?/, '').trim() || '（空）'}
      </Text>
      <Text style={styles.itemDate}>
        {new Date(parseInt(item.filename)).toLocaleDateString('zh-CN')}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>全部记录 ({notes.length})</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={handleImport} style={styles.importBtn}>
            <Text style={styles.importBtnText}>导入</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Edit', { filename: null })}>
            <Text style={styles.addBtn}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={notes}
        keyExtractor={item => item.filename}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>还没有任何记录</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5F2' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#ECECEC',
  },
  backBtn: { fontSize: 22, color: '#555' },
  title: { fontSize: 17, fontWeight: '600', color: '#1A1A1A' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  importBtn: {
    paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: '#E8E4DF', borderRadius: 8,
  },
  importBtnText: { fontSize: 14, color: '#555' },
  addBtn: { fontSize: 26, color: '#1A1A1A', fontWeight: '300' },
  list: { padding: 16 },
  item: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16,
    marginBottom: 10, shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05,
    shadowRadius: 4, elevation: 2,
  },
  itemTitle: { fontSize: 16, fontWeight: '600', color: '#1A1A1A', marginBottom: 4 },
  itemPreview: { fontSize: 14, color: '#888', lineHeight: 20, marginBottom: 6 },
  itemDate: { fontSize: 12, color: '#bbb' },
  empty: { flex: 1, alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 16, color: '#bbb' },
});
