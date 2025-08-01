import React, { useState, useEffect } from 'react';
import { Text, View, StyleSheet, TextInput, FlatList, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { BarChart } from 'react-native-chart-kit';

const moods = ['😃', '😐', '😢', '😡', '🥳'];

function HomeScreen() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState('');

  const saveMood = async () => {
    if (!selectedMood) return;
    const entry = { mood: selectedMood, note, date: new Date().toISOString() };
    const existing = JSON.parse(await AsyncStorage.getItem('moods')) || [];
    await AsyncStorage.setItem('moods', JSON.stringify([entry, ...existing]));
    setSelectedMood(null);
    setNote('');
    alert('Mood saved!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>How are you feeling today?</Text>
      <View style={styles.moodRow}>
        {moods.map((m) => (
          <TouchableOpacity key={m} onPress={() => setSelectedMood(m)} style={[styles.moodBtn, selectedMood === m && styles.selectedMood]}>
            <Text style={styles.mood}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput
        placeholder="Add a note (optional)"
        value={note}
        onChangeText={setNote}
        style={styles.input}
      />
      <TouchableOpacity onPress={saveMood} style={styles.saveBtn}>
        <Text style={styles.saveText}>Save Mood</Text>
      </TouchableOpacity>
    </View>
  );
}

function HistoryScreen() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const load = async () => {
      const stored = JSON.parse(await AsyncStorage.getItem('moods')) || [];
      setHistory(stored);
    };
    load();
  }, []);

  return (
    <FlatList
      data={history}
      keyExtractor={(item, index) => index.toString()}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.mood}>{item.mood}</Text>
          <Text style={styles.note}>{item.note}</Text>
          <Text style={styles.date}>{new Date(item.date).toLocaleString()}</Text>
        </View>
      )}
    />
  );
}

function StatsScreen() {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    const load = async () => {
      const stored = JSON.parse(await AsyncStorage.getItem('moods')) || [];
      const moodCounts = {};

      stored.forEach(entry => {
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
      });

      setCounts(moodCounts);
    };
    load();
  }, []);

  const moodLabels = Object.keys(counts);
  const moodValues = Object.values(counts);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mood Statistics</Text>
      {moodLabels.length > 0 ? (
        <BarChart
          data={{
            labels: moodLabels,
            datasets: [{ data: moodValues }]
          }}
          width={Dimensions.get('window').width - 40}
          height={220}
          yAxisLabel=""
          chartConfig={{
            backgroundColor: '#fff',
            backgroundGradientFrom: '#f3f3f3',
            backgroundGradientTo: '#f3f3f3',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: { borderRadius: 16 },
            propsForBackgroundLines: { stroke: '#ccc' }
          }}
          style={{ borderRadius: 16 }}
        />
      ) : (
        <Text style={{ marginTop: 20 }}>No mood data available.</Text>
      )}
    </ScrollView>
  );
}

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ color, size }) => {
            let iconName;
            if (route.name === 'Home') iconName = 'happy-outline';
            else if (route.name === 'History') iconName = 'time-outline';
            else if (route.name === 'Stats') iconName = 'bar-chart-outline';

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#4CAF50',
          tabBarInactiveTintColor: 'gray',
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="History" component={HistoryScreen} />
        <Tab.Screen name="Stats" component={StatsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 20 },
  moodRow: { flexDirection: 'row', marginBottom: 20 },
  moodBtn: { padding: 10, margin: 5, borderRadius: 10, backgroundColor: '#eee' },
  selectedMood: { backgroundColor: '#ffc' },
  mood: { fontSize: 30 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 10, padding: 10, width: '100%', marginBottom: 10 },
  saveBtn: { backgroundColor: '#704cafff', padding: 12, borderRadius: 10 },
  saveText: { color: 'white', fontWeight: 'bold' },
  list: { padding: 20 },
  card: { backgroundColor: '#89c05aff', padding: 15, marginVertical: 8, borderRadius: 9 },
  note: { fontSize: 14, marginVertical: 4 },
  date: { fontSize: 20, color: '#888' }
});
