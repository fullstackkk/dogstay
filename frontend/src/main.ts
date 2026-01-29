import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import './styles/main.css';

// Initialize Telegram WebApp
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  
  // Set header color
  tg.setHeaderColor('#e97420');
  tg.setBackgroundColor('#ffffff');
}

const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount('#app');

