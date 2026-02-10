import { createApp } from 'vue';
import App from './App.vue';
import { setupStore } from '@/store';
import { setupRouter } from '@/router';
import Antd from 'ant-design-vue';
import 'ant-design-vue/dist/reset.css';
import 'uno.css';

async function bootstrap() {
  const app = createApp(App);

  // 配置 store
  setupStore(app);

  // 配置路由
  setupRouter(app);

  // 配置 Ant Design Vue
  app.use(Antd);

  app.mount('#app');
}

bootstrap();
