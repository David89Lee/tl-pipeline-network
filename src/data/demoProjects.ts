export type DemoProjectType = 'steam' | 'lng'
export type DemoProjectLayout = 'asset-first' | 'trend-rail' | 'operations' | 'balanced' | 'diagnostic'

export type DemoProjectEnvironment = {
  temperature: number
  windSpeed: number
  humidity: number
}

export type DemoProject = {
  id: string
  name: string
  type: DemoProjectType
  layout: DemoProjectLayout
  accent: string
  secondary: string
  code: string
  location: string
  longitude: number
  latitude: number
  focus: string
  environment: DemoProjectEnvironment
}

export const demoProjects: DemoProject[] = [
  {
    id: 'tangshan-lng',
    name: '唐山曹妃甸LNG',
    type: 'lng',
    layout: 'asset-first',
    accent: '#63e6ff',
    secondary: '#2d83ff',
    code: 'TS-LNG-01',
    location: '唐山曹妃甸港区',
    longitude: 118.48,
    latitude: 38.94,
    focus: '接收站外输管线 · 冷能利用',
    environment: { temperature: 18.6, windSpeed: 4.1, humidity: 62 },
  },
  {
    id: 'tianjin-nangang-lng',
    name: '天津南港LNG冷网',
    type: 'lng',
    layout: 'trend-rail',
    accent: '#76d8ff',
    secondary: '#3d79ff',
    code: 'TJ-LNG-02',
    location: '天津南港工业区',
    longitude: 117.54,
    latitude: 38.77,
    focus: 'LNG 冷能 · 数据中心供冷',
    environment: { temperature: 20.1, windSpeed: 4.6, humidity: 59 },
  },
  {
    id: 'longkou-lng',
    name: '龙口LNG冷网',
    type: 'lng',
    layout: 'operations',
    accent: '#9f8cff',
    secondary: '#5b8cff',
    code: 'LK-LNG-03',
    location: '烟台龙口港区',
    longitude: 120.30,
    latitude: 37.68,
    focus: '管道保冷 · 光纤温度监测',
    environment: { temperature: 26.5, windSpeed: 3.2, humidity: 68 },
  },
  {
    id: 'yantai-wanhua-steam',
    name: '烟台万华蒸汽热网',
    type: 'steam',
    layout: 'balanced',
    accent: '#ffb45f',
    secondary: '#e97848',
    code: 'YT-STEAM-04',
    location: '烟台八角湾工业区',
    longitude: 121.14,
    latitude: 37.58,
    focus: '化工园区 · 多压力等级供汽',
    environment: { temperature: 23.8, windSpeed: 3.5, humidity: 64 },
  },
  {
    id: 'qingdao-lng',
    name: '青岛港LNG冷网',
    type: 'lng',
    layout: 'asset-first',
    accent: '#58e8dc',
    secondary: '#2d9dff',
    code: 'QD-LNG-05',
    location: '青岛董家口港区',
    longitude: 119.77,
    latitude: 35.59,
    focus: '冷能梯级利用 · 港区集中供冷',
    environment: { temperature: 21.4, windSpeed: 5.1, humidity: 72 },
  },
  {
    id: 'lianyungang-steam',
    name: '连云港蒸汽热网',
    type: 'steam',
    layout: 'diagnostic',
    accent: '#61d8ff',
    secondary: '#347eff',
    code: 'LYG-STEAM-06',
    location: '连云港石化园区',
    longitude: 119.59,
    latitude: 34.54,
    focus: '多源协同 · 蒸汽热网调度',
    environment: { temperature: 26, windSpeed: 3, humidity: 65 },
  },
  {
    id: 'shenghong-steam',
    name: '盛虹蒸汽热网',
    type: 'steam',
    layout: 'balanced',
    accent: '#ffad5c',
    secondary: '#ef643f',
    code: 'SH-STEAM-07',
    location: '苏州市吴江区盛泽镇',
    longitude: 120.66,
    latitude: 30.92,
    focus: '热电联产 · 园区蒸汽输配',
    environment: { temperature: 31, windSpeed: 2.8, humidity: 58 },
  },
  {
    id: 'ningbo-daxie-lng',
    name: '宁波大榭LNG冷网',
    type: 'lng',
    layout: 'operations',
    accent: '#8cc8ff',
    secondary: '#536dff',
    code: 'NB-LNG-08',
    location: '宁波大榭开发区',
    longitude: 121.96,
    latitude: 29.90,
    focus: '接收站外输 · 冷能综合利用',
    environment: { temperature: 24.2, windSpeed: 3.9, humidity: 71 },
  },
  {
    id: 'zhoushan-lng',
    name: '舟山LNG',
    type: 'lng',
    layout: 'trend-rail',
    accent: '#45efc0',
    secondary: '#23a8c9',
    code: 'ZS-LNG-09',
    location: '舟山LNG接收站',
    longitude: 122.10,
    latitude: 30.03,
    focus: '海岛接收站 · 长距离冷能输送',
    environment: { temperature: 22.4, windSpeed: 5.2, humidity: 74 },
  },
  {
    id: 'shanghai-chemical-steam',
    name: '上海化工区蒸汽热网',
    type: 'steam',
    layout: 'diagnostic',
    accent: '#ffbf70',
    secondary: '#e8844b',
    code: 'SHC-STEAM-10',
    location: '上海金山区',
    longitude: 121.32,
    latitude: 30.72,
    focus: '多热源协同 · 工业供汽',
    environment: { temperature: 25.6, windSpeed: 3.7, humidity: 69 },
  },
  {
    id: 'quanzhou-quangang-steam',
    name: '泉港蒸汽热网',
    type: 'steam',
    layout: 'balanced',
    accent: '#ffc168',
    secondary: '#df744b',
    code: 'QZ-STEAM-11',
    location: '泉州泉港石化园区',
    longitude: 118.93,
    latitude: 25.13,
    focus: '园区热网 · 智能调度',
    environment: { temperature: 28.3, windSpeed: 2.6, humidity: 76 },
  },
  {
    id: 'zhanjiang-donghai-steam',
    name: '湛江东海岛蒸汽热网',
    type: 'steam',
    layout: 'asset-first',
    accent: '#ff9f63',
    secondary: '#d75f42',
    code: 'ZJ-STEAM-12',
    location: '湛江东海岛工业区',
    longitude: 110.41,
    latitude: 21.02,
    focus: '炼化基地 · 蒸汽管网运维',
    environment: { temperature: 30.4, windSpeed: 3.1, humidity: 78 },
  },
]

export function getDemoProject(id: string | null) {
  return demoProjects.find((project) => project.id === id)
}

export function canOpenProjectDetail(id: string | null | undefined) {
  return id === 'shenghong-steam' || id === 'longkou-lng'
}