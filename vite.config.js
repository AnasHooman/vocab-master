import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // React 런타임 - 거의 변경 없음 → 장기 캐싱
          'react-vendor': ['react', 'react-dom'],
          // Firebase 서비스별 분리 - 병렬 로딩
          'firebase-app': ['firebase/app'],
          'firebase-auth': ['firebase/auth'],
          'firebase-firestore': ['firebase/firestore'],
          // UI 아이콘 라이브러리
          'lucide-react': ['lucide-react'],
        },
      },
    },
  },
})
