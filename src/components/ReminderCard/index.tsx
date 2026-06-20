import React from 'react'
import { View, Text, Button } from '@tarojs/components'
import classnames from 'classnames'
import type { RevisitReminder } from '@/types/dental'
import { formatDateShort, getDaysUntil } from '@/utils/date'
import styles from './index.module.scss'

interface ReminderCardProps {
  reminder: RevisitReminder
  onCheckIn?: () => void
  onViewFeedback?: () => void
}

const ReminderCard: React.FC<ReminderCardProps> = ({ reminder, onCheckIn, onViewFeedback }) => {
  const daysUntil = getDaysUntil(reminder.date)
  
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'cleaning': return '🦷'
      case 'orthodontics': return '😁'
      case 'implant': return '🔩'
      case 'checkup': return '📋'
      default: return '👨‍⚕️'
    }
  }

  const getTypeTagClass = (type: string) => {
    switch (type) {
      case 'cleaning': return styles.tagBlue
      case 'orthodontics': return styles.tagOrange
      case 'implant': return styles.tagGreen
      case 'checkup': return styles.tagTeal
      default: return styles.tagTeal
    }
  }

  const handleCheckIn = (e: any) => {
    e.stopPropagation()
    if (onCheckIn) {
      onCheckIn()
    }
  }

  const handleViewFeedback = (e: any) => {
    e.stopPropagation()
    if (onViewFeedback) {
      onViewFeedback()
    }
  }

  return (
    <View className={classnames(styles.card, reminder.isCompleted && styles.completed)}>
      <View className={styles.header}>
        <View className={styles.left}>
          <Text className={styles.icon}>{getTypeIcon(reminder.type)}</Text>
          <View className={styles.info}>
            <Text className={styles.typeName}>{reminder.typeName}</Text>
            <Text className={styles.subInfo}>{reminder.doctorName} · {reminder.hospital}</Text>
          </View>
        </View>
        <View className={styles.right}>
          <Text className={classnames(styles.tag, getTypeTagClass(reminder.type))}>
            {reminder.typeName}
          </Text>
        </View>
      </View>

      <View className={styles.dateRow}>
        <Text className={styles.date}>{formatDateShort(reminder.date)}</Text>
        {!reminder.isCompleted && (
          <View className={styles.daysBadge}>
            {daysUntil > 0 ? (
              <Text className={styles.daysText}>还有 {daysUntil} 天</Text>
            ) : daysUntil === 0 ? (
              <Text className={styles.daysTextToday}>今天</Text>
            ) : (
              <Text className={styles.daysTextOverdue}>已过期 {-daysUntil} 天</Text>
            )}
          </View>
        )}
        {reminder.isCompleted && (
          <View className={styles.completedBadge}>
            <Text className={styles.completedText}>✓ 已完成</Text>
          </View>
        )}
      </View>

      {reminder.isCompleted && reminder.feedback && (
        <View className={styles.feedbackPreview}>
          <View className={styles.feedbackRow}>
            <Text className={styles.feedbackLabel}>疼痛：</Text>
            <View className={styles.painDots}>
              {[1, 2, 3, 4, 5].map((level) => (
                <Text
                  key={level}
                  className={classnames(
                    styles.painDot,
                    level <= reminder.feedback!.painLevel && styles.painDotActive
                  )}
                />
              ))}
            </View>
          </View>
          {reminder.feedback.note && (
            <Text className={styles.feedbackNote}>{reminder.feedback.note}</Text>
          )}
        </View>
      )}

      <View className={styles.actionRow}>
        {!reminder.isCompleted && (
          <Button className={styles.checkInBtn} onClick={handleCheckIn}>
            确认到院
          </Button>
        )}
        {reminder.isCompleted && reminder.feedback && (
          <Button className={styles.viewBtn} onClick={handleViewFeedback}>
            查看反馈
          </Button>
        )}
      </View>
    </View>
  )
}

export default ReminderCard
