import React, { useState, useEffect } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import RecordCard from '@/components/RecordCard'
import { mockDentalRecords, mockAuthCodes } from '@/data/mockData'
import { formatDate, generateAuthCode, addDays, getCurrentDateTime, getCurrentDate } from '@/utils/date'
import type { DentalRecord, AuthCode, AuthConfig } from '@/types/dental'
import styles from './index.module.scss'

const AuthPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'records' | 'history'>('records')
  const [records, setRecords] = useState<DentalRecord[]>([])
  const [historyList, setHistoryList] = useState<AuthCode[]>([])
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showAuthCodeModal, setShowAuthCodeModal] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<DentalRecord | null>(null)
  const [currentAuthCode, setCurrentAuthCode] = useState<AuthCode | null>(null)
  const [isHistory, setIsHistory] = useState(false)
  const [authConfig, setAuthConfig] = useState<AuthConfig>({
    recordId: '',
    recordDate: '',
    includeRecords: true,
    includeImages: false,
    includePrescription: false,
    duration: 7
  })
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    console.log('[AuthPage] 加载数据...')
    setRecords(mockDentalRecords)
    setHistoryList(mockAuthCodes)
  }

  const handleGenerateAuth = (record: DentalRecord) => {
    console.log('[AuthPage] 生成授权，记录ID:', record.id, '记录日期:', record.date)
    setSelectedRecord(record)
    setAuthConfig({
      recordId: record.id,
      recordDate: record.date,
      includeRecords: true,
      includeImages: false,
      includePrescription: false,
      duration: 7
    })
    setShowAuthModal(true)
  }

  const handleToggleOption = (option: 'includeRecords' | 'includeImages' | 'includePrescription') => {
    setAuthConfig(prev => ({
      ...prev,
      [option]: !prev[option]
    }))
  }

  const handleSelectDuration = (days: number) => {
    setAuthConfig(prev => ({
      ...prev,
      duration: days
    }))
  }

  const handleConfirmAuth = () => {
    if (!authConfig.includeRecords && !authConfig.includeImages && !authConfig.includePrescription) {
      Taro.showToast({ title: '请至少选择一项内容', icon: 'none' })
      return
    }

    setIsGenerating(true)
    console.log('[AuthPage] 生成授权码，配置:', authConfig)

    setTimeout(() => {
      const currentDate = getCurrentDate()
      const newAuthCode: AuthCode = {
        id: `A${Date.now()}`,
        recordId: authConfig.recordId,
        recordDate: authConfig.recordDate,
        includeRecords: authConfig.includeRecords,
        includeImages: authConfig.includeImages,
        includePrescription: authConfig.includePrescription,
        code: generateAuthCode(),
        expireAt: `${addDays(currentDate, authConfig.duration)} 23:59`,
        createdAt: getCurrentDateTime(),
        viewCount: 0
      }

      setHistoryList(prev => [newAuthCode, ...prev])
      setIsGenerating(false)
      setShowAuthModal(false)
      setCurrentAuthCode(newAuthCode)
      setSelectedRecord(selectedRecord)
      setIsHistory(false)
      setShowAuthCodeModal(true)

      console.log('[AuthPage] 授权码生成成功:', newAuthCode.code, '就诊日期:', newAuthCode.recordDate, '有效期至:', newAuthCode.expireAt)
    }, 1500)
  }

  const handleViewAuthCode = (auth: AuthCode) => {
    console.log('[AuthPage] 查看授权码:', auth.code, '就诊日期:', auth.recordDate)
    const record = records.find(r => r.id === auth.recordId)
    setCurrentAuthCode(auth)
    setSelectedRecord(record || null)
    setIsHistory(true)
    setShowAuthCodeModal(true)
  }

  const handleCopyCode = () => {
    if (!currentAuthCode) return
    Taro.setClipboardData({
      data: currentAuthCode.code,
      success: () => {
        Taro.showToast({ title: '已复制授权码', icon: 'success' })
        console.log('[AuthPage] 复制授权码:', currentAuthCode.code)
      }
    })
  }

  const handleRefresh = () => {
    console.log('[AuthPage] 下拉刷新')
    loadData()
    setTimeout(() => {
      Taro.stopPullDownRefresh()
    }, 1000)
  }

  const isAuthDisabled = !authConfig.includeRecords && !authConfig.includeImages && !authConfig.includePrescription

  return (
    <View className={styles.pageContainer}>
      <Text className={styles.pageTitle}>资料授权</Text>

      {/* Tab切换 */}
      <View className={styles.tabs}>
        <View
          className={classnames(styles.tabItem, activeTab === 'records' && styles.active)}
          onClick={() => setActiveTab('records')}
        >
          就诊记录
        </View>
        <View
          className={classnames(styles.tabItem, activeTab === 'history' && styles.active)}
          onClick={() => setActiveTab('history')}
        >
          授权历史
        </View>
      </View>

      {/* 就诊记录列表 */}
      {activeTab === 'records' && (
        <View>
          {records.map((record) => (
            <RecordCard
              key={record.id}
              record={record}
              showAuth
              onAuth={() => handleGenerateAuth(record)}
            />
          ))}
        </View>
      )}

      {/* 授权历史 */}
      {activeTab === 'history' && (
        <View>
          {historyList.length > 0 ? (
            <View className={styles.historyList}>
              {historyList.map((auth) => (
                <View key={auth.id} className={styles.historyCard} onClick={() => handleViewAuthCode(auth)}>
                  <View className={styles.historyHeader}>
                    <Text className={styles.historyDate}>{formatDate(auth.recordDate)} 就诊记录</Text>
                    <Text className={classnames(styles.historyStatus, styles.active)}>
                      查看中
                    </Text>
                  </View>
                  <View className={styles.historyContent}>
                    {auth.includeRecords && <Text className={styles.historyTag}>病历</Text>}
                    {auth.includeImages && <Text className={styles.historyTag}>影像</Text>}
                    {auth.includePrescription && <Text className={styles.historyTag}>处方</Text>}
                  </View>
                  <View className={styles.historyFooter}>
                    <View>
                      <Text className={styles.historyCode}>{auth.code}</Text>
                      <Text className={styles.historyExpire}>有效期至 {auth.expireAt}</Text>
                    </View>
                    <Text className={styles.historyViews}>已查看 {auth.viewCount} 次</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📋</Text>
              <Text className={styles.emptyText}>暂无授权记录</Text>
            </View>
          )}
        </View>
      )}

      {/* 授权配置弹窗 */}
      {showAuthModal && selectedRecord && (
        <View className={styles.authModal} onClick={() => setShowAuthModal(false)}>
          <View className={styles.authModalContent} onClick={(e) => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>生成限时授权</Text>
              <Text className={styles.modalClose} onClick={() => setShowAuthModal(false)}>✕</Text>
            </View>

            <View className={styles.recordInfo}>
              <Text className={styles.recordDate}>{formatDate(selectedRecord.date)} 就诊记录</Text>
              <Text className={styles.recordDesc}>{selectedRecord.simpleDiagnosis}</Text>
            </View>

            <Text className={styles.sectionTitle}>选择授权内容</Text>
            <View className={styles.checkboxGroup}>
              <View
                className={classnames(styles.checkboxItem, authConfig.includeRecords && styles.checked)}
                onClick={() => handleToggleOption('includeRecords')}
              >
                <View className={styles.checkboxLeft}>
                  <Text className={styles.checkboxIcon}>📄</Text>
                  <View className={styles.checkboxText}>
                    <Text className={styles.checkboxLabel}>病历记录</Text>
                    <Text className={styles.checkboxDesc}>诊断、治疗、医嘱等文字内容</Text>
                  </View>
                </View>
                <View className={styles.checkboxCheck}>✓</View>
              </View>

              <View
                className={classnames(styles.checkboxItem, authConfig.includeImages && styles.checked)}
                onClick={() => handleToggleOption('includeImages')}
              >
                <View className={styles.checkboxLeft}>
                  <Text className={styles.checkboxIcon}>🖼️</Text>
                  <View className={styles.checkboxText}>
                    <Text className={styles.checkboxLabel}>影像说明</Text>
                    <Text className={styles.checkboxDesc}>X光片、CT、口内照片等</Text>
                  </View>
                </View>
                <View className={styles.checkboxCheck}>✓</View>
              </View>

              <View
                className={classnames(styles.checkboxItem, authConfig.includePrescription && styles.checked)}
                onClick={() => handleToggleOption('includePrescription')}
              >
                <View className={styles.checkboxLeft}>
                  <Text className={styles.checkboxIcon}>💊</Text>
                  <View className={styles.checkboxText}>
                    <Text className={styles.checkboxLabel}>处方记录</Text>
                    <Text className={styles.checkboxDesc}>用药名称、剂量、用法</Text>
                  </View>
                </View>
                <View className={styles.checkboxCheck}>✓</View>
              </View>
            </View>

            <Text className={styles.sectionTitle}>选择有效期</Text>
            <View className={styles.durationRow}>
              {[1, 3, 7].map((days) => (
                <View
                  key={days}
                  className={classnames(styles.durationItem, authConfig.duration === days && styles.active)}
                  onClick={() => handleSelectDuration(days)}
                >
                  <Text className={styles.durationDays}>{days}天</Text>
                  <Text className={styles.durationLabel}>
                    {days === 1 ? '短期' : days === 3 ? '中期' : '推荐'}
                  </Text>
                </View>
              ))}
            </View>

            <View className={styles.tipBox}>
              <Text className={styles.tipText}>
                ⚠️ 授权码过期后自动失效，对方将无法查看。请仅授权给您信任的医疗机构或人员。
              </Text>
            </View>

            <View className={styles.modalActions}>
              <Button className={styles.cancelBtn} onClick={() => setShowAuthModal(false)}>
                取消
              </Button>
              <Button
                className={styles.confirmBtn}
                disabled={isAuthDisabled || isGenerating}
                loading={isGenerating}
                onClick={handleConfirmAuth}
              >
                生成授权码
              </Button>
            </View>
          </View>
        </View>
      )}

      {/* 授权码结果弹窗 */}
      {showAuthCodeModal && currentAuthCode && (
        <View className={styles.authModal} onClick={() => setShowAuthCodeModal(false)}>
          <View className={styles.authModalContent} onClick={(e) => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>{isHistory ? '查看授权码' : '授权码生成成功'}</Text>
              <Text className={styles.modalClose} onClick={() => setShowAuthCodeModal(false)}>✕</Text>
            </View>

            <View className={styles.successIcon}>
              <Text className={styles.successIconText}>🔐</Text>
            </View>

            <Text className={styles.authCodeTitle}>您的限时查看码</Text>
            <View className={styles.authCodeDisplay}>
              {currentAuthCode.code.split('').map((char, index) => (
                <Text key={index} className={styles.authCodeChar}>{char}</Text>
              ))}
            </View>

            <View className={styles.authCodeInfo}>
              <View className={styles.authInfoRow}>
                <Text className={styles.authInfoLabel}>就诊日期</Text>
                <Text className={styles.authInfoValue}>{formatDate(currentAuthCode.recordDate)}</Text>
              </View>
              <View className={styles.authInfoRow}>
                <Text className={styles.authInfoLabel}>授权内容</Text>
                <View className={styles.authInfoTags}>
                  {currentAuthCode.includeRecords && <Text className={styles.authInfoTag}>病历</Text>}
                  {currentAuthCode.includeImages && <Text className={styles.authInfoTag}>影像</Text>}
                  {currentAuthCode.includePrescription && <Text className={styles.authInfoTag}>处方</Text>}
                </View>
              </View>
              <View className={styles.authInfoRow}>
                <Text className={styles.authInfoLabel}>有效期至</Text>
                <Text className={styles.authInfoValue}>{currentAuthCode.expireAt}</Text>
              </View>
              {!isHistory && (
                <View className={styles.authInfoRow}>
                  <Text className={styles.authInfoLabel}>生成时间</Text>
                  <Text className={styles.authInfoValue}>{currentAuthCode.createdAt}</Text>
                </View>
              )}
              {isHistory && (
                <View className={styles.authInfoRow}>
                  <Text className={styles.authInfoLabel}>已查看</Text>
                  <Text className={styles.authInfoValue}>{currentAuthCode.viewCount} 次</Text>
                </View>
              )}
            </View>

            <View className={styles.securityTip}>
              <Text className={styles.securityTipText}>
                🔒 隐私安全提示：授权码仅在有效期内可查看，过期自动失效。请勿将授权码分享给无关人员。
              </Text>
            </View>

            <View className={styles.modalActions}>
              <Button className={styles.cancelBtn} onClick={handleCopyCode}>
                复制授权码
              </Button>
              <Button className={styles.confirmBtn} onClick={() => setShowAuthCodeModal(false)}>
                完成
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

export default AuthPage
