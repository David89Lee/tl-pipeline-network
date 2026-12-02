import axios from 'axios'

type ApiResponse<T> = {
  code: number
  msg: string
  data: T
}

const success = <T,>(data: T): ApiResponse<T> => ({
  code: 200,
  msg: 'success',
  data,
})

const POINT_COUNT = 102

const monitorPoints = Array.from(
  { length: POINT_COUNT },
  (_, index) => `G4-${String(243 - Math.floor(index / 6)).padStart(3, '0')}测点-${(index % 6) + 1}`,
)

function makeTemperatures(offset: number, phase: number) {
  return Array.from({ length: POINT_COUNT }, (_, index) => {
    const anomaly = index >= 62 && index <= 66 ? 30 + (index - 62) * 2.5 : 0
    const wave = Math.sin((index + phase) / 7) * 2.8 + Math.cos((index + phase) / 13) * 1.4
    return Number((143 + offset + wave + anomaly).toFixed(1))
  })
}

function makeHeatLosses(offset: number) {
  return Array.from({ length: POINT_COUNT }, (_, index) => {
    const anomaly = index >= 62 && index <= 66 ? 18 + (index - 62) * 1.6 : 0
    return Number((12.4 + offset + Math.sin(index / 9) * 1.8 + anomaly).toFixed(2))
  })
}

const temperatures1 = makeTemperatures(0, 0)
const temperatures2 = makeTemperatures(0.8, 5)
const temperatures3 = makeTemperatures(1.6, 11)

const anomalies = Array.from(
  { length: POINT_COUNT },
  (_, index) => index >= 63 && index <= 65,
)

const deviceExceptions = Array.from({ length: POINT_COUNT }, (_, index) => index === 41)

const times = Array.from(
  { length: 24 },
  (_, index) => `2026.11.25 ${String(index).padStart(2, '0')}时`,
)

const threePointsData = {
  Times: times,
  WindSpeed: times.map((_, index) => Number((3.2 + Math.sin(index / 4) * 0.5).toFixed(1))),
  EnvTemperature: times.map((_, index) => Number((28.5 + Math.cos(index / 5) * 1.2).toFixed(1))),
  AbnormalTemperature: times.map(() => 182.4),
  C1: times.map((_, index) => Number((146 + Math.sin(index / 3) * 2.2).toFixed(1))),
  C2: times.map((_, index) => Number((145.2 + Math.cos(index / 4) * 1.8).toFixed(1))),
  C3: times.map((_, index) => Number((146.8 + Math.sin(index / 5) * 2.0).toFixed(1))),
}

const mockExcelBase64 = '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'

const responses: Record<string, ApiResponse<unknown>> = {
  '/api/v1/heat-loss-data': success([
    { PipeSection: '瑞恒线-1#管段', HeatLoss: 14.8, Standard: 96.2, TotalHeat: 2380 },
    { PipeSection: '瑞恒线-2#管段', HeatLoss: 18.6, Standard: 96.2, TotalHeat: 2960 },
    { PipeSection: '瑞恒线-3#管段', HeatLoss: 25.4, Standard: 96.2, TotalHeat: 4020 },
    { PipeSection: '瑞恒线-4#管段', HeatLoss: 16.9, Standard: 96.2, TotalHeat: 2640 },
    { PipeSection: '瑞恒线-5#管段', HeatLoss: 21.2, Standard: 96.2, TotalHeat: 3410 },
  ]),
  '/api/v1/insulation-performance-data': success([
    { Year: 2019, Loss: 17.2, PredictedLifespan: 12.8 },
    { Year: 2020, Loss: 18.5, PredictedLifespan: 11.4 },
    { Year: 2021, Loss: 19.1, PredictedLifespan: 10.2 },
    { Year: 2022, Loss: 20.6, PredictedLifespan: 8.9 },
    { Year: 2023, Loss: 21.4, PredictedLifespan: 7.6 },
    { Year: 2024, Loss: 22.2, PredictedLifespan: 6.4 },
    { Year: 2025, Loss: 23.1, PredictedLifespan: 5.1 },
    { Year: 2026, Loss: 23.8, PredictedLifespan: 4.2 },
    { Year: 2027, Loss: 24.9, PredictedLifespan: 3.1 },
    { Year: 2028, Loss: 26.2, PredictedLifespan: 1.8 },
    { Year: 2029, Loss: 28.0, PredictedLifespan: 0 },
  ]),
  '/api/v1/insulation-monitor-data': success({
    MonitorPoints1: monitorPoints,
    MonitorPoints2: monitorPoints,
    MonitorPoints3: monitorPoints,
    Temperatures1: temperatures1,
    Temperatures2: temperatures2,
    Temperatures3: temperatures3,
    Anomalies1: anomalies,
    Anomalies2: anomalies.map((value, index) => value && index !== 64),
    Anomalies3: anomalies.map((value, index) => value && index === 65),
    HeatLosses1: makeHeatLosses(0),
    HeatLosses2: makeHeatLosses(1.2),
    HeatLosses3: makeHeatLosses(2.4),
    DeviceExceptions1: deviceExceptions,
    DeviceExceptions2: deviceExceptions.map((value, index) => value && index === 42),
    DeviceExceptions3: deviceExceptions.map((value, index) => value && index === 40),
    AbnormalTemperature: 182.4,
    EnvTemperature: 29.6,
    WindSpeed: 3.4,
  }),
  '/api/v1/three-points-data': success(threePointsData),
  '/api/v1/three-points-data/export': success({
    filename: '截面三点历史数据.xlsx',
    content_type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    body: mockExcelBase64,
  }),
}

function getMockResponse(url?: string) {
  if (!url) return undefined
  return responses[url.split('?')[0]]
}

function isApiResponse(value: unknown) {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { code?: number }).code === 200 &&
    'data' in value
  )
}

export function installMockApi() {
  axios.interceptors.response.use(
    (response) => {
      const mock = getMockResponse(response.config.url)
      if (mock && !isApiResponse(response.data)) {
        return { ...response, data: mock }
      }
      return response
    },
    (error) => {
      const mock = getMockResponse(error?.config?.url)
      if (!mock) return Promise.reject(error)
      return Promise.resolve({
        data: mock,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: error.config,
      })
    },
  )
}