import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { CapacitorPedometer } from '@capgo/capacitor-pedometer';

window.PinkLifeNotifications = {
  Capacitor,
  LocalNotifications,
  CapacitorPedometer,
  isNativePlatform: () => Capacitor.isNativePlatform(),
};
