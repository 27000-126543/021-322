import React, { useState, useEffect, useRef } from 'react'
import { View, Text, Button, Input, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import RecordCard from '@/components/RecordCard'
import ReminderCard from '@/components/ReminderCard'
import FeedbackForm from '@/components/FeedbackForm'
import { mockUserInfo, mockDentalRecords, mockRevisitReminders } from '@/data/mockData'
import { formatDate, formatDateShort, getDaysUntil, getCurrentDateTime } from '@/utils/date'
import type { UserInfo, DentalRecord, RevisitReminder, RevisitFeedback } from '@/types/dental'
import styles from './index.module.scss'

const HomePage: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showLogin, setShowLogin] = useState(true)
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [records, setRecords] = useState<DentalRecord[]>([])
  const [reminders, setReminders] = useState<RevisitReminder[]>([])
  const [activeRevisitTab, setActiveRevisitTab] = useState<'upcoming' | 'completed'>('upcoming')
  const [showFeedbackForm, setShowFeedbackForm] = useState(false)
  const [showFeedbackDetail, setShowFeedbackDetail] = useState(false)
  const [selectedReminder, setSelectedReminder] = useState<RevisitReminder | null>(null)
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  const revisitRef = useRef<any>(null)

  useEffect(() => {
    if (isLoggedIn) {
      loadData()
    }
  }, [isLoggedIn])

  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => {
        setCountdown(prev => prev - 1)
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [countdown])

  const loadData = () => {
    console.log('[HomePage] 加载数据...')
    setUserInfo(mockUserInfo)
    setRecords(mockDentalRecords)
    setReminders(mockRevisitReminders)
  }

  const handleSendCode = () => {
    if (!phone || phone.length !== 11) {
      Taro.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    console.log('[HomePage] 发送验证码到:', phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'))
    setCountdown(60)
    Taro.showToast({ title: '验证码已发送', icon: 'success' })
  }

  const handleLogin = () => {
    if (!phone || phone.length !== 11) {
      Taro.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!code || code.length !== 6) {
      Taro.showToast({ title: '请输入6位验证码', icon: 'none' })
      return
    }

    setIsLoading(true)
    console.log('[HomePage] 开始登录...')
    
    setTimeout(() => {
      setIsLoggedIn(true)
      setShowLogin(false)
      setIsLoading(false)
      console.log('[HomePage] 登录成功')
      Taro.showToast({ title: '登录成功', icon: 'success' })
    }, 1000)
  }

  const handleRecordClick = (record: DentalRecord) => {
    console.log('[HomePage] 点击就诊记录:', record.id)
    Taro.navigateTo({
      url: `/pages/record-detail/index?id=${record.id}`
    })
  }

  const handleGoToAuth = () => {
    console.log('[HomePage] 跳转到资料授权')
    Taro.switchTab({ url: '/pages/auth/index' })
  }

  const handleScrollToRevisit = () => {
    console.log('[HomePage] 滚动到复诊打卡区域')
    if (revisitRef.current) {
      revisitRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleCheckIn = (reminder: RevisitReminder) => {
    console.log('[HomePage] 确认到院，提醒ID:', reminder.id)
    setSelectedReminder(reminder)
    setShowFeedbackForm(true)
  }

  const handleViewFeedback = (reminder: RevisitReminder) => {
    console.log('[HomePage] 查看反馈，提醒ID:', reminder.id)
    setSelectedReminder(reminder)
    setShowFeedbackDetail(true)
  }

  const handleSubmitFeedback = (feedback: RevisitFeedback) => {
    if (!selectedReminder) return

    console.log('[HomePage] 提交反馈:', feedback)
    
    const newFeedback: RevisitFeedback = {
      ...feedback,
      submittedAt: getCurrentDateTime()
    }

    setReminders(prev => prev.map(r => 
      r.id === selectedReminder.id 
        ? { ...r, isCompleted: true, feedback: newFeedback }
        : r
    ))

    setShowFeedbackForm(false)
    setSelectedReminder(null)
    
    Taro.showToast({ title: '打卡成功', icon: 'success' })
    console.log('[HomePage] 复诊打卡完成')
  }

  const handleCancelFeedback = () => {
    setShowFeedbackForm(false)
    setSelectedReminder(null)
  }

  const handleRefresh = () => {
    console.log('[HomePage] 下拉刷新')
    loadData()
    setTimeout(() => {
      Taro.stopPullDownRefresh()
    }, 1000)
  }

  const getBleedingText = (bleeding: string) => {
    const map: Record<string, string> = {
      none: '无出血',
      light: '少量出血',
      medium: '中度出血',
      heavy: '大量出血'
    }
    return map[bleeding] || bleeding
  }

  const getBraceFitText = (fit: string) => {
    const map: Record<string, string> = {
      good: '合适',
      normal: '正常',
      tight: '偏紧',
      loose: '偏松'
    }
    return map[fit] || fit
  }

  const getPainText = (level: number) => {
    const texts = ['', '无痛', '轻微', '中度', '较重', '剧烈']
    return texts[level] || ''
  }

  const upcomingList = reminders.filter(r => !r.isCompleted)
  const completedList = reminders.filter(r => r.isCompleted)
  const displayReminders = activeRevisitTab === 'upcoming' ? upcomingList : completedList

  if (!isLoggedIn && showLogin) {
    return (
      <View className={styles.loginModal}>
        <View className={styles.loginContent}>
          <View className={styles.loginHeader}>
            <Text className={styles.loginTitle}>欢迎使用</Text>
            <Text className={styles.loginSubtitle}>请使用手机号验证登录</Text>
          </View>

          <View className={styles.formGroup}>
            <Text className={styles.formLabel}>手机号</Text>
            <Input
              className={styles.input}
              type="number"
              maxlength={11}
              placeholder="请输入手机号"
              value={phone}
              onInput={(e) => setPhone(e.detail.value)}
            />
          </View>

          <View className={styles.formGroup}>
            <Text className={styles.formLabel}>验证码</Text>
            <View className={styles.inputRow}>
              <Input
                className={styles.input}
                type="number"
                maxlength={6}
                placeholder="请输入验证码"
                value={code}
                onInput={(e) => setCode(e.detail.value)}
              />
              <Button
                className={styles.codeBtn}
                disabled={countdown > 0}
                onClick={handleSendCode}
              >
                {countdown > 0 ? `${countdown}s` : '获取验证码'}
              </Button>
            </View>
          </View>

          <Button
            className={styles.loginBtn}
            loading={isLoading}
            onClick={handleLogin}
          >
            登录
          </Button>

          <Text className={styles.privacyText}>
            登录即表示您同意《用户服务协议》和《隐私政策》
          </Text>
        </View>
      </View>
    )
  }

  return (
    <ScrollView
      className={styles.pageContainer}
      scrollY
      onRefresh={handleRefresh}
      refresherEnabled
      refresherTriggered={false}
    >
      {/* 顶部用户信息区 */}
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <View className={styles.avatar}>
            <Text>{userInfo?.name?.charAt(0) || '张'}</Text>
          </View>
          <View className={styles.userText}>
            <Text className={styles.userName}>{userInfo?.name || '张小明'}</Text>
            <Text className={styles.userPhone}>{userInfo?.phone || '138****8888'}</Text>
          </View>
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statCard}>
            <Text className={styles.statValue}>{userInfo?.totalRecords || 0}</Text>
            <Text className={styles.statLabel}>就诊记录</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statValue}>
              {upcomingList.length}
            </Text>
            <Text className={styles.statLabel}>待复诊</Text>
          </View>
        </View>
      </View>

      {/* 快捷功能入口 */}
      <View className={styles.quickActions}>
        <View className={styles.actionRow}>
          <View className={styles.actionCard} onClick={handleGoToAuth}>
            <Text className={styles.actionIcon}>🔐</Text>
            <View className={styles.actionText}>
              <Text className={styles.actionTitle}>资料授权</Text>
              <Text className={styles.actionDesc}>生成限时查看码</Text>
            </View>
          </View>
          <View className={styles.actionCard} onClick={handleScrollToRevisit}>
            <Text className={styles.actionIcon}>📅</Text>
            <View className={styles.actionText}>
              <Text className={styles.actionTitle}>复诊打卡</Text>
              <Text className={styles.actionDesc}>确认到院反馈</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 就诊记录列表 */}
      <View className={styles.recordsSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>就诊记录 ({records.length})</Text>
        </View>
        <View className={styles.recordsList}>
          {records.map((record) => (
            <RecordCard
              key={record.id}
              record={record}
              onClick={() => handleRecordClick(record)}
            />
          ))}
        </View>
      </View>

      {/* 复诊打卡区域 */}
      <View className={styles.revisitSection} ref={revisitRef} id="revisitSection">
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>复诊打卡</Text>
        </View>

        {/* 统计卡片 */}
        <View className={styles.statsRow}>
          <View className={styles.statCardLight}>
            <Text className={styles.statValueDark}>{upcomingList.length}</Text>
            <Text className={styles.statLabelDark}>待复诊</Text>
          </View>
          <View className={styles.statCardLight}>
            <Text className={styles.statValueDark}>{completedList.length}</Text>
            <Text className={styles.statLabelDark}>已完成</Text>
          </View>
        </View>

        {/* Tab切换 */}
        <View className={styles.tabs}>
          <View
            className={classnames(styles.tabItem, activeRevisitTab === 'upcoming' && styles.active)}
            onClick={() => setActiveRevisitTab('upcoming')}
          >
            待复诊 ({upcomingList.length})
          </View>
          <View
            className={classnames(styles.tabItem, activeRevisitTab === 'completed' && styles.active)}
            onClick={() => setActiveRevisitTab('completed')}
          >
            已完成 ({completedList.length})
          </View>
        </View>

        {/* 列表内容 */}
        {displayReminders.length > 0 ? (
          <View>
            {displayReminders.map((reminder) => (
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                onCheckIn={() => handleCheckIn(reminder)}
                onViewFeedback={() => handleViewFeedback(reminder)}
              />
            ))}
          </View>
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>
              {activeRevisitTab === 'upcoming' ? '✅' : '📋'}
            </Text>
            <Text className={styles.emptyText}>
              {activeRevisitTab === 'upcoming' ? '暂无待复诊项目' : '暂无已完成记录'}
            </Text>
          </View>
        )}
      </View>

      {/* 底部占位 */}
      <View className={styles.bottomPlaceholder} />

      {/* 反馈表单弹窗 */}
      {showFeedbackForm && selectedReminder && (
        <FeedbackForm
          showBraceFit={selectedReminder.type === 'orthodontics'}
          onSubmit={handleSubmitFeedback}
          onCancel={handleCancelFeedback}
        />
      )}

      {/* 反馈详情弹窗 */}
      {showFeedbackDetail && selectedReminder && selectedReminder.feedback && (
        <View className={styles.feedbackModal} onClick={() => setShowFeedbackDetail(false)}>
          <View className={styles.feedbackModalContent} onClick={(e) => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>反馈详情</Text>
              <Text className={styles.modalClose} onClick={() => setShowFeedbackDetail(false)}>✕</Text>
            </View>

            <View className={styles.feedbackInfo}>
              <Text className={styles.feedbackType}>{selectedReminder.typeName}</Text>
              <Text className={styles.feedbackDate}>{formatDate(selectedReminder.date)}</Text>
            </View>

            <Text className={styles.sectionTitle}>反馈内容</Text>
            
            <View className={styles.feedbackItem}>
              <Text className={styles.feedbackLabel}>疼痛程度</Text>
              <View className={styles.painIndicator}>
                <View className={styles.painDots}>
                  {[1, 2, 3, 4, 5].map((level) => (
                    <Text
                      key={level}
                      className={classnames(
                        styles.painDot,
                        level <= selectedReminder.feedback!.painLevel && styles.painDotActive
                      )}
                    />
                  ))}
                </View>
                <Text className={styles.painText}>
                  {getPainText(selectedReminder.feedback!.painLevel)}
                </Text>
              </View>
            </View>

            <View className={styles.feedbackItem}>
              <Text className={styles.feedbackLabel}>出血情况</Text>
              <Text className={styles.feedbackValue}>
                {getBleedingText(selectedReminder.feedback!.bleeding)}
              </Text>
            </View>

            {selectedReminder.feedback!.braceFit && (
              <View className={styles.feedbackItem}>
                <Text className={styles.feedbackLabel}>牙套佩戴</Text>
                <Text className={styles.feedbackValue}>
                  {getBraceFitText(selectedReminder.feedback!.braceFit)}
                </Text>
              </View>
            )}

            {selectedReminder.feedback!.note && (
              <View className={styles.feedbackNote}>
                <Text className={styles.noteLabel}>其他说明</Text>
                <Text className={styles.noteText}>{selectedReminder.feedback!.note}</Text>
              </View>
            )}

            <Text className={styles.feedbackTime}>
              提交时间：{selectedReminder.feedback!.submittedAt}
            </Text>

            <Button className={styles.closeBtn} onClick={() => setShowFeedbackDetail(false)}>
              关闭
            </Button>
          </View>
        </View>
      )}
    </ScrollView>
  )
}

export default HomePage
