import type { DentalRecord, RevisitReminder, AuthCode, UserInfo } from '@/types/dental'

// 用户信息
export const mockUserInfo: UserInfo = {
  name: '张小明',
  phone: '138****8888',
  totalRecords: 12,
  nextVisit: '2026-07-15'
}

// 就诊记录列表
export const mockDentalRecords: DentalRecord[] = [
  {
    id: 'R001',
    date: '2026-06-10',
    doctorName: '李医生',
    department: '牙体牙髓科',
    toothPosition: ['36', '37'],
    diagnosis: '36、37深龋，已行根管治疗术',
    simpleDiagnosis: '左下后牙有蛀牙，已经烂到神经了，做了根管治疗',
    treatment: '根管治疗（RCT）+ 树脂充填',
    plainAdvice: [
      '治疗后2小时内不要吃东西，24小时内不要用这边咬硬物',
      '根管治疗后的牙齿比较脆，建议做个牙冠保护起来',
      '近期可能会有轻微胀痛，属于正常反应，3-5天会缓解',
      '如果疼痛加重或出现肿胀，请及时复诊',
      '建议1-2周后做牙冠修复'
    ],
    medicalAdvice: '1. 术后禁食2小时，禁患侧咀嚼硬物24小时；2. 建议桩核冠修复；3. 若出现疼痛加重、肿胀等不适随诊；4. 定期复查',
    cost: 3800,
    images: [
      'https://picsum.photos/id/1/300/300',
      'https://picsum.photos/id/2/300/300'
    ],
    prescription: ['阿莫西林胶囊 0.5g tid', '布洛芬缓释胶囊 0.3g qd']
  },
  {
    id: 'R002',
    date: '2026-04-20',
    doctorName: '王医生',
    department: '牙周科',
    toothPosition: ['全口'],
    diagnosis: '慢性牙周炎，牙结石II度',
    simpleDiagnosis: '牙齿上有牙结石和菌斑，牙龈有点发炎，做了洗牙和牙周治疗',
    treatment: '全口超声波洁治 + 牙周刮治',
    plainAdvice: [
      '洗牙后几天内牙齿可能会有点敏感，不要吃太烫太冰的',
      '每天认真刷牙至少2分钟，用巴氏刷牙法',
      '配合使用牙线或牙缝刷清洁牙缝',
      '建议每半年洗一次牙'
    ],
    medicalAdvice: '1. 术后避免冷热刺激；2. 巴氏刷牙法，每日2次，每次2分钟；3. 配合牙线使用；4. 6个月后复查',
    cost: 680
  },
  {
    id: 'R003',
    date: '2026-02-15',
    doctorName: '陈医生',
    department: '口腔正畸科',
    toothPosition: ['全口'],
    diagnosis: '安氏II类错颌畸形，牙列拥挤',
    simpleDiagnosis: '牙齿排列不齐，上牙有点突出，正在戴牙套矫正中',
    treatment: '固定矫治器调整（第8次复诊）',
    plainAdvice: [
      '这次调整后前3天牙齿会有点酸，吃软一点的食物',
      '不要啃骨头、咬坚果、咬指甲等硬物',
      '如果有牙套磨嘴，可以用保护蜡贴上',
      '一定要认真刷牙，饭后漱口，避免牙齿脱矿',
      '下次复诊时间：2026年4月15日'
    ],
    medicalAdvice: '1. 矫治力施加后3-5天牙齿酸痛为正常反应；2. 避免过硬过粘食物；3. 保持口腔卫生，使用正畸牙刷；4. 按时复诊，不适随诊',
    cost: 300
  },
  {
    id: 'R004',
    date: '2025-12-08',
    doctorName: '刘医生',
    department: '口腔颌面外科',
    toothPosition: ['48'],
    diagnosis: '48近中低位阻生智齿',
    simpleDiagnosis: '右下智齿横着长，顶到前面的牙齿，已经拔掉了',
    treatment: '48阻生齿拔除术',
    plainAdvice: [
      '拔牙后咬住棉球40分钟，不要吐口水',
      '2小时后可进食温凉软食，不要用拔牙侧咀嚼',
      '24小时内不要刷牙漱口，不要吸吮伤口',
      '可以冰敷减轻肿胀，48小时后热敷',
      '如果出血不止或剧烈疼痛，请立即复诊'
    ],
    medicalAdvice: '1. 棉球咬紧40分钟后吐出；2. 24小时内禁刷牙漱口、吸吮、吐口水；3. 进温凉软食；4. 口服抗生素3天；5. 1周后拆线',
    cost: 1200,
    prescription: ['头孢克肟胶囊 0.1g bid', '甲硝唑片 0.4g tid']
  },
  {
    id: 'R005',
    date: '2025-09-20',
    doctorName: '李医生',
    department: '牙体牙髓科',
    toothPosition: ['26'],
    diagnosis: '26颌面中龋',
    simpleDiagnosis: '左上后牙有蛀牙，还没烂到神经，直接补起来了',
    treatment: '复合树脂充填修复',
    plainAdvice: [
      '补牙后2小时内不要吃东西',
      '不要咬太硬的东西，如骨头、坚果等',
      '如果有咬合高点或疼痛，及时复诊调整',
      '建议每半年检查一次牙齿'
    ],
    medicalAdvice: '1. 术后2小时禁食；2. 避免患侧咀嚼硬物；3. 如有咬合不适及时复诊；4. 定期口腔检查',
    cost: 480
  },
  {
    id: 'R006',
    date: '2025-06-15',
    doctorName: '张医生',
    department: '口腔修复科',
    toothPosition: ['11', '21'],
    diagnosis: '11、21外伤后切角缺损',
    simpleDiagnosis: '门牙摔掉了一小块，用树脂补起来了',
    treatment: '前牙美学树脂修复',
    plainAdvice: [
      '不要用门牙咬硬物，如啃苹果、咬瓶盖等',
      '如果出现牙齿变色或疼痛，及时复诊',
      '建议定期复查，观察牙髓活力'
    ],
    medicalAdvice: '1. 前牙避免咬硬物及外伤；2. 观察牙髓活力，如出现自发痛、夜间痛及时复诊；3. 6个月后复查',
    cost: 1600
  },
  {
    id: 'R007',
    date: '2025-03-10',
    doctorName: '王医生',
    department: '牙周科',
    toothPosition: ['全口'],
    diagnosis: '慢性龈炎',
    simpleDiagnosis: '牙龈有点红肿发炎，刷牙会出血，做了洗牙',
    treatment: '全口超声波洁治',
    plainAdvice: [
      '洗牙后几天可能有点出血和敏感，是正常的',
      '每天认真刷牙，用牙线清洁牙缝',
      '建议每半年洗一次牙'
    ],
    medicalAdvice: '1. 术后避免冷热刺激；2. 正确刷牙，每日2次；3. 使用牙线；4. 6个月后复查',
    cost: 380
  },
  {
    id: 'R008',
    date: '2024-12-20',
    doctorName: '李医生',
    department: '牙体牙髓科',
    toothPosition: ['46'],
    diagnosis: '46深龋，可复性牙髓炎',
    simpleDiagnosis: '右下后牙蛀牙比较深，接近神经，先保守治疗观察',
    treatment: '间接盖髓术 + 树脂充填',
    plainAdvice: [
      '近期避免过冷过热刺激',
      '如果出现自发痛、夜间痛，说明神经发炎了，需要做根管治疗',
      '观察2周，如果没有不适就没事了'
    ],
    medicalAdvice: '1. 避免冷热刺激；2. 观察2周，如出现牙髓炎症状需行根管治疗；3. 定期复查',
    cost: 580
  }
]

