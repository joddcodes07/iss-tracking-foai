import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set) => ({
      // Theme
      theme: 'dark',
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      
      // Chat History
      chatHistory: [],
      addChatMessage: (msg) => set((state) => {
        const newHistory = [...state.chatHistory, msg];
        // Keep only last 30 messages
        if (newHistory.length > 30) {
          return { chatHistory: newHistory.slice(newHistory.length - 30) };
        }
        return { chatHistory: newHistory };
      }),
      clearChatHistory: () => set({ chatHistory: [] }),
    }),
    {
      name: 'dashboard-storage',
      partialize: (state) => ({ theme: state.theme, chatHistory: state.chatHistory }),
    }
  )
);

export const useIssStore = create((set) => ({
  issData: {
    lat: 0,
    lng: 0,
    timestamp: 0,
  },
  issHistory: [], // array of {lat, lng, timestamp} (last 15 points)
  speedHistory: [], // array of {time, speed} (last 30 points)
  currentSpeed: 0,
  nearestPlace: 'Unknown',
  astronauts: [],
  astronautsCount: 0,
  
  setIssData: (data) => set((state) => {
    const newHistory = [...state.issHistory, data];
    if (newHistory.length > 15) newHistory.shift();
    return { issData: data, issHistory: newHistory };
  }),
  setSpeedData: (speed, time) => set((state) => {
    const newSpeedHistory = [...state.speedHistory, { time, speed }];
    if (newSpeedHistory.length > 30) newSpeedHistory.shift();
    return { currentSpeed: speed, speedHistory: newSpeedHistory };
  }),
  setNearestPlace: (place) => set({ nearestPlace: place }),
  setAstronauts: (astronauts) => set({ 
    astronauts, 
    astronautsCount: astronauts.length 
  }),
}));

export const useNewsStore = create((set) => ({
  news: [],
  setNews: (news) => set({ news }),
}));
