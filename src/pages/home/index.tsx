import React, { useState, useEffect } from 'react'
import { View, Text, Button, Input, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import RecordCard from '@/components/RecordCard'
import { mockUserInfo, mockDentalRecords, mockRevisitReminders } from '@/data/mockData'
import { formatDate, formatDateShort, getDaysUntil } from '@/utils/date'
import type { UserInfo, DentalRecord, RevisitReminder } from '@/types/dental'
import styles from './index.module.scss'

const HomePage: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showLogin, setShowLogin] = useState(true)
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [records, setRecords] = useState<DentalRecord[]>([])
  const [nextReminder, setNextReminder] = useState<RevisitReminder | null>(null)
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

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
    setRecords(mockDentalRecords.slice(0, 5))
    const upcoming = mockRevisitReminders.find(r => !r.isCompleted)
    setNextReminder(upcoming || null)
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

  const handleGoToRevisit = () => {
    console.log('[HomePage] 跳转到复诊打卡')
    Taro.switchTab({ url: '/pages/revisit/index' })
  }

  const handleRefresh = () => {
    console.log('[HomePage] 下拉刷新')
    loadData()
    setTimeout(() => {
      Taro.stopPullDownRefresh()
    }, 1000)
  }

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
              {userInfo?.nextVisit ? formatDateShort(userInfo.nextVisit) : '--'}
            </Text>
            <Text className={styles.statLabel}>下次复诊</Text>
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
          <View className={styles.actionCard} onClick={handleGoToRevisit}>
            <Text className={styles.actionIcon}>📅</Text>
            <View className={styles.actionText}>
              <Text className={styles.actionTitle}>复诊打卡</Text>
              <Text className={styles.actionDesc}>确认到院反馈</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 复诊提醒 */}
      {nextReminder && (
        <View className={styles.reminderSection}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>近期复诊提醒</Text>
            <Text className={styles.sectionMore} onClick={handleGoToRevisit}>查看全部</Text>
          </View>
          <View className={styles.reminderCard}>
            <View className={styles.reminderHeader}>
              <View className={styles.reminderType}>
                <Text className={styles.reminderIcon}>
                  {nextReminder.type === 'cleaning' ? '🦷' : 
                   nextReminder.type === 'orthodontics' ? '😁' : 
                   nextReminder.type === 'implant' ? '🔩' : '📋'}
                </Text>
                <Text className={styles.reminderName}>{nextReminder.typeName}</Text>
              </View>
              <Text className={styles.reminderDays}>
                {getDaysUntil(nextReminder.date) > 0 
                  ? `还有 ${getDaysUntil(nextReminder.date)} 天`
                  : getDaysUntil(nextReminder.date) === 0
                    ? '今天'
                    : `已过期 ${-getDaysUntil(nextReminder.date)} 天`}
              </Text>
            </View>
            <Text className={styles.reminderDate}>{formatDate(nextReminder.date)}</Text>
            <Text className={styles.reminderDoctor}>{nextReminder.doctorName} · {nextReminder.hospital}</Text>
          </View>
        </View>
      )}

      {/* 就诊记录列表 */}
      <View className={styles.recordsSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>最近就诊记录</Text>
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
    </ScrollView>
  )
}

export default HomePage
