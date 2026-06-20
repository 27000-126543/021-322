export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/auth/index',
    'pages/revisit/index',
    'pages/record-detail/index',
    'pages/auth-code/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#ffffff',
    navigationBarTitleText: '我的牙齿档案',
    navigationBarTextStyle: 'black',
    backgroundColor: '#F8FAFC'
  },
  tabBar: {
    color: '#94A3B8',
    selectedColor: '#2DD4BF',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '我的牙齿'
      },
      {
        pagePath: 'pages/auth/index',
        text: '资料授权'
      },
      {
        pagePath: 'pages/revisit/index',
        text: '复诊打卡'
      }
    ]
  }
})
