import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.listorry.app',
  appName: 'Listorry',
  webDir: 'build',
  server: {
    androidScheme: 'https'
  },
  android: {
    webContentsDebuggingEnabled: true
  },
  plugins: {
    CapacitorHttp: {
      enabled: true
    }
  }
};

export default config;