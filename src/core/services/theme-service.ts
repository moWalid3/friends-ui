import { computed, Service, signal } from '@angular/core';

@Service()
export class ThemeService {
  private theme = signal<'dark' | 'light'>('light');
  isDarkMode = computed(() => this.theme() === 'dark');

  constructor() {
    this.initializeDarkMode();
  }

  private initializeDarkMode() {
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme === 'dark') {
      this.theme.set('dark');
      document.querySelector('html')?.classList.add('my-app-dark');
    } else {
      this.theme.set('light');
      document.querySelector('html')?.classList.remove('my-app-dark');
    }
  }

  toggleDarkMode() {
    this.theme.update((theme) => (theme === 'dark' ? 'light' : 'dark'));
    localStorage.setItem('theme', this.theme());
    const element = document.querySelector('html');
    element?.classList.toggle('my-app-dark');
  }
}
