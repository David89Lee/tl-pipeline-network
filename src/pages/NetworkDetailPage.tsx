import { useEffect, useState, type CSSProperties } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import HeatLossPieChart from '../components/HeatLossPieChart'
import InsulationAnomaly from '../components/InsulationAnomaly'
import InsulationPerformance from '../components/InsulationPerformance'
import PipeHeatLossAnalysis from '../components/PipeHeatLossAnalysis'
import { canOpenProjectDetail, getDemoProject } from '../data/demoProjects'

type HeatSensorDefinition = {
  id: string
  point: string
  base: number
  status?: 'normal' | 'warning' | 'alarm'
}

const heatSensorDefinitions: HeatSensorDefinition[] = [
  { id: 'SH-HP-01', point: '1#热源出口', base: 291.4 },
  { id: 'SH-HP-02', point: '1#主管道', base: 287.2 },
  { id: 'SH-HP-03', point: '2#主管道', base: 284.9 },
  { id: 'SH-HP-04', point: '3#支线入口', base: 279.6 },
  { id: 'SH-HP-05', point: '东区用户入口', base: 271.8, status: 'alarm' },
  { id: 'SH-HP-06', point: '西区用户入口', base: 276.3 },
  { id: 'SH-HP-07', point: '凝结水回水', base: 92.8 },
  { id: 'SH-HP-08', point: '除氧器出口', base: 104.6 },
  { id: 'SH-HP-09', point: '1#减温站', base: 268.4 },
  { id: 'SH-HP-10', point: '2#减温站', base: 265.9 },
]

function round1(value: number) {
  return Math.round(value * 10) / 10
}

