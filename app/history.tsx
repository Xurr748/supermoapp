// app/history.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { StorageService } from '../storage';
import { SpinRecord } from '../types';

export default function HistoryScreen() {
  const router = useRouter();
  const [history, setHistory] = useState<SpinRecord[]>([]);
  const [selectedLoc, setSelectedLoc] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await StorageService.getHistory();
    setHistory(data);
    // ตั้งค่า Default Map เป็นตำแหน่งล่าสุดที่มี
    const lastLoc = data.find(d => d.location)?.location;
    if (lastLoc) setSelectedLoc(lastLoc);
  };

  const renderItem = ({ item }: { item: SpinRecord }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => item.location && setSelectedLoc(item.location)}
    >
      <View style={styles.cardLeft}>
        <Text style={styles.resultEmoji}>{item.result.join('')}</Text>
        <Text style={styles.timestamp}>{item.timestamp}</Text>
      </View>
      <View style={styles.cardRight}>
        <Text style={[styles.amount, { color: item.winAmount > 0 ? '#27ae60' : '#c0392b' }]}>
          {item.winAmount > 0 ? `+${item.winAmount}` : '-10'}
        </Text>
        {item.location && <Text style={styles.gpsIcon}>📍</Text>}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Left Pane: List */}
      <View style={styles.listContainer}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>⬅ BACK</Text>
          </TouchableOpacity>
          <Text style={styles.title}>History Log</Text>
        </View>

        <FlatList
          data={history}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={<Text style={styles.empty}>No records yet.</Text>}
        />
      </View>

      {/* Right Pane: Map */}
      <View style={styles.mapContainer}>
        {selectedLoc ? (
          <MapView
            style={styles.map}
            region={{
              latitude: selectedLoc.latitude,
              longitude: selectedLoc.longitude,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            }}
          >
            <Marker coordinate={selectedLoc} title="Spin Location" />
          </MapView>
        ) : (
          <View style={styles.mapPlaceholder}>
            <Text style={styles.placeholderText}>Select a record with 📍 to view map</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row', backgroundColor: '#ecf0f1' },
  
  // Left List
  listContainer: { flex: 0.4, padding: 15, borderRightWidth: 1, borderColor: '#bdc3c7' },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  backBtn: { backgroundColor: '#7f8c8d', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 5, marginRight: 10 },
  backText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#2c3e50' },
  
  card: { 
    backgroundColor: 'white', padding: 10, marginBottom: 8, borderRadius: 8, 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    elevation: 2 
  },
  cardLeft: { flexDirection: 'column' },
  resultEmoji: { fontSize: 18 },
  timestamp: { fontSize: 10, color: '#95a5a6' },
  cardRight: { alignItems: 'flex-end' },
  amount: { fontWeight: 'bold', fontSize: 16 },
  gpsIcon: { fontSize: 10 },
  empty: { textAlign: 'center', marginTop: 20, color: '#95a5a6' },

  // Right Map
  mapContainer: { flex: 0.6, padding: 10 },
  map: { width: '100%', height: '100%', borderRadius: 10 },
  mapPlaceholder: { 
    flex: 1, backgroundColor: '#bdc3c7', borderRadius: 10, 
    justifyContent: 'center', alignItems: 'center' 
  },
  placeholderText: { color: 'white', fontWeight: 'bold' }
});