// 复诊提醒列表
export const mockRevisitReminders: RevisitReminder[] = [
  {
    id: 'V001',
    type: 'cleaning',
    typeName: '洁牙',
    date: '2026-07-15',
    doctorName: '王医生',
    hospital: '悦齿口腔诊所',
    isCompleted: false
  },
  {
    id: 'V002',
    type: 'orthodontics',
    typeName: '正畸复查',
    date: '2026-06-25',
    doctorName: '陈医生',
    hospital: '悦齿口腔诊所',
    isCompleted: false
  },
  {
    id: 'V003',
    type: 'checkup',
    typeName: '根管治疗后复查',
    date: '2026-07-10',
    doctorName: '李医生',
    hospital: '悦齿口腔诊所',
    isCompleted: false
  },
  {
    id: 'V004',
    type: 'implant',
    typeName: '种植复查',
    date: '2026-05-20',
    doctorName: '刘医生',
    hospital: '悦齿口腔诊所',
    isCompleted: true,
    feedback: {
      painLevel: 1,
      bleeding: 'none',
      note: '恢复良好，无不适',
      submittedAt: '2026-05-20 10:30'
    }
  },
  {
    id: 'V005',
    type: 'cleaning',
    typeName: '洁牙',
    date: '2026-04-20',
    doctorName: '王医生',
    hospital: '悦齿口腔诊所',
    isCompleted: true,
    feedback: {
      painLevel: 2,
      bleeding: 'light',
      note: '洗牙后有点敏感，几天后好转',
      submittedAt: '2026-04-20 14:20'
    }
  }
]

// 授权码列表
export const mockAuthCodes: AuthCode[] = [
  {
    id: 'A001',
    recordId: 'R001',
    recordDate: '2026-06-10',
    includeRecords: true,
    includeImages: true,
    includePrescription: true,
    code: 'DK8M2P',
    expireAt: '2026-06-17 23:59',
    createdAt: '2026-06-10 15:30',
    viewCount: 2
  },
  {
    id: 'A002',
    recordId: 'R004',
    recordDate: '2025-12-08',
    includeRecords: true,
    includeImages: false,
    includePrescription: true,
    code: 'F3X7Z9',
    expireAt: '2025-12-15 23:59',
    createdAt: '2025-12-08 16:45',
    viewCount: 1
  }
]