export default function NetworkDetailPage() {
  const navigate = useNavigate()
  const params = useParams()
  const [searchParams] = useSearchParams()
  const project = getDemoProject(params.projectId ?? searchParams.get('project'))
  const projectName = project?.name ?? '盛虹蒸汽热网'
  const projectAccent = project?.accent ?? '#ffad5c'
  const environment = project?.environment ?? { temperature: 31, windSpeed: 2.8, humidity: 58 }
  const themeClass = project ? ` project-theme--${project.id}` : ' project-theme--shenghong-steam'
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), 2000)
    return () => window.clearInterval(timer)
  }, [])

  const now = new Date()
  const dateText = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`
  const timeText = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  const weekText = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][now.getDay()]

  const supplyTemperature = round1(287.6 + Math.sin(tick * 0.55) * 0.9)
  const supplyPressure = Math.round((1.18 + Math.sin(tick * 0.4) * 0.02) * 100) / 100
  const steamFlow = round1(126.4 + Math.cos(tick * 0.5) * 1.8)
  const todaySteam = 2988 + tick * 0.1
  const heatLossRate = round1(2.4 + Math.sin(tick * 0.35) * 0.08)

  const sensorRows = heatSensorDefinitions.map((sensor, index) => ({
    ...sensor,
    value: round1(sensor.base + Math.sin(tick * 0.5 + index * 0.8) * 0.5),
  }))

  const kpis = [
    { label: '供汽温度', value: supplyTemperature.toFixed(1), unit: '℃', tone: 'good' },
    { label: '供汽压力', value: supplyPressure.toFixed(2), unit: 'MPa', tone: 'good' },
    { label: '瞬时流量', value: steamFlow.toFixed(1), unit: 't/h', tone: 'normal' },
    { label: '今日输汽量', value: Math.round(todaySteam).toLocaleString('zh-CN'), unit: 't', tone: 'normal' },
    { label: '管网热损率', value: heatLossRate.toFixed(1), unit: '%', tone: 'good' },
    { label: '测点在线率', value: '99.3', unit: '%', tone: 'good' },
  ]

  if (!project || !canOpenProjectDetail(project.id)) {
    return <Navigate to="/network/steam" replace />
  }

  return (
    <div
      className={`lng-dashboard heat-dashboard${themeClass}`}
      style={{ '--project-accent': projectAccent, '--project-accent-2': project?.secondary ?? '#ef643f' } as CSSProperties}
    >
      <AppHeader network="steam" projectName={projectName} projectCode={project?.code} accent={projectAccent} />

      <main className="lng-dashboard__body heat-dashboard__body">
        <section className="lng-panel sensor-panel heat-summary-panel">
          <div className="panel-heading">
            <span className="panel-icon" />
            <div>
              <h2>热网运行总览</h2>
              <p>STEAM NETWORK OVERVIEW</p>
            </div>
            <div className="heat-panel-badges">
              <span className="panel-badge heat-demo-badge">运行中</span>
              <span className="panel-badge panel-badge--alarm">报警 1</span>
            </div>
          </div>

          <div className="weather-card heat-weather-card">
            <div className="weather-card__top">
              <div>
                <span className="weather-location">{project?.code ?? 'SH-STEAM-07'} · {projectName}</span>
                <em className="weather-focus">{project?.focus ?? '热电联产 · 园区蒸汽输配'}</em>
                <strong>{dateText}</strong>
                <small>{weekText} · {project?.location ?? '项目地址待配置'}</small>
              </div>
              <div className="weather-symbol" aria-hidden="true">
                <span>☀</span>
                <i>{Math.round(environment.temperature)}°</i>
              </div>
            </div>
            <div className="environment-grid">
              <div>
                <label>环境温度</label>
                <strong>{environment.temperature}<small>℃</small></strong>
              </div>
              <div>
                <label>环境风速</label>
                <strong>{environment.windSpeed}<small>m/s</small></strong>
              </div>
              <div>
                <label>相对湿度</label>
                <strong>{environment.humidity}<small>%</small></strong>
              </div>
            </div>
          </div>

          <div className="heat-kpi-grid">
            {kpis.map((item) => (
              <div className={`heat-kpi heat-kpi--${item.tone}`} key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}<small>{item.unit}</small></strong>
              </div>
            ))}
          </div>

          <div className="heat-alarm-notice" role="alert">
            <span>当前报警</span>
            <strong>SH-HP-05 · 东区入口温度 {sensorRows[4].value.toFixed(1)}℃</strong>
            <em>高风险</em>
          </div>

          <div className="sensor-table-wrap heat-sensor-table">
            <div className="sensor-table-head">
              <span>热网测点</span>
              <span>温度值</span>
              <span>状态</span>
            </div>
            <div className="sensor-table-body">
              {sensorRows.map((sensor) => (
                <div className={`sensor-row${sensor.status === 'alarm' ? ' sensor-row--alarm' : sensor.status === 'warning' ? ' sensor-row--warn' : ''}`} key={sensor.id}>
                  <span><b>{sensor.id}</b><small>{sensor.point}</small></span>
                  <strong>{sensor.value.toFixed(1)}°C</strong>
                  <em>{sensor.status === 'alarm' ? '报警' : sensor.status === 'warning' ? '关注' : '正常'}</em>
                </div>
              ))}
            </div>
          </div>

          <div className="sensor-footnote heat-sensor-footnote">
            <span>在线测点 10 / 10</span>
            <span>采样周期 5s</span>
            <span>更新 {timeText}</span>
          </div>
        </section>

        <section className="lng-panel twin-panel heat-twin-panel">
          <div className="twin-panel__title">
            <div>
              <span>{projectName} · 数字孪生全景</span>
              <small>STEAM NETWORK DIGITAL TWIN</small>
            </div>
            <div className="heat-twin-title-meta">
              <div className="twin-legend heat-twin-legend">
                <span><i className="legend-dot legend-dot--amber" />主蒸汽管道</span>
                <span><i className="legend-dot legend-dot--cyan" />凝结水管道</span>
                <span><i className="legend-dot legend-dot--red" />关注管段</span>
              </div>
              <div className="twin-online"><i />实时画面</div>
            </div>
          </div>

          <div className="twin-viewport heat-twin-viewport">
            <iframe
              title={`${projectName}数字孪生场景`}
              src="http://vpn.szwutu.cn:5678/apps/client/#/share/5mk4x1nj4emrw56g11l6"
            />
            <div className="heat-twin-stamp">
              <span>{project?.code ?? 'SH-STEAM-07'}</span>
              <strong>{project?.location ?? '项目地址待配置'}</strong>
            </div>

            <button type="button" className="twin-back" onClick={() => navigate('/network/steam')}>
              ← 返回热网综合总览
            </button>

          </div>

          <div className="heat-twin-statusbar">
            <div>
              <small>当前工况</small>
              <strong>盛虹-3#管段</strong>
            </div>
            <div><small>供汽温度</small><b>{supplyTemperature.toFixed(1)}°C</b></div>
            <div><small>供汽压力</small><b>{supplyPressure.toFixed(2)} MPa</b></div>
            <div><small>瞬时流量</small><b>{steamFlow.toFixed(1)} t/h</b></div>
            <em>关注</em>
          </div>
        </section>

        <section className="side-charts heat-side-charts">
          <div className="hot-slot heat-pie-slot">
            <HeatLossPieChart />
          </div>
          <div className="hot-slot heat-lifecycle-slot">
            <InsulationPerformance />
          </div>
        </section>

        <section className="bottom-charts heat-bottom-charts heat-legacy-bottom">
          <div className="hot-slot heat-pipe-loss-slot">
            <PipeHeatLossAnalysis />
          </div>
          <div className="hot-slot heat-anomaly-slot">
            <InsulationAnomaly />
          </div>
        </section>
      </main>
    </div>
  )
}
