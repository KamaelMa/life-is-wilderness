import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, SafeAreaView, StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Markdown from 'react-native-markdown-display';
import { getAllNotes, extractTitle } from '../utils/storage';
import { pickRandom } from '../utils/random';

export default function HomeScreen({ navigation }) {
  const [card, setCard] = useState(null);
  const [notes, setNotes] = useState([]);
  const [empty, setEmpty] = useState(false);

  const loadAndPick = useCallback(async () => {
    const all = await getAllNotes();
    setNotes(all);
    if (all.length === 0) {
      setEmpty(true);
      setCard(null);
    } else {
      setEmpty(false);
      setCard(pickRandom(all));
    }
  }, []);

  useFocusEffect(loadAndPick);

  const shuffle = () => {
    if (notes.length === 0) return;
    setCard(pickRandom(notes));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      {/* 顶部栏 */}
      <View style={styles.header}>
        <Text style={styles.title}>人生是旷野</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Browse')}>
          <Text style={styles.headerBtn}>全部</Text>
        </TouchableOpacity>
      </View>

      {/* 卡片区 */}
      <View style={styles.cardArea}>
        {empty ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>还没有任何想法</Text>
            <Text style={styles.emptyHint}>点击下方 + 开始记录</Text>
          </View>
        ) : card ? (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Edit', { filename: card.filename })}
          >
            <ScrollView>
              <Text style={styles.cardTitle}>{extractTitle(card.content)}</Text>
              <Markdown style={markdownStyles}>{card.content}</Markdown>
            </ScrollView>
            <Text style={styles.cardHint}>点击编辑</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* 底部操作栏 */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.shuffleBtn} onPress={shuffle} disabled={empty}>
          <Text style={styles.shuffleBtnText}>换一张</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('Edit', { filename: null })}
        >
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5F2' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14,
  },
  title: { fontSize: 20, fontWeight: '700', color: '#1A1A1A' },
  headerBtn: { fontSize: 15, color: '#888' },
  cardArea: {
    flex: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12,
  },
  card: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16,
    padding: 20, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08,
    shadowRadius: 8, elevation: 3,
  },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#1A1A1A', marginBottom: 10 },
  cardHint: { fontSize: 12, color: '#ccc', textAlign: 'right', marginTop: 8 },
  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 18, color: '#888', marginBottom: 8 },
  emptyHint: { fontSize: 14, color: '#bbb' },
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 24, paddingTop: 8,
  },
  shuffleBtn: {
    flex: 1, marginRight: 12, backgroundColor: '#E8E4DF',
    borderRadius: 12, paddingVertical: 14, alignItems: 'center',
  },
  shuffleBtnText: { fontSize: 16, color: '#555', fontWeight: '600' },
  addBtn: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#1A1A1A', justifyContent: 'center', alignItems: 'center',
  },
  addBtnText: { fontSize: 28, color: '#fff', lineHeight: 32 },
});

const markdownStyles = {
  body: { fontSize: 15, color: '#444', lineHeight: 22 },
  heading1: { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  heading2: { fontSize: 16, fontWeight: '600', color: '#333' },
};
