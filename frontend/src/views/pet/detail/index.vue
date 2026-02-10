<template>
  <div class="pet-detail-page">
    <a-card title="宠物详情" :bordered="false">
      <a-descriptions bordered>
        <a-descriptions-item label="宠物名称">小白</a-descriptions-item>
        <a-descriptions-item label="物种">犬</a-descriptions-item>
        <a-descriptions-item label="品种">金毛</a-descriptions-item>
        <a-descriptions-item label="性别">公</a-descriptions-item>
        <a-descriptions-item label="出生日期">2020-01-15</a-descriptions-item>
        <a-descriptions-item label="体重">25kg</a-descriptions-item>
        <a-descriptions-item label="毛色">金黄色</a-descriptions-item>
        <a-descriptions-item label="芯片号">900123456789012</a-descriptions-item>
        <a-descriptions-item label="主人姓名">张先生</a-descriptions-item>
      </a-descriptions>
      
      <a-divider />
      
      <h3>健康档案</h3>
      <a-empty description="暂无健康档案数据" />
    </a-card>
  </div>
</template>

<script setup lang="ts">
// 宠物详情页面
</script>

<style lang="less" scoped>
.pet-detail-page {
  h3 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
  }
}
</style>
