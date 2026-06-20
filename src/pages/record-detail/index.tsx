import React, { useState, useEffect } from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { mockDentalRecords } from '@/data/mockData'
import { formatDate } from '@/utils/date'
import type { DentalRecord } from '@/types/dental'
import styles from './index.module.scss'

const RecordDetailPage: React.FC = () => {
  const [record, setRecord] = useState<DentalRecord | null>(null)

  useEffect(() => {
    const pages = Taro.getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const id = currentPage.options?.id

    console.log('[RecordDetailPage] 就诊记录ID:', id)

    if (id) {
      const found = mockDentalRecords.find(r => r.id === id)
      if (found) {
        setRecord(found)
      } else {
        Taro.showToast({ title: '记录不存在', icon: 'none' })
      }
    }
  }, [])

  const handleAuth = () => {
    if (!record) return
    console.log('[RecordDetailPage] 生成授权，记录ID:', record.id)
    Taro.switchTab({ url: '/pages/auth/index' })
  }

  const handlePreviewImage = (index: number) => {
    if (!record?.images) return
    console.log('[RecordDetailPage] 预览图片:', index)
    Taro.previewImage({
      urls: record.images,
      current: record.images[index]
    })
  }

  const handleBack = () => {
    Taro.navigateBack()
  }

  if (!record) {
    return (
      <View className={styles.pageContainer}>
        <View style={{ textAlign: 'center', padding: '200rpx 0' }}>
          <Text style={{ color: '#94A3B8' }}>加载中...</Text>
        </View>
      </View>
    )
  }

  return (
    <View className={styles.pageContainer}>
      {/* 顶部信息卡片 */}
      <View className={styles.headerCard}>
        <View className={styles.headerRow}>
          <Text className={styles.headerDate}>{formatDate(record.date)}</Text>
          <View className={styles.headerTags}>
            {record.toothPosition.slice(0, 3).map((tooth, idx) => (
              <Text key={idx} className={styles.headerTag}>{tooth}</Text>
            ))}
          </View>
        </View>
        <Text className={styles.headerDoctor}>{record.doctorName} 医生</Text>
        <Text className={styles.headerDept}>{record.department}</Text>
      </View>

      {/* 诊断信息 */}
      <View className={styles.infoCard}>
        <Text className={styles.cardTitle}>
          <Text className={styles.cardIcon}>📋</Text>
          诊断信息
        </Text>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>通俗诊断</Text>
          <Text className={styles.infoValue}>{record.simpleDiagnosis}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>专业诊断</Text>
          <Text className={styles.infoValue}>{record.diagnosis}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>治疗方案</Text>
          <Text className={styles.infoValue}>{record.treatment}</Text>
        </View>
      </View>

      {/* 通俗版医嘱 */}
      <View className={styles.infoCard}>
        <Text className={styles.cardTitle}>
          <Text className={styles.cardIcon}>💡</Text>
          温馨提示
        </Text>
        <View className={styles.adviceList}>
          {record.plainAdvice.map((advice, idx) => (
            <View key={idx} className={styles.adviceItem}>
              <Text className={styles.adviceIcon}>✓</Text>
              <Text className={styles.adviceText}>{advice}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 专业医嘱 */}
      <View className={styles.infoCard}>
        <Text className={styles.cardTitle}>
          <Text className={styles.cardIcon}>📝</Text>
          医生医嘱
        </Text>
        <View className={styles.medicalAdvice}>
          <Text className={styles.medicalAdviceLabel}>专业版</Text>
          <Text className={styles.medicalAdviceText}>{record.medicalAdvice}</Text>
        </View>
      </View>

      {/* 影像图片 */}
      {record.images && record.images.length > 0 && (
        <View className={styles.infoCard}>
          <Text className={styles.cardTitle}>
            <Text className={styles.cardIcon}>🖼️</Text>
            影像资料
          </Text>
          <View className={styles.imagesGrid}>
            {record.images.map((img, idx) => (
              <View key={idx} className={styles.imageItem} onClick={() => handlePreviewImage(idx)}>
                <Image
                  className={styles.image}
                  src={img}
                  mode="aspectFill"
                  lazyLoad
                />
              </View>
            ))}
          </View>
        </View>
      )}

      {/* 处方记录 */}
      {record.prescription && record.prescription.length > 0 && (
        <View className={styles.infoCard}>
          <Text className={styles.cardTitle}>
            <Text className={styles.cardIcon}>💊</Text>
            用药处方
          </Text>
          <View className={styles.prescriptionList}>
            {record.prescription.map((med, idx) => (
              <View key={idx} className={styles.prescriptionItem}>
                <Text className={styles.prescriptionIcon}>💊</Text>
                <Text className={styles.prescriptionText}>{med}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* 费用信息 */}
      <View className={styles.infoCard}>
        <Text className={styles.cardTitle}>
          <Text className={styles.cardIcon}>💰</Text>
          费用信息
        </Text>
        <View className={styles.costRow}>
          <Text className={styles.costLabel}>本次就诊费用</Text>
          <Text className={styles.costValue}>¥{record.cost.toFixed(2)}</Text>
        </View>
      </View>

      <View className={styles.bottomPlaceholder} />

      {/* 底部操作栏 */}
      <View className={styles.bottomBar}>
        <Button className={styles.authBtn} onClick={handleAuth}>
          生成授权
        </Button>
        <Button className={styles.backBtn} onClick={handleBack}>
          返回
        </Button>
      </View>
    </View>
  )
}

export default RecordDetailPage
