import React, { useState, useEffect } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import ReminderCard from '@/components/ReminderCard'
import FeedbackForm from '@/components/FeedbackForm'
import { mockRevisitReminders } from '@/data/mockData'
import { formatDate, getCurrentDateTime } from '@/utils/date'
import type { RevisitReminder, RevisitFeedback } from '@/types/dental'
import styles from './index.module.scss'

const RevisitPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed'>('upcoming')
  const [reminders, setReminders] = useState<RevisitReminder[]>([])
  const [showFeedbackForm, setShowFeedbackForm] = useState(false)
  const [showFeedbackDetail, setShowFeedbackDetail] = useState(false)
  const [selectedReminder, setSelectedReminder] = useState<RevisitReminder | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    console.log('[RevisitPage] 加载数据...')
    setReminders(mockRevisitReminders)
  }

  const upcomingList = reminders.filter(r => !r.isCompleted)
  const completedList = reminders.filter(r => r.isCompleted)
  const displayList = activeTab === 'upcoming' ? upcomingList : completedList

  const handleCheckIn = (reminder: RevisitReminder) => {
    console.log('[RevisitPage] 确认到院，提醒ID:', reminder.id)
    setSelectedReminder(reminder)
    setShowFeedbackForm(true)
  }

  const handleViewFeedback = (reminder: RevisitReminder) => {
    console.log('[RevisitPage] 查看反馈，提醒ID:', reminder.id)
    setSelectedReminder(reminder)
    setShowFeedbackDetail(true)
  }

  const handleSubmitFeedback = (feedback: RevisitFeedback) => {
    if (!selectedReminder) return

    console.log('[RevisitPage] 提交反馈:', feedback)
    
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
    console.log('[RevisitPage] 复诊打卡完成')
  }

  const handleCancelFeedback = () => {
    setShowFeedbackForm(false)
    setSelectedReminder(null)
  }

  const handleRefresh = () => {
    console.log('[RevisitPage] 下拉刷新')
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

  return (
    <View className={styles.pageContainer}>
      <Text className={styles.pageTitle}>复诊打卡</Text>

      {/* 统计卡片 */}
      <View className={styles.statsRow}>
        <View className={styles.statCard}>
          <Text className={styles.statValue}>{upcomingList.length}</Text>
          <Text className={styles.statLabel}>待复诊</Text>
        </View>
        <View className={styles.statCard}>
          <Text className={styles.statValue}>{completedList.length}</Text>
          <Text className={styles.statLabel}>已完成</Text>
        </View>
      </View>

      {/* Tab切换 */}
      <View className={styles.tabs}>
        <View
          className={classnames(styles.tabItem, activeTab === 'upcoming' && styles.active)}
          onClick={() => setActiveTab('upcoming')}
        >
          待复诊 ({upcomingList.length})
        </View>
        <View
          className={classnames(styles.tabItem, activeTab === 'completed' && styles.active)}
          onClick={() => setActiveTab('completed')}
        >
          已完成 ({completedList.length})
        </View>
      </View>

      {/* 列表内容 */}
      {displayList.length > 0 ? (
        <View>
          {displayList.map((reminder) => (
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
            {activeTab === 'upcoming' ? '✅' : '📋'}
          </Text>
          <Text className={styles.emptyText}>
            {activeTab === 'upcoming' ? '暂无待复诊项目' : '暂无已完成记录'}
          </Text>
        </View>
      )}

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
    </View>
  )
}

export default RevisitPage
