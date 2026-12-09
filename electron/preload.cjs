const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('evrikDesktop', Object.freeze({
  isDesktop: true,
  platform: process.platform,
  appVersion: process.env.npm_package_version || '1.0.0',
}));
