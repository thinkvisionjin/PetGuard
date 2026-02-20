import { MockMethod } from 'vite-plugin-mock';

const petNames = [
  '小白', '豆豆', '咪咪', '旺财', '小黑', '大黄', '毛毛', '球球',
  '可乐', '雪碧', '奶茶', '布丁', '蛋糕', '果果', '乐乐', '悠悠',
];

const ownerNames = ['张三', '李四', '王五', '赵六', '刘七', '陈八', '杨九', '周十'];
const speciesList = ['dog', 'cat', 'bird', 'rabbit'];
const dogBreeds = ['金毛', '哈士奇', '拉布拉多', '泰迪', '柯基'];
const catBreeds = ['英短', '美短', '布偶', '缅因', '波斯'];
const doctorNames = ['李医生', '陈医生', '王医生', '张医生', '刘医生'];

function randomPick(arr: any[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generatePet(id?: number) {
  const species = randomPick(speciesList);
  const breed = species === 'dog' ? randomPick(dogBreeds) : randomPick(catBreeds);
  const gender = Math.random() > 0.5 ? 'M' : 'F';
  
  return {
    id: id || Math.floor(Math.random() * 10000),
    name: randomPick(petNames),
    species: species,
    speciesLabel: species === 'dog' ? '犬' : species === 'cat' ? '猫' : '其他',
    breed,
    gender,
    genderLabel: gender === 'M' ? '公' : '母',
    birthDate: `2020-${1 + Math.floor(Math.random() * 12)}-15`,
    weight: 15 + Math.random() * 20,
    color: randomPick(['金黄色', '白色', '黑色', '棕色', '灰色']),
    microchipId: `900${Date.now()}${Math.floor(Math.random() * 1000)}`.slice(-15),
    ownerId: Math.floor(Math.random() * 10000),
    owner: {
      id: Math.floor(Math.random() * 10000),
      name: randomPick(ownerNames),
      phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
    },
  };
}

function generateOwner() {
  return {
    id: Math.floor(Math.random() * 10000),
    name: randomPick(ownerNames),
    phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
    email: `user${Math.floor(Math.random() * 1000)}@example.com`,
    address: `北京市朝阳区${Math.floor(Math.random() * 1000)}号`,
    creditLevel: 3 + Math.floor(Math.random() * 7),
  };
}

function generateAppointment() {
  const statuses = ['pending', 'confirmed', 'in_progress', 'completed'];
  const status = randomPick(statuses);
  const pet = generatePet();
  
  return {
    id: Math.floor(Math.random() * 10000),
    petId: pet.id,
    pet,
    ownerId: pet.ownerId,
    owner: pet.owner,
    doctorId: Math.floor(Math.random() * 10000),
    doctor: {
      id: Math.floor(Math.random() * 10000),
      name: randomPick(doctorNames),
      department: randomPick(['内科', '外科', '皮肤科']),
    },
    appointTime: new Date().toISOString(),
    status,
    statusLabel: status === 'pending' ? '待确认' : status === 'confirmed' ? '已确认' : status === 'in_progress' ? '进行中' : '已完成',
    statusColor: status === 'pending' ? 'orange' : status === 'confirmed' ? 'blue' : status === 'in_progress' ? 'cyan' : 'success',
    noShowProbability: Math.random(),
    isConfirmed: Math.random() > 0.5,
  };
}

export default [
  // 登录 - 支持 FormData 和 JSON
  {
    url: '/api/auth/login',
    method: 'post',
    timeout: 500,
    response: ({ body }) => {
      // 处理 FormData 格式
      let email = body.username || body.email;
      let password = body.password;
      
      if (!email || !password) {
        return {
          code: 400,
          message: '邮箱和密码不能为空',
          success: false,
        };
      }
      
      return {
        code: 200,
        data: {
          accessToken: 'mock-jwt-token-' + Date.now(),
          tokenType: 'Bearer',
          user: {
            id: 1,
            email: email,
            role: 'admin',
            fullName: '管理员',
          },
        },
        message: '登录成功',
        success: true,
      };
    },
  },
  
  // 获取用户信息
  {
    url: '/api/auth/userinfo',
    method: 'get',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: {
          id: 1,
          email: 'admin@petguard.com',
          fullName: '管理员',
          role: 'admin',
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // 宠物列表
  {
    url: '/api/pets',
    method: 'get',
    timeout: 400,
    response: ({ query }) => {
      const page = query?.page || 1;
      const pageSize = query?.pageSize || 10;
      const items = Array.from({ length: pageSize }, () => generatePet());
      
      return {
        code: 200,
        data: {
          items,
          total: 50,
          page,
          pageSize,
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // 宠物详情
  {
    url: '/api/pets/:id',
    method: 'get',
    timeout: 300,
    response: ({ params }) => {
      return {
        code: 200,
        data: generatePet(Number(params.id)),
        message: 'success',
        success: true,
      };
    },
  },
  
  // 主人列表
  {
    url: '/api/owners',
    method: 'get',
    timeout: 400,
    response: ({ query }) => {
      const page = query?.page || 1;
      const pageSize = query?.pageSize || 10;
      const items = Array.from({ length: pageSize }, () => generateOwner());
      
      return {
        code: 200,
        data: {
          items,
          total: 30,
          page,
          pageSize,
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // 预约列表
  {
    url: '/api/appointments',
    method: 'get',
    timeout: 400,
    response: ({ query }) => {
      const page = query?.page || 1;
      const pageSize = query?.pageSize || 10;
      const items = Array.from({ length: pageSize }, () => generateAppointment());
      
      return {
        code: 200,
        data: {
          items,
          total: 100,
          page,
          pageSize,
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // 今日预约
  {
    url: '/api/appointments/today',
    method: 'get',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: Array.from({ length: 8 }, () => generateAppointment()),
        message: 'success',
        success: true,
      };
    },
  },
  
  // 诊疗记录
  {
    url: '/api/medical-records',
    method: 'get',
    timeout: 400,
    response: () => {
      return {
        code: 200,
        data: Array.from({ length: 5 }, () => ({
          id: Math.floor(Math.random() * 10000),
          pet: generatePet(),
          doctor: { id: 1, name: randomPick(doctorNames) },
          diagnosis: randomPick(['肠胃炎', '皮肤病', '感冒']),
          createdAt: new Date().toISOString(),
        })),
        message: 'success',
        success: true,
      };
    },
  },
  
  // AI预问诊
  {
    url: '/api/ai/pre-diagnosis',
    method: 'post',
    timeout: 1000,
    response: () => {
      return {
        code: 200,
        data: {
          possible_conditions: [
            { name: '肠胃炎', probability: 0.75, urgency: 'medium', description: '常见原因' },
            { name: '胰腺炎', probability: 0.45, urgency: 'high', description: '需尽快检查' },
          ],
          recommended_department: '内科',
          follow_up_questions: ['呕吐物是什么颜色？', '最近有无新食物？'],
          emergency_level: 4,
          suggested_exams: ['血常规', '生化检查'],
          notes: '建议尽快到院检查',
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // AI生成SOAP
  {
    url: '/api/ai/generate-soap',
    method: 'post',
    timeout: 800,
    response: () => {
      return {
        code: 200,
        data: {
          subjective: '宠物主人主诉：近日食欲下降',
          objective: '体温：38.5℃，心率正常',
          assessment: '初步诊断：轻度肠胃炎',
          plan: '建议进行血常规检查',
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // AI提供商
  {
    url: '/api/ai/providers',
    method: 'get',
    timeout: 200,
    response: () => {
      return {
        code: 200,
        data: {
          current_provider: 'deepseek',
          available_providers: [
            { name: 'deepseek', model: 'deepseek-chat', configured: true },
            { name: 'openai', model: 'gpt-3.5-turbo', configured: true },
          ],
          all_providers: ['openai', 'deepseek', 'kimi', 'minimax'],
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // AI健康检查
  {
    url: '/api/ai/health',
    method: 'get',
    timeout: 200,
    response: () => {
      return {
        code: 200,
        data: {
          status: 'available',
          current_provider: 'deepseek',
          configured_providers: ['deepseek', 'openai'],
          all_providers: ['openai', 'deepseek', 'kimi', 'minimax'],
          current_provider_configured: true,
        },
        message: 'success',
        success: true,
      };
    },
  },
  
  // 统计数据
  {
    url: '/api/statistics',
    method: 'get',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: {
          todayAppointments: 12,
          inHospitalPets: 5,
          monthlyRevenue: 45230,
          totalPets: 328,
        },
        message: 'success',
        success: true,
      };
    },
  },

  // AI设置 - 获取配置
  {
    url: '/api/ai/settings',
    method: 'get',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: {
          currentProvider: 'deepseek',
          currentModel: 'deepseek-chat',
          providers: [
            {
              id: 'deepseek',
              name: 'deepseek',
              displayName: 'DeepSeek',
              description: '深度求索AI，支持长文本推理',
              icon: 'robot',
              models: ['deepseek-chat', 'deepseek-coder'],
              configured: true,
              apiKey: 'sk-****',
            },
            {
              id: 'openai',
              name: 'openai',
              displayName: 'OpenAI',
              description: 'OpenAI GPT模型',
              icon: 'openai',
              models: ['gpt-3.5-turbo', 'gpt-4'],
              configured: true,
              apiKey: 'sk-****',
            },
            {
              id: 'kimi',
              name: 'kimi',
              displayName: 'Kimi',
              description: '月之暗面AI',
              icon: 'moon',
              models: ['kimi-chat', 'kimi-long'],
              configured: false,
            },
            {
              id: 'minimax',
              name: 'minimax',
              displayName: 'MiniMax',
              description: 'MiniMax大模型',
              icon: 'minimax',
              models: ['abab5-chat', 'abab6-chat'],
              configured: false,
            },
          ],
          templates: [
            {
              id: 'pre_diagnosis',
              name: '预问诊分析',
              description: '用于AI预问诊分析的提示词模板',
              content: '你是一个专业的宠物医生助手。请根据以下症状描述进行分析：\\n\\n症状：{{symptoms}}\\n宠物信息：{{petInfo}}\\n\\n请给出：1.可能的疾病列表 2.建议检查项目 3.紧急程度评估',
              variables: ['symptoms', 'petInfo', 'history'],
              category: 'pre_diagnosis',
              isDefault: true,
            },
            {
              id: 'soap_summary',
              name: 'SOAP病历总结',
              description: '用于生成SOAP格式病历的模板',
              content: '请根据以下诊疗记录生成SOAP格式病历：\\n\\n{{medicalRecord}}',
              variables: ['medicalRecord', 'petInfo'],
              category: 'soap',
              isDefault: true,
            },
          ],
          usageStats: Array.from({ length: 30 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - i);
            return {
              date: date.toISOString().split('T')[0],
              totalCalls: 50 + Math.floor(Math.random() * 100),
              totalTokens: 5000 + Math.floor(Math.random() * 10000),
              cost: 0.5 + Math.random() * 2,
              providerBreakdown: [
                { provider: 'deepseek', calls: 30, tokens: 3000, cost: 0.3 },
                { provider: 'openai', calls: 20, tokens: 2000, cost: 0.2 },
              ],
            };
          }).reverse(),
        },
        message: 'success',
        success: true,
      };
    },
  },

  // AI设置 - 更新提供商配置
  {
    url: '/api/ai/settings/providers/:id',
    method: 'put',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: null,
        message: '配置已更新',
        success: true,
      };
    },
  },

  // AI设置 - 保存API Key
  {
    url: '/api/ai/settings/providers/:id/apikey',
    method: 'post',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: null,
        message: 'API Key已保存',
        success: true,
      };
    },
  },

  // AI设置 - 更新模板
  {
    url: '/api/ai/settings/templates/:id',
    method: 'put',
    timeout: 300,
    response: () => {
      return {
        code: 200,
        data: null,
        message: '模板已更新',
        success: true,
      };
    },
  },

  // AI设置 - 获取使用统计
  {
    url: '/api/ai/settings/usage',
    method: 'get',
    timeout: 300,
    response: ({ query }) => {
      const days = parseInt(query?.days) || 30;
      return {
        code: 200,
        data: Array.from({ length: days }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - i);
          return {
            date: date.toISOString().split('T')[0],
            totalCalls: 50 + Math.floor(Math.random() * 100),
            totalTokens: 5000 + Math.floor(Math.random() * 10000),
            cost: 0.5 + Math.random() * 2,
            providerBreakdown: [
              { provider: 'deepseek', calls: 30, tokens: 3000, cost: 0.3 },
              { provider: 'openai', calls: 20, tokens: 2000, cost: 0.2 },
            ],
          };
        }).reverse(),
        message: 'success',
        success: true,
      };
    },
  },
] as MockMethod[];
