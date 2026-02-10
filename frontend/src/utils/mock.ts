/**
 * Mock 工具函数
 */

// 模拟延迟
export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 生成随机ID
export const randomId = () => Math.floor(Math.random() * 10000);

// 生成随机日期
export const randomDate = (start: Date, end: Date) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// 生成功率
export const randomRate = () => Math.floor(Math.random() * 100) / 100;

// 随机选择数组元素
export const randomPick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
