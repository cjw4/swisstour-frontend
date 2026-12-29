import { InjectionToken } from '@angular/core';
import { version } from '../../package.json';

export interface AppSettings {
  title: string;
  version: string;
  baseUrl: string;
  apiUrl: string;
  currentYear: number;
  eventYear: number;
}

export const appSettings: AppSettings = {
  title: 'Swisstour Discgolf',
  version,
  baseUrl: 'http://localhost:8080',
  apiUrl: 'http://localhost:8080/api',
  currentYear: 2026,
  eventYear: 2026
};

export const APP_SETTINGS = new InjectionToken<AppSettings>('app.settings');
