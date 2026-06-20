// 就诊记录类型
export interface DentalRecord {
  id: string
  date: string
  doctorName: string
  department: string
  toothPosition: string[]
  diagnosis: string
  simpleDiagnosis: string
  treatment: string
  plainAdvice: string[]
  medicalAdvice: string
  cost: number
  images?: string[]
  prescription?: string[]
}

// 复诊提醒类型
export interface RevisitReminder {
  id: string
  type: 'cleaning' | 'orthodontics' | 'implant' | 'checkup'
  typeName: string
  date: string
  doctorName: string
  hospital: string
  isCompleted: boolean
  feedback?: RevisitFeedback
}

// 复诊反馈类型
export interface RevisitFeedback {
  painLevel: number
  bleeding: 'none' | 'light' | 'medium' | 'heavy'
  braceFit?: 'good' | 'normal' | 'tight' | 'loose'
  note?: string
  submittedAt: string
}

// 授权类型
export interface AuthCode {
  id: string
  recordId: string
  recordDate: string
  includeRecords: boolean
  includeImages: boolean
  includePrescription: boolean
  code: string
  expireAt: string
  createdAt: string
  viewCount: number
}

// 授权配置类型
export interface AuthConfig {
  recordId: string
  recordDate: string
  includeRecords: boolean
  includeImages: boolean
  includePrescription: boolean
  duration: number
}

// 用户信息类型
export interface UserInfo {
  name: string
  phone: string
  avatar?: string
  totalRecords: number
  nextVisit?: string
}
