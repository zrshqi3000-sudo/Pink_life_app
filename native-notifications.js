import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

window.PinkLifeNotifications = {
  Capacitor,
  LocalNotifications,
  isNativePlatform: () => Capacitor.isNativePlatform(),
};
