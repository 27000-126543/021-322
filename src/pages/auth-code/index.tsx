import React, { useState, useEffect } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { formatDate } from '@/utils/date'
import { mockDentalRecords } from '@/data/mockData'
import styles from './index.module.scss'

interface AuthCodeParams {
  code: string
  recordId: string
  expireAt: string
  includeRecords: string
  includeImages: string
  includePrescription: string
  viewCount?: string
  isHistory?: string
}

const AuthCodePage: React.FC = () => {
  const [params, setParams] = useState<AuthCodeParams | null>(null)

  useEffect(() => {
    const pages = Taro.getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const options = currentPage.options as AuthCodeParams

    console.log('[AuthCodePage] 页面参数:', options)
    setParams(options)
  }, [])

  const handleCopyCode = () => {
    if (!params?.code) return
    
    console.log('[AuthCodePage] 复制授权码:', params.code)
    Taro.setClipboardData({
      data: params.code,
      success: () => {
        Taro.showToast({ title: '已复制', icon: 'success' })
      }
    })
  }

  const handleShare = () => {
    console.log('[AuthCodePage] 分享授权码')
    
    if (params?.code) {
      Taro.setClipboardData({
        data: params.code,
        success: () => {
          Taro.showModal({
            title: '分享授权码',
            content: `授权码已复制到剪贴板：${params.code}\n\n有效期至：${params.expireAt}\n\n请将授权码发送给需要查看的医生或机构。`,
            showCancel: false,
            confirmText: '知道了'
          })
        }
      })
    }
  }

  const handleBack = () => {
    Taro.navigateBack()
  }

  if (!params) {
    return (
      <View className={styles.pageContainer}>
        <View style={{ textAlign: 'center', padding: '200rpx 0' }}>
          <Text style={{ color: '#94A3B8' }}>加载中...</Text>
        </View>
      </View>
    )
  }

  const includeRecords = params.includeRecords === 'true'
  const includeImages = params.includeImages === 'true'
  const includePrescription = params.includePrescription === 'true'
  const viewCount = params.viewCount ? parseInt(params.viewCount) : 0
  const isHistory = params.isHistory === 'true'

  const record = mockDentalRecords.find(r => r.id === params.recordId)
  const recordDate = record ? record.date : ''

  const contentTags = []
  if (includeRecords) contentTags.push('病历记录')
  if (includeImages) contentTags.push('影像说明')
  if (includePrescription) contentTags.push('处方记录')

  return (
    <View className={styles.pageContainer}>
      {/* 成功提示 */}
      {!isHistory && (
        <View className={styles.successBanner}>
          <Text className={styles.successIcon}>✅</Text>
          <Text className={styles.successTitle}>授权码生成成功</Text>
          <Text className={styles.successDesc}>请妥善保管并仅授权给您信任的人员</Text>
        </View>
      )}

      {/* 授权码显示 */}
      <View className={styles.codeCard}>
        <Text className={styles.codeLabel}>6位授权查看码</Text>
        <View className={styles.codeDisplay}>
          {params.code.split('').map((char, idx) => (
            <Text key={idx} className={styles.codeChar}>{char}</Text>
          ))}
        </View>
        <Text className={styles.codeTip}>对方可在授权查看页面输入此码访问</Text>
      </View>

      {/* 授权信息 */}
      <View className={styles.infoCard}>
        <Text className={styles.cardTitle}>授权详情</Text>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>就诊日期</Text>
          <Text className={styles.infoValue}>{recordDate ? formatDate(recordDate) : '--'}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>授权内容</Text>
          <View className={styles.contentTags}>
            {contentTags.map((tag, idx) => (
              <Text key={idx} className={styles.tag}>{tag}</Text>
            ))}
          </View>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>有效期至</Text>
          <Text className={styles.infoValue}>{decodeURIComponent(params.expireAt)}</Text>
        </View>

        <View className={styles.expireWarning}>
          <Text className={styles.expireText}>
            ⚠️ 到期后授权码自动失效，对方将无法再访问您的病历资料。
          </Text>
        </View>
      </View>

      {/* 安全提示 */}
      <View className={styles.tipCard}>
        <View className={styles.tipTitle}>
          <Text className={styles.tipIcon}>🔒</Text>
          <Text>隐私安全提示</Text>
        </View>
        <Text className={styles.tipContent}>
          1. 授权码仅限用于转诊、换医生或保险理赔等必要场景{'\n'}
          2. 请勿将授权码发送给无关人员{'\n'}
          3. 您可以随时在"授权历史"中查看访问记录{'\n'}
          4. 如有疑问，请联系您的主治医生
        </Text>
      </View>

      {/* 操作按钮 */}
      <View className={styles.actionRow}>
        <Button className={styles.copyBtn} onClick={handleCopyCode}>
          复制授权码
        </Button>
        <Button className={styles.shareBtn} onClick={handleShare}>
          发送给医生
        </Button>
      </View>

      {isHistory && (
        <Text className={styles.viewCount}>已被查看 {viewCount} 次</Text>
      )}
    </View>
  )
}

export default AuthCodePage
