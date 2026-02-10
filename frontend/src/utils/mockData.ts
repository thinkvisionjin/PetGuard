/**
 * Mock 数据生成器
 */

import { delay, randomId, randomDate, randomRate } from '@/utils/mock';

// 宠物名称
const petNames = [
  '小白', '豆豆', '咪咪', '旺财', '小黑', '大黄', '毛毛', '球球',
  '可乐', '雪碧', '奶茶', '布丁', '蛋糕', '果果', '乐乐', '悠悠',
  '皮皮', '豆豆', '仔仔', '宝宝', '贝贝', '美美', '壮壮', '圆圆'
];

// 主人姓名
const ownerNames = [
  '张三', '李四', '王五', '赵六', '刘七', '陈八', '杨九', '周十',
  '吴十一', '郑十二', '孙十三', '钱十四', '武十五', '韩十六', '朱十七', '马十八'
];

// 物种
const speciesList = [
  { value: 'dog', label: '犬', color: 'blue' },
  { value: 'cat', label: '猫', color: 'green' },
  { value: 'bird', label: '鸟', color: 'orange' },
  { value: 'rabbit', label: '兔', color: 'purple' },
  { value: 'hamster', label: '仓鼠', color: 'cyan' },
];

// 犬种
const dogBreeds = [
  '金毛', '哈士奇', '拉布拉多', '泰迪', '柯基', '柴犬', '边牧', '阿拉斯加',
  '萨摩耶', '博美', '吉娃娃', '约克夏', '雪纳瑞', '法斗', '英斗', '贵宾'
];

// 猫种
const catBreeds = [
  '英短', '美短', '布偶', '缅因', '波斯', '加菲', '暹罗', '橘猫',
  '狸花', '奶牛', '蓝猫', '银渐层', '金渐层', '无毛猫', '折耳', '卷耳'
];

// 颜色
const colors = ['金黄色', '白色', '黑色', '棕色', '灰色', '花色', '橙色', '黑白', '棕白'];

// 预约状态
const appointmentStatuses = [
  { value: 'pending', label: '待确认', color: 'orange' },
  { value: 'confirmed', label: '已确认', color: 'blue' },
  { value: 'checked_in', label: '已签到', color: 'processing' },
  { value: 'in_progress', label: '进行中', color: 'cyan' },
  { value: 'completed', label: '已完成', color: 'success' },
  { value: 'cancelled', label: '已取消', color: 'error' },
];

// 医生姓名
const doctorNames = ['李医生', '陈医生', '王医生', '张医生', '刘医生', '赵医生'];

// 生成宠物数据
export function generatePet(id?: number) {
  const species = randomPick(speciesList);
  const isDog = species.value === 'dog';
  const breed = isDog ? randomPick(dogBreeds) : randomPick(catBreeds);
  const gender = Math.random() > 0.5 ? 'M' : 'F';
  const birthYear = 2015 + Math.floor(Math.random() * 8);
  const birthMonth = 1 + Math.floor(Math.random() * 12);
  
  return {
    id: id || randomId(),
    name: randomPick(petNames),
    species: species.value,
    speciesLabel: species.label,
    breed,
    gender,
    genderLabel: gender === 'M' ? '公' : '母',
    birthDate: `${birthYear}-${birthMonth.toString().padStart(2, '0')}-15`,
    weight: (isDog ? 15 : 8) + Math.random() * 20,
    color: randomPick(colors),
    microchipId: `900${Date.now()}${randomId()}`.slice(-15),
    ownerId: randomId(),
    owner: {
      id: randomId(),
      name: randomPick(ownerNames),
      phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
    },
    ehrData: {
      allergies: Math.random() > 0.7 ? ['青霉素', '磺胺类'] : [],
      vaccines: ['狂犬疫苗', '犬瘟热疫苗'],
      lastCheckup: '2024-01-15',
    },
    riskProfile: {
      churnRisk: randomRate() > 0.7 ? 'high' : 'low',
      obesity: randomRate() > 0.8,
    },
    createdAt: randomDate(new Date(2023, 0, 1), new Date()).toISOString(),
  };
}

// 生成主人数据
export function generateOwner(id?: number) {
  const firstName = randomPick(['张', '李', '王', '赵', '刘', '陈', '杨', '黄', '周', '吴']);
  const lastName = randomPick(['先生', '女士', '太太', '先生', '女士']);
  
  return {
    id: id || randomId(),
    name: firstName + lastName,
    phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
    email: `user${randomId()}@example.com`,
    address: `北京市朝阳区${randomId()}号`,
    creditLevel: 3 + Math.floor(Math.random() * 7),
    riskProfile: {
      churnRisk: randomRate() > 0.8 ? 'high' : 'low',
    },
    lastVisit: randomDate(new Date(2023, 6, 1), new Date()).toISOString().split('T')[0],
    pets: [generatePet(), generatePet()].slice(0, 1 + Math.floor(Math.random() * 2)),
    createdAt: randomDate(new Date(2022, 0, 1), new Date()).toISOString(),
  };
}

