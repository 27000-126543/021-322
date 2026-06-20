import React from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import type { DentalRecord } from '@/types/dental'
import { formatDate } from '@/utils/date'
import styles from './index.module.scss'

interface RecordCardProps {
  record: DentalRecord
  onClick?: () => void
  showAuth?: boolean
  onAuth?: () => void
}

const RecordCard: React.FC<RecordCardProps> = ({ record, onClick, showAuth, onAuth }) => {
  const handleClick = () => {
    if (onClick) {
      onClick()
    }
  }

  const handleAuth = (e: any) => {
    e.stopPropagation()
    if (onAuth) {
      onAuth()
    }
  }

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <View className={styles.dateRow}>
          <Text className={styles.date}>{formatDate(record.date)}</Text>
          <View className={styles.tags}>
            {record.toothPosition.slice(0, 3).map((tooth, idx) => (
              <Text key={idx} className={classnames(styles.tag, styles.tagTeal)}>
                {tooth}
              </Text>
            ))}
          </View>
        </View>
        <Text className={styles.department}>{record.department} · {record.doctorName}</Text>
      </View>
      
      <View className={styles.content}>
        <Text className={styles.diagnosis}>{record.simpleDiagnosis}</Text>
      </View>
      
      <View className={styles.footer}>
        <View className={styles.treatment}>
          <Text className={styles.label}>治疗：</Text>
          <Text className={styles.value}>{record.treatment}</Text>
        </View>
        
        <View className={styles.advice}>
          <Text className={styles.adviceIcon}>💡</Text>
          <Text className={styles.adviceText}>{record.plainAdvice[0]}</Text>
        </View>
      </View>
      
      {showAuth && (
        <View className={styles.actionRow}>
          <View className={styles.cost}>
          <Text className={styles.costLabel}>费用：</Text>
          <Text className={styles.costValue}>¥{record.cost}</Text>
        </View>
          <Button className={styles.authBtn} onClick={handleAuth}>
            生成授权
          </Button>
        </View>
      )}
    </View>
  )
}

export default RecordCard
