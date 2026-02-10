import { defineStore } from 'pinia';

interface AppState {
  sidebar: {
    opened: boolean;
    withoutAnimation: boolean;
  };
  device: 'desktop' | 'mobile';
  size: 'default' | 'large' | 'small';
}

export const useAppStore = defineStore({
  id: 'app',
  state: (): AppState => ({
    sidebar: {
      opened: true,
      withoutAnimation: false,
    },
    device: 'desktop',
    size: 'default',
  }),
  getters: {
    getSidebarStatus(): boolean {
      return this.sidebar.opened;
    },
    getDevice(): string {
      return this.device;
    },
  },
  actions: {
    toggleSidebar() {
      this.sidebar.opened = !this.sidebar.opened;
      this.sidebar.withoutAnimation = false;
    },
    closeSidebar(withoutAnimation: boolean) {
      this.sidebar.opened = false;
      this.sidebar.withoutAnimation = withoutAnimation;
    },
    openSidebar(withoutAnimation: boolean) {
      this.sidebar.opened = true;
      this.sidebar.withoutAnimation = withoutAnimation;
    },
    toggleDevice(device: 'desktop' | 'mobile') {
      this.device = device;
    },
    setSize(size: 'default' | 'large' | 'small') {
      this.size = size;
    },
  },
  persist: {
    paths: ['sidebar', 'size'],
  },
});
