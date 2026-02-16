<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-box">
        <div class="login-header">
          <img src="/logo.svg" alt="logo" class="logo" />
          <h1 class="title">PetGuard AI</h1>
          <p class="subtitle">智能宠物医院管理系统</p>
        </div>
        
        <a-form
          :model="formData"
          :rules="rules"
          @finish="handleLogin"
          class="login-form"
        >
          <a-form-item name="email">
            <a-input
              v-model:value="formData.email"
              size="large"
              placeholder="请输入邮箱"
            >
              <template #prefix>
                <UserOutlined />
              </template>
            </a-input>
          </a-form-item>
          
          <a-form-item name="password">
            <a-input-password
              v-model:value="formData.password"
              size="large"
              placeholder="请输入密码"
            >
              <template #prefix>
                <LockOutlined />
              </template>
            </a-input-password>
          </a-form-item>
          
          <a-form-item>
            <a-checkbox v-model:checked="formData.rememberMe">
              记住我
            </a-checkbox>
          </a-form-item>
          
          <a-form-item>
            <a-button
              type="primary"
              size="large"
              html-type="submit"
              :loading="loading"
              block
            >
              登录
            </a-button>
          </a-form-item>
        </a-form>
      </div>
    </div>
    
    <div class="footer">
      Copyright © 2024 PetGuard AI. All Rights Reserved.
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue';
import { useUserStore } from '@/store/modules/user';
import { message } from 'ant-design-vue';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);

const formData = reactive({
  email: '',
  password: '',
  rememberMe: false,
});

const rules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
  ],
};

async function handleLogin() {
  loading.value = true;
  
  try {
    await userStore.login({
      email: formData.email,
      password: formData.password,
      rememberMe: formData.rememberMe,
    });
    
    message.success('登录成功');
    
    // 跳转到首页或之前的页面
    const redirect = (route.query.redirect as string) || '/';
    router.push(redirect);
  } catch (error: any) {
    message.error(error.message || '登录失败');
  } finally {
    loading.value = false;
  }
}
</script>

<style lang="less" scoped>
.login-page {
  min-height: 100vh;
  background: #f0f2f5;
  background-image: url('https://gw.alipayobjects.com/zos/rmsportal/TVYTbAXWheQpRcWDaDMu.svg');
  background-repeat: no-repeat;
  background-position: center 110px;
  background-size: 100%;
  
  .login-container {
    padding: 120px 0 144px;
    
    .login-box {
      width: 400px;
      margin: 0 auto;
      background: #fff;
      padding: 40px;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      
      .login-header {
        text-align: center;
        margin-bottom: 40px;
        
        .logo {
          width: 64px;
          height: 64px;
          margin-bottom: 16px;
        }
        
        .title {
          font-size: 24px;
          font-weight: 600;
          color: rgba(0, 0, 0, 0.85);
          margin: 0 0 8px;
        }
        
        .subtitle {
          font-size: 14px;
          color: rgba(0, 0, 0, 0.45);
          margin: 0;
        }
      }
      
      .login-form {
        :deep(.ant-input-affix-wrapper) {
          height: 40px;
        }
        
        .ant-btn {
          height: 40px;
          font-size: 16px;
        }
      }
    }
  }
  
  .footer {
    text-align: center;
    padding: 24px;
    color: rgba(0, 0, 0, 0.45);
    font-size: 14px;
  }
}
</style>
