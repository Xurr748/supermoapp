// services/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SpinRecord } from '@/types';

const KEYS = {
  BALANCE: 'SLOT_BALANCE',
  HISTORY: 'SLOT_HISTORY',
};

export const StorageService = {
  // ดึงยอดเงิน (ถ้าไม่มีให้เริ่ม 1000)
  getBalance: async (): Promise<number> => {
    try {
      const val = await AsyncStorage.getItem(KEYS.BALANCE);
      return val ? parseInt(val, 10) : 100;
    } catch (e) {
      return 100;
    }
  },

  // บันทึกยอดเงิน
  saveBalance: async (balance: number) => {
    try {
      await AsyncStorage.setItem(KEYS.BALANCE, balance.toString());
    } catch (e) {
      console.error('Error saving balance', e);
    }
  },

  // ดึงประวัติการเล่น
  getHistory: async (): Promise<SpinRecord[]> => {
    try {
      const val = await AsyncStorage.getItem(KEYS.HISTORY);
      return val ? JSON.parse(val) : [];
    } catch (e) {
      return [];
    }
  },

  // เพิ่มประวัติใหม่ลงไปบนสุด
  addHistory: async (record: SpinRecord) => {
    try {
      const current = await StorageService.getHistory();
      const updated = [record, ...current].slice(0, 50); // เก็บแค่ 50 ตาล่าสุด
      await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(updated));
    } catch (e) {
      console.error('Error saving history', e);
    }
  },
};