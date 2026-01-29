// app/index.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { StorageService } from '../storage';
import { SpinRecord } from '../types';
import { SlotReel } from '../components/SlotReel'; 
import { WinPopup } from '../components/WinPopup'; 
import { LosePopup } from '../components/LosePopup'; 

const SYMBOLS = ['🍒', '🍋', '🍇', '💎', '7️⃣'];

export default function SlotMachineScreen() {
  const router = useRouter();
  
  const [balance, setBalance] = useState<number>(0);
  const [resultIndexes, setResultIndexes] = useState<number[]>([0, 0, 0]); 
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [reelsFinishedCount, setReelsFinishedCount] = useState(0); 

  // --- State สำหรับ Popup ---
  const [showWinPopup, setShowWinPopup] = useState(false);
  const [showLosePopup, setShowLosePopup] = useState(false);
  const [winAmount, setWinAmount] = useState(0);

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [serverMsg, setServerMsg] = useState<string>('Connecting...');

  useEffect(() => {
    initGame();
  }, []);

  useEffect(() => {
    if (reelsFinishedCount === 3) {
        finishSpin();
    }
  }, [reelsFinishedCount]);


  const initGame = async () => {
    const bal = await StorageService.getBalance();
    setBalance(bal);
    
    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/posts/1');
      const data = await res.json();
      setServerMsg(`Server Online: ID ${data.id}`);
    } catch (error) {
      setServerMsg('Server Offline');
    }
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    }
  };

  const handleSpin = async () => {
    if (balance < 10 || isSpinning) return;

    setIsSpinning(true);
    setReelsFinishedCount(0); 
    setShowWinPopup(false); 
    setShowLosePopup(false);
    
    // หักเงิน
    const newBalance = balance - 10;
    setBalance(newBalance);
    await StorageService.saveBalance(newBalance);

    // ---------------------------------------------------------
    // 🔥 ปรับ Logic การสุ่มให้ยากขึ้น (Weighted Probability) 🔥
    // ---------------------------------------------------------
    const rand = Math.random() * 100; // สุ่มเลข 0-100
    let idx1, idx2, idx3;

    if (rand < 70) { 
      // === 70% : แพ้แน่นอน (Big L) ===
      // บังคับให้สัญลักษณ์ไม่ซ้ำกันเลย 3 ตัว (จะได้ไม่ถูกรางวัล)
      idx1 = Math.floor(Math.random() * SYMBOLS.length);
      do {
        idx2 = Math.floor(Math.random() * SYMBOLS.length);
      } while (idx2 === idx1);
      do {
        idx3 = Math.floor(Math.random() * SYMBOLS.length);
      } while (idx3 === idx1 || idx3 === idx2);

    } else if (rand < 95) {
      // === 25% : รางวัลเล็ก (2 ตัวเหมือน) ===
      const matchSymbol = Math.floor(Math.random() * SYMBOLS.length);
      let diffSymbol;
      do {
        diffSymbol = Math.floor(Math.random() * SYMBOLS.length);
      } while (diffSymbol === matchSymbol);

      // สุ่มว่าจะให้คู่กันตำแหน่งไหน (AAB, ABB, ABA)
      const pattern = Math.random();
      if (pattern < 0.33) { idx1=matchSymbol; idx2=matchSymbol; idx3=diffSymbol; }
      else if (pattern < 0.66) { idx1=diffSymbol; idx2=matchSymbol; idx3=matchSymbol; }
      else { idx1=matchSymbol; idx2=diffSymbol; idx3=matchSymbol; }

    } else {
      // === 5% : แจ็คพอต (3 ตัวเหมือน) ===
      const jackpotSymbol = Math.floor(Math.random() * SYMBOLS.length);
      idx1 = jackpotSymbol;
      idx2 = jackpotSymbol;
      idx3 = jackpotSymbol;
    }
    // ---------------------------------------------------------

    setResultIndexes([idx1, idx2, idx3]);
  };

  const onReelFinished = useCallback(() => {
    setReelsFinishedCount(prev => prev + 1);
  }, []);


  const finishSpin = async () => {
      const r1Sym = SYMBOLS[resultIndexes[0]];
      const r2Sym = SYMBOLS[resultIndexes[1]];
      const r3Sym = SYMBOLS[resultIndexes[2]];
      const finalResultSymbols = [r1Sym, r2Sym, r3Sym];

      // Check Win
      let win = 0;
      if (r1Sym === r2Sym && r2Sym === r3Sym) {
        win = 100; 
      } else if (r1Sym === r2Sym || r2Sym === r3Sym || r1Sym === r3Sym) {
        win = 20;  
      }

      if (win > 0) {
        // --- กรณีชนะ ---
        const currentBal = await StorageService.getBalance(); 
        const winBal = currentBal + win;
        setBalance(winBal);
        await StorageService.saveBalance(winBal);

        setWinAmount(win);
        setShowWinPopup(true);
      } else {
        // --- กรณีแพ้ (Big L) ---
        setShowLosePopup(true);
      }

      // Save History
      const record: SpinRecord = {
        id: Date.now().toString(),
        result: finalResultSymbols,
        winAmount: win,
        timestamp: new Date().toLocaleTimeString(),
        location: location ? {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        } : null
      };
      await StorageService.addHistory(record);

      setIsSpinning(false);
  };


  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
            <Text style={styles.title}>🎰 MO SLOTS</Text>
            <Text style={styles.serverText}>{serverMsg}</Text>
        </View>
        <View style={styles.walletBox}>
            <Text style={styles.balanceLabel}>BALANCE</Text>
            <Text style={styles.balanceValue}>{balance} 💰</Text>
        </View>
      </View>

      <View style={styles.gameSection}>
        
        <View style={styles.slotContainer}>
          <SlotReel 
            symbols={SYMBOLS} 
            finalIndex={resultIndexes[0]} 
            isSpinning={isSpinning}
            delay={0}
            onSpinFinished={onReelFinished}
          />
          <SlotReel 
            symbols={SYMBOLS} 
            finalIndex={resultIndexes[1]} 
            isSpinning={isSpinning}
            delay={200}
            onSpinFinished={onReelFinished}
          />
          <SlotReel 
            symbols={SYMBOLS} 
            finalIndex={resultIndexes[2]} 
            isSpinning={isSpinning}
            delay={400}
            onSpinFinished={onReelFinished}
          />
        </View>

        <View style={styles.controls}>
            <TouchableOpacity 
                style={[styles.spinButton, (isSpinning || balance < 10) && styles.disabledBtn]}
                onPress={handleSpin}
                disabled={isSpinning || balance < 10}
            >
                {isSpinning ? (
                    <ActivityIndicator color="#fff" size="large" />
                ) : (
                    <Text style={styles.spinText}>SPIN (-10💰)</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity 
                style={styles.historyButton}
                onPress={() => router.push('/history')}
                disabled={isSpinning}
            >
                <Text style={styles.historyText}>VIEW LOGS</Text>
            </TouchableOpacity>
        </View>
      </View>

      {/* --- Popup ชนะ --- */}
      <WinPopup 
        visible={showWinPopup} 
        amount={winAmount} 
        onClose={() => setShowWinPopup(false)} 
      />

      {/* --- Popup แพ้ (Big L) --- */}
      <LosePopup 
        visible={showLosePopup} 
        onClose={() => setShowLosePopup(false)} 
      />
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c3e50', padding: 20 },
  header: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 10, paddingHorizontal: 20 
  },
  title: { fontSize: 28, fontWeight: '900', color: '#f1c40f', letterSpacing: 1, fontStyle:'italic' },
  serverText: { color: '#95a5a6', fontSize: 10 },
  walletBox: { alignItems: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)', padding: 10, borderRadius: 10 },
  balanceLabel: { color: '#f39c12', fontSize: 10, fontWeight: 'bold' },
  balanceValue: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  
  gameSection: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  
  slotContainer: { 
    flexDirection: 'row', 
    backgroundColor: '#34495e', 
    padding: 20, 
    borderRadius: 20,
    borderWidth: 5, 
    borderColor: '#c0392b',
    marginRight: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 20,
  },
  
  controls: { justifyContent: 'center', gap: 15 },
  spinButton: { 
    backgroundColor: '#e74c3c', width: 140, height: 70, borderRadius: 35, 
    justifyContent: 'center', alignItems: 'center', elevation: 5,
    borderWidth: 3, borderColor: '#c0392b'
  },
  disabledBtn: { backgroundColor: '#7f8c8d', borderColor: '#95a5a6' },
  spinText: { color: '#fff', fontSize: 20, fontWeight: 'bold', fontStyle:'italic' },
  historyButton: { 
    backgroundColor: '#3498db', width: 140, height: 40, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center' 
  },
  historyText: { color: '#fff', fontWeight: 'bold' }
});