// 生成预约数据
export function generateAppointment(id?: number) {
  const status = randomPick(appointmentStatuses);
  const pet = generatePet();
  const date = randomDate(new Date(), new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
  const hour = 9 + Math.floor(Math.random() * 9);
  
  return {
    id: id || randomId(),
    petId: pet.id,
    pet,
    ownerId: pet.ownerId,
    owner: pet.owner,
    doctorId: randomId(),
    doctor: {
      id: randomId(),
      name: randomPick(doctorNames),
      department: randomPick(['内科', '外科', '皮肤科']),
    },
    appointTime: new Date(date.setHours(hour, 0, 0, 0)).toISOString(),
    status: status.value,
    statusLabel: status.label,
    statusColor: status.color,
    noShowProbability: randomRate(),
    isConfirmed: Math.random() > 0.5,
    notes: Math.random() > 0.7 ? '需要空腹检查' : '',
    createdAt: randomDate(new Date(2024, 0, 1), new Date()).toISOString(),
  };
}

// 生成诊疗记录
export function generateMedicalRecord(id?: number) {
  const pet = generatePet();
  const diseases = ['犬瘟热', '细小病毒', '皮肤病', '肠胃炎', '耳螨', '口腔炎'];
  const treatments = ['药物治疗', '输液治疗', '手术治疗', '保守治疗'];
  
  return {
    id: id || randomId(),
    petId: pet.id,
    pet,
    doctorId: randomId(),
    doctor: {
      id: randomId(),
      name: randomPick(doctorNames),
    },
    appointmentId: randomId(),
    symptomsRaw: '宠物近日食欲下降，伴有呕吐症状，精神萎靡。',
    voiceTranscript: '宠物近日食欲下降，伴有呕吐症状，精神萎靡。体温正常，排便正常。',
    aiSummary: '初步诊断为肠胃炎，建议进行血液检查和X光排除其他病因。',
    aiImageAnalysis: {
      result: '未见明显异常',
      confidence: 0.85,
    },
    diagnosis: randomPick(diseases),
    diagnosisDetail: '轻度肠胃炎，需要药物治疗和饮食调理。',
    treatmentPlan: randomPick(treatments),
    prescriptions: [
      { name: '益生菌', dosage: '1包/次', frequency: '每日2次' },
      { name: '蒙脱石散', dosage: '半袋/次', frequency: '每日3次' },
    ],
    imageUrls: [],
    createdAt: randomDate(new Date(2024, 0, 1), new Date()).toISOString(),
  };
}

// 生成统计数据
export function generateStatistics() {
  const today = new Date().toISOString().split('T')[0];
  
  return {
    todayAppointments: 12 + Math.floor(Math.random() * 10),
    inHospitalPets: 3 + Math.floor(Math.random() * 5),
    monthlyRevenue: 30000 + Math.floor(Math.random() * 50000),
    totalPets: 200 + Math.floor(Math.random() * 200),
    pendingAppointments: 5 + Math.floor(Math.random() * 10),
    todayRevenue: 2000 + Math.floor(Math.random() * 8000),
    newPetsThisMonth: 15 + Math.floor(Math.random() * 20),
    returningCustomers: 10 + Math.floor(Math.random() * 15),
    // 图表数据
    weeklyRevenue: Array.from({ length: 7 }, (_, i) => ({
      day: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'][i],
      revenue: 3000 + Math.floor(Math.random() * 5000),
    })),
    monthlyAppointments: Array.from({ length: 30 }, (_, i) => ({
      date: `${i + 1}日`,
      count: 5 + Math.floor(Math.random() * 10),
    })),
    speciesDistribution: [
      { name: '犬', value: 45 + Math.floor(Math.random() * 20) },
      { name: '猫', value: 30 + Math.floor(Math.random() * 15) },
      { name: '其他', value: 10 + Math.floor(Math.random() * 10) },
    ],
  };
}

// 生成用户信息
export function generateUser() {
  return {
    id: 1,
    email: 'admin@petguard.com',
    fullName: '管理员',
    role: 'admin',
    avatar: '',
    permissions: ['*'],
  };
}
