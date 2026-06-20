import React, { useState } from 'react'
import { View, Text, Button, Textarea } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import type { RevisitFeedback } from '@/types/dental'
import styles from './index.module.scss'

interface FeedbackFormProps {
  showBraceFit?: boolean
  onSubmit: (feedback: RevisitFeedback) => void
  onCancel: () => void
}

const FeedbackForm: React.FC<FeedbackFormProps> = ({ showBraceFit, onSubmit, onCancel }) => {
  const [painLevel, setPainLevel] = useState(2)
  const [bleeding, setBleeding] = useState<'none' | 'light' | 'medium' | 'heavy'>('none')
  const [braceFit, setBraceFit] = useState<'good' | 'normal' | 'tight' | 'loose'>('normal')
  const [note, setNote] = useState('')

  const handleSubmit = () => {
    const feedback: RevisitFeedback = {
      painLevel,
      bleeding,
      braceFit: showBraceFit ? braceFit : undefined,
      note: note || undefined,
      submittedAt: new Date().toISOString()
    }
    console.log('[FeedbackForm] 提交反馈:', feedback)
    onSubmit(feedback)
  }

  const bleedingOptions = [
    { value: 'none', label: '无出血', desc: '一切正常' },
    { value: 'light', label: '少量出血', desc: '漱口后停止' },
    { value: 'medium', label: '中度出血', desc: '需要压迫止血' },
    { value: 'heavy', label: '大量出血', desc: '出血不止' }
  ]

  const braceOptions = [
    { value: 'good', label: '合适', desc: '佩戴舒适' },
    { value: 'normal', label: '正常', desc: '略有酸胀' },
    { value: 'tight', label: '偏紧', desc: '牙齿酸痛明显' },
    { value: 'loose', label: '偏松', desc: '感觉不够力' }
  ]

  return (
    <View className={styles.modal}>
      <View className={styles.modalContent}>
        <View className={styles.header}>
          <Text className={styles.title}>复诊反馈</Text>
          <Text className={styles.subtitle}>帮助我们了解您的恢复情况</Text>
        </View>

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>疼痛程度</Text>
          <View className={styles.painScale}>
            {[1, 2, 3, 4, 5].map((level) => (
              <View
                key={level}
                className={classnames(
                  styles.painItem,
                  painLevel === level && styles.painItemActive
                )}
                onClick={() => setPainLevel(level)}
              >
                <Text
                  className={classnames(
                    styles.painEmoji,
                    painLevel >= level && styles.painEmojiActive
                  )}
                >
                  {level === 1 ? '😊' : level === 2 ? '🙂' : level === 3 ? '😐' : level === 4 ? '😣' : '😫'}
                </Text>
                <Text
                  className={classnames(
                    styles.painLabel,
                    painLevel === level && styles.painLabelActive
                  )}
                >
                  {level === 1 ? '无痛' : level === 2 ? '轻微' : level === 3 ? '中度' : level === 4 ? '较重' : '剧烈'}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>出血情况</Text>
          <View className={styles.optionsGrid}>
            {bleedingOptions.map((option) => (
              <View
                key={option.value}
                className={classnames(
                  styles.optionCard,
                  bleeding === option.value && styles.optionCardActive
                )}
                onClick={() => setBleeding(option.value as any)}
              >
                <Text className={styles.optionLabel}>{option.label}</Text>
                <Text className={styles.optionDesc}>{option.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {showBraceFit && (
          <View className={styles.section}>
            <Text className={styles.sectionTitle}>牙套佩戴情况</Text>
            <View className={styles.optionsGrid}>
              {braceOptions.map((option) => (
                <View
                  key={option.value}
                  className={classnames(
                    styles.optionCard,
                    braceFit === option.value && styles.optionCardActive
                  )}
                  onClick={() => setBraceFit(option.value as any)}
                >
                  <Text className={styles.optionLabel}>{option.label}</Text>
                  <Text className={styles.optionDesc}>{option.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>其他说明（选填）</Text>
          <Textarea
            className={styles.textarea}
            placeholder="请描述您的其他感受或问题..."
            value={note}
            onInput={(e) => setNote(e.detail.value)}
            maxlength={200}
          />
          <Text className={styles.charCount}>{note.length}/200</Text>
        </View>

        <View className={styles.actions}>
          <Button className={styles.cancelBtn} onClick={onCancel}>
            取消
          </Button>
          <Button className={styles.submitBtn} onClick={handleSubmit}>
            提交反馈
          </Button>
        </View>
      </View>
    </View>
  )
}

export default FeedbackForm
