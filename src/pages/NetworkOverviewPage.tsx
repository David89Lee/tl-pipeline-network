import { type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import SpatialBasemap, { getSpatialMapPoint, getSpatialRouteStyle, useSpatialMapView } from '../components/SpatialBasemap'
import { canOpenProjectDetail, demoProjects, type DemoProject } from '../data/demoProjects'
import '../styles/network-overview.css'

type NetworkKind = 'steam' | 'lng'
type NetworkRisk = 'normal' | 'medium' | 'low' | 'high'

type ProjectMetric = {
  label: string
  value: string
  unit?: string
}

type ProjectSnapshot = {
  risk: NetworkRisk
  metrics: [ProjectMetric, ProjectMetric, ProjectMetric]
}

type NetworkAlert = {
  projectId: string
  level: Exclude<NetworkRisk, 'normal'>
  title: string
  location: string
  value: string
  threshold: string
  duration: string
  advice: string
}

type RunningState = {
  label: string
  value: string
  tone: 'good' | 'neutral' | 'warning'
}

type MapNode = {
  side: 'left' | 'right'
  dx?: number
  dy?: number
}

type FooterStat = {
  value: string
  label: string
}

type NetworkOverviewConfig = {
  accent: string
  overviewName: string
  overviewCode: string
  pageEyebrow: string
  pageTitle: string
  pageDescription: string
  healthAria: string
  healthLabel: string
  healthScore: string
  healthTitle: string
  healthSummary: string
  summaryMetrics: { label: string; value: string; unit: string; note: string }[]
  statusBadge: string
  statusTone: 'good' | 'warning'
  statusAria: string
  runningStates: RunningState[]
  statusNote: string
  alertAria: string
  alertMeta: string
  alerts: NetworkAlert[]
  mapAria: string
  mapMeta: string
  mapEyebrow: string
  mapTitle: string
  mapCaptionSmall: string
  mapWatermark: string
  mapWatermarkCn: string
  mapGradientStart: string
  mapGradientEnd: string
  mapGlow: string
  mapFoot: FooterStat[]
  projectPanelAria: string
  projectPanelMeta: string
  projectPanelTitle: string
  projectPanelHint: string
  mapNodeMetricLabel: string
  detailBasePath: string
  projects: DemoProject[]
  snapshots: Record<string, ProjectSnapshot>
  mapNodes: Record<string, MapNode>
  mapLinks: [string, string][]
}

const getProjects = (ids: string[]) => ids
  .map((id) => demoProjects.find((project) => project.id === id))
  .filter((project): project is DemoProject => Boolean(project))

const steamProjects = getProjects([
  'shenghong-steam',
  'yantai-wanhua-steam',
  'lianyungang-steam',
  'shanghai-chemical-steam',
  'quanzhou-quangang-steam',
  'zhanjiang-donghai-steam',
])

const lngProjects = getProjects([
  'longkou-lng',
  'tianjin-nangang-lng',
  'tangshan-lng',
  'qingdao-lng',
  'ningbo-daxie-lng',
  'zhoushan-lng',
])

const steamSnapshots: Record<string, ProjectSnapshot> = {
  'yantai-wanhua-steam': {
    risk: 'normal',
    metrics: [
      { label: '今日输汽', value: '16,840', unit: 't' },
      { label: '在线率', value: '99.6', unit: '%' },
      { label: '平均热损', value: '7.8', unit: '%' },
    ],
  },
  'lianyungang-steam': {
    risk: 'medium',
    metrics: [
      { label: '今日输汽', value: '15,260', unit: 't' },
      { label: '在线率', value: '99.1', unit: '%' },
      { label: '平均热损', value: '12.4', unit: '%' },
    ],
  },
  'shenghong-steam': {
    risk: 'normal',
    metrics: [
      { label: '今日输汽', value: '18,420', unit: 't' },
      { label: '在线率', value: '99.4', unit: '%' },
      { label: '平均热损', value: '8.2', unit: '%' },
    ],
  },
  'shanghai-chemical-steam': {
    risk: 'low',
    metrics: [
      { label: '今日输汽', value: '14,960', unit: 't' },
      { label: '在线率', value: '99.0', unit: '%' },
      { label: '平均热损', value: '9.4', unit: '%' },
    ],
  },
  'quanzhou-quangang-steam': {
    risk: 'normal',
    metrics: [
      { label: '今日输汽', value: '11,580', unit: 't' },
      { label: '在线率', value: '98.7', unit: '%' },
      { label: '平均热损', value: '10.1', unit: '%' },
    ],
  },
  'zhanjiang-donghai-steam': {
    risk: 'normal',
    metrics: [
      { label: '今日输汽', value: '9,360', unit: 't' },
      { label: '在线率', value: '98.9', unit: '%' },
      { label: '平均热损', value: '8.9', unit: '%' },
    ],
  },
}

const lngSnapshots: Record<string, ProjectSnapshot> = {
  'longkou-lng': {
    risk: 'high',
    metrics: [
      { label: '今日供冷', value: '11,860', unit: 't' },
      { label: '在线率', value: '99.7', unit: '%' },
      { label: '平均冷损', value: '14.2', unit: 'W/m²' },
    ],
  },
  'tianjin-nangang-lng': {
    risk: 'medium',
    metrics: [
      { label: '今日供冷', value: '13,420', unit: 't' },
      { label: '在线率', value: '99.2', unit: '%' },
      { label: '平均冷损', value: '15.6', unit: 'W/m²' },
    ],
  },
  'tangshan-lng': {
    risk: 'normal',
    metrics: [
      { label: '今日供冷', value: '12,680', unit: 't' },
      { label: '在线率', value: '99.4', unit: '%' },
      { label: '平均冷损', value: '12.6', unit: 'W/m²' },
    ],
  },
  'qingdao-lng': {
    risk: 'normal',
    metrics: [
      { label: '今日供冷', value: '10,940', unit: 't' },
      { label: '在线率', value: '98.9', unit: '%' },
      { label: '平均冷损', value: '12.9', unit: 'W/m²' },
    ],
  },
  'ningbo-daxie-lng': {
    risk: 'normal',
    metrics: [
      { label: '今日供冷', value: '9,780', unit: 't' },
      { label: '在线率', value: '99.1', unit: '%' },
      { label: '平均冷损', value: '13.6', unit: 'W/m²' },
    ],
  },
  'zhoushan-lng': {
    risk: 'normal',
    metrics: [
      { label: '今日供冷', value: '8,620', unit: 't' },
      { label: '在线率', value: '99.5', unit: '%' },
      { label: '平均冷损', value: '15.1', unit: 'W/m²' },
    ],
  },
}

const steamAlerts: NetworkAlert[] = [
  {
    projectId: 'lianyungang-steam',
    level: 'medium',
    title: '主线支管热损持续偏高',
    location: 'G4-064 · 主线支管',
    value: '18.6%',
    threshold: '阈值 12.0%',
    duration: '持续 12 min',
    advice: '核查保温层与疏水状态',
  },
  {
    projectId: 'shanghai-chemical-steam',
    level: 'low',
    title: '2# 主线供汽压力波动',
    location: 'SH-07 · 2# 主线',
    value: '±0.12 MPa',
    threshold: '阈值 ±0.10 MPa',
    duration: '持续 6 min',
    advice: '观察调压站阀位变化',
  },
]

const lngAlerts: NetworkAlert[] = [
  {
    projectId: 'longkou-lng',
    level: 'high',
    title: '保冷层表面温度异常',
    location: 'ST-64 · 预制保冷段',
    value: '-10.0 °C',
    threshold: '阈值 -120 °C',
    duration: '持续 18 min',
    advice: '优先复核光纤测点并现场定位',
  },
  {
    projectId: 'tianjin-nangang-lng',
    level: 'medium',
    title: '冷损偏离设计区间',
    location: 'CL-12 · 港区支线',
    value: '26.4 W/m²',
    threshold: '阈值 22.0 W/m²',
    duration: '持续 9 min',
    advice: '检查保冷层接缝与阀门',
  },
]

const NETWORK_OVERVIEW_CONFIG: Record<NetworkKind, NetworkOverviewConfig> = {
  steam: {
    accent: '#ff9a56',
    overviewName: '蒸汽热网综合总览',
    overviewCode: 'STEAM NETWORK OVERVIEW',
    pageEyebrow: 'STEAM NETWORK COMMAND CENTER',
    pageTitle: '蒸汽热网运行综合总览',
    pageDescription: '聚合 6 张蒸汽热网 · 按健康风险定位项目 · 支持异常与项目节点双向下钻',
    healthAria: '蒸汽热网健康摘要',
    healthLabel: '热网综合健康度',
    healthScore: '96.2',
    healthTitle: '整体运行平稳，局部需要关注',
    healthSummary: '0 项高风险 · 1 项关注 · 1 项提示 · 涉及下游用户 6 家',
    summaryMetrics: [
      { label: '在运热网', value: '6', unit: '张', note: '覆盖东部沿海项目带' },
      { label: '在线监测点', value: '1,526', unit: '个', note: '全网在线率 99.3%' },
      { label: '今日输汽量', value: '86,420', unit: 't', note: '较昨日同期 +2.6%' },
      { label: '待处置异常', value: '2', unit: '项', note: '关注 1 项 · 提示 1 项' },
    ],
    statusBadge: '整体平稳',
    statusTone: 'good',
    statusAria: '热网运行摘要与处置队列',
    runningStates: [
      { label: '热源供给', value: '18 / 18 座在线', tone: 'good' },
      { label: '热网在线率', value: '99.3%', tone: 'good' },
      { label: '平均管损', value: '8.6%', tone: 'good' },
      { label: '下游用户', value: '126 家', tone: 'neutral' },
    ],
    statusNote: '调度建议：优先复核连云港热网热损偏高管段，其余保持当前负荷。',
    alertAria: '热网异常处置队列',
    alertMeta: '2 项 · 按风险排序',
    alerts: steamAlerts,
    mapAria: '蒸汽热网项目空间态势',
    mapMeta: '6 张热网 · 点击节点或项目卡下钻',
    mapEyebrow: 'NETWORK SITUATION',
    mapTitle: '热网项目空间态势',
    mapCaptionSmall: '节点颜色表示健康风险，点击进入项目详情',
    mapWatermark: 'STEAM NETWORK PROJECT CORRIDOR',
    mapWatermarkCn: '蒸汽热网项目带 · 点击节点下钻',
    mapGradientStart: '#17120f',
    mapGradientEnd: '#050b12',
    mapGlow: '#ff8a3c',
    mapFoot: [
      { value: '18', label: '座热源在线' },
      { value: '186.4', label: 'km 管网' },
      { value: '99.3%', label: '监测在线率' },
    ],
    projectPanelAria: '蒸汽热网项目列表',
    projectPanelMeta: '6 个项目',
    projectPanelTitle: '热网项目入口',
    projectPanelHint: '监测数据按 5 秒周期刷新 · 点击可用项目进入运行详情',
    mapNodeMetricLabel: '今日输汽',
    detailBasePath: '/network/steam',
    projects: steamProjects,
    snapshots: steamSnapshots,
    mapNodes: {
      'yantai-wanhua-steam': { side: 'right' },
      'lianyungang-steam': { side: 'left' },
      'shenghong-steam': { side: 'left' },
      'shanghai-chemical-steam': { side: 'right', dy: -12 },
      'quanzhou-quangang-steam': { side: 'left' },
      'zhanjiang-donghai-steam': { side: 'left' },
    },
    mapLinks: [
      ['yantai-wanhua-steam', 'lianyungang-steam'],
      ['lianyungang-steam', 'shenghong-steam'],
      ['shenghong-steam', 'shanghai-chemical-steam'],
      ['shanghai-chemical-steam', 'quanzhou-quangang-steam'],
      ['quanzhou-quangang-steam', 'zhanjiang-donghai-steam'],
    ],
  },
  lng: {
    accent: '#78d7ff',
    overviewName: 'LNG 冷网综合总览',
    overviewCode: 'LNG COLD NETWORK OVERVIEW',
    pageEyebrow: 'LNG COLD NETWORK COMMAND CENTER',
    pageTitle: 'LNG 冷网运行综合总览',
    pageDescription: '聚合 6 张 LNG 冷网 · 优先定位保冷异常项目 · 贯通冷源、管段与用户下钻',
    healthAria: 'LNG 冷网健康摘要',
    healthLabel: '冷网综合健康度',
    healthScore: '91.4',
    healthTitle: '总体可控，1 个冷网需优先处置',
    healthSummary: '1 项高风险 · 1 项关注 · 受影响下游用户 5 家',
    summaryMetrics: [
      { label: '在运冷网', value: '6', unit: '张', note: '覆盖沿海 LNG 项目带' },
      { label: '在线监测点', value: '1,084', unit: '个', note: '全网在线率 99.2%' },
      { label: '今日供冷量', value: '67,300', unit: 't', note: '较昨日同期 +1.8%' },
      { label: '待处置异常', value: '2', unit: '项', note: '高风险 1 项 · 关注 1 项' },
    ],
    statusBadge: '重点处置',
    statusTone: 'warning',
    statusAria: '冷网运行摘要与处置队列',
    runningStates: [
      { label: '冷源供给', value: '12 / 12 座在线', tone: 'good' },
      { label: '冷网在线率', value: '99.2%', tone: 'good' },
      { label: '平均冷损', value: '13.6 W/m²', tone: 'warning' },
      { label: '下游用户', value: '94 家', tone: 'neutral' },
    ],
    statusNote: '调度建议：优先复核龙口 LNG 冷网 ST-64 保冷异常，并安排现场定位。',
    alertAria: '冷网异常处置队列',
    alertMeta: '2 项 · 按风险排序',
    alerts: lngAlerts,
    mapAria: 'LNG 冷网项目空间态势',
    mapMeta: '6 张冷网 · 点击节点或项目卡下钻',
    mapEyebrow: 'COLD NETWORK SITUATION',
    mapTitle: '冷网项目空间态势',
    mapCaptionSmall: '红色节点为需优先处置项目，点击进入详情',
    mapWatermark: 'LNG COLD NETWORK PROJECT CORRIDOR',
    mapWatermarkCn: 'LNG 冷网项目带 · 点击节点下钻',
    mapGradientStart: '#0b1724',
    mapGradientEnd: '#040b14',
    mapGlow: '#68d7ff',
    mapFoot: [
      { value: '12', label: '座冷源在线' },
      { value: '142.8', label: 'km 管网' },
      { value: '99.2%', label: '监测在线率' },
    ],
    projectPanelAria: 'LNG 冷网项目列表',
    projectPanelMeta: '6 个项目',
    projectPanelTitle: '冷网项目入口',
    projectPanelHint: '监测数据按 5 秒周期刷新 · 点击可用项目进入运行详情',
    mapNodeMetricLabel: '今日供冷',
    detailBasePath: '/network/lng',
    projects: lngProjects,
    snapshots: lngSnapshots,
    mapNodes: {
      'tangshan-lng': { side: 'right', dy: -16 },
      'tianjin-nangang-lng': { side: 'left', dy: 18 },
      'longkou-lng': { side: 'right', dy: 16 },
      'qingdao-lng': { side: 'left' },
      'ningbo-daxie-lng': { side: 'left', dy: 10 },
      'zhoushan-lng': { side: 'right', dy: -10 },
    },
    mapLinks: [
      ['tangshan-lng', 'tianjin-nangang-lng'],
      ['tianjin-nangang-lng', 'longkou-lng'],
      ['longkou-lng', 'qingdao-lng'],
      ['qingdao-lng', 'ningbo-daxie-lng'],
      ['ningbo-daxie-lng', 'zhoushan-lng'],
    ],
  },
}

const RISK_LABEL: Record<NetworkRisk, string> = {
  normal: '正常',
  medium: '关注',
  low: '提示',
  high: '异常',
}

const ALERT_LABEL: Record<NetworkAlert['level'], string> = {
  medium: '需关注',
  low: '提示',
  high: '高风险',
}

function NetworkProjectCard({ project, snapshot, onOpen }: { project: DemoProject; snapshot: ProjectSnapshot | undefined; onOpen: (project: DemoProject) => void }) {
  if (!snapshot) return null

  return (
    <button
      type="button"
      className={`network-project-card network-project-card--${snapshot.risk}`}
      style={{ '--project-accent': project.accent, '--project-accent-2': project.secondary } as CSSProperties}
      onClick={() => onOpen(project)}
      aria-label={`进入${project.name}项目详情`}
    >
      <span className="network-project-card__top">
        <span>{project.code}</span>
        <b>{RISK_LABEL[snapshot.risk]}</b>
      </span>
      <strong>{project.name}</strong>
      <span className="network-project-card__location">{project.location} · {project.focus}</span>
      <span className="network-project-card__metrics">
        {snapshot.metrics.map((metric) => (
          <span key={metric.label}>
            <small>{metric.label}</small>
            <b>{metric.value}{metric.unit && <em>{metric.unit}</em>}</b>
          </span>
        ))}
      </span>
    </button>
  )
}

function NetworkAlertItem({ alert, onOpen }: { alert: NetworkAlert; onOpen: (project: DemoProject) => void }) {
  const project = demoProjects.find((item) => item.id === alert.projectId)
  if (!project) return null

  return (
    <button type="button" className={`network-alert-item network-alert-item--${alert.level}`} onClick={() => onOpen(project)}>
      <span className="network-alert-item__top">
        <b>{ALERT_LABEL[alert.level]}</b>
        <span>{alert.duration}</span>
      </span>
      <strong>{alert.title}</strong>
      <span className="network-alert-item__location">{project.name} · {alert.location}</span>
      <span className="network-alert-item__value">
        <b>{alert.value}</b>
        <span>{alert.threshold}</span>
      </span>
      <span className="network-alert-item__advice">{alert.advice}</span>
    </button>
  )
}

function NetworkSpatialMap({ config, onOpen, tone }: { config: NetworkOverviewConfig; onOpen: (project: DemoProject) => void; tone: NetworkKind }) {
  const [mapView, setMapView] = useSpatialMapView(tone)

  return (
    <div className="network-spatial-map">
      <SpatialBasemap tone={tone} view={mapView} onChange={setMapView} />
      {config.mapLinks.map(([from, to]) => {
        const fromProject = demoProjects.find((project) => project.id === from)
        const toProject = demoProjects.find((project) => project.id === to)
        if (!fromProject || !toProject) return null
        return (
          <span
            key={`${from}-${to}`}
            className={`spatial-route spatial-route--${tone}`}
            style={getSpatialRouteStyle(fromProject, toProject, mapView)}
          />
        )
      })}

      <div className="network-spatial-map__caption">
        <span>{config.mapEyebrow}</span>
        <strong>{config.mapTitle}</strong>
        <small>{config.mapCaptionSmall}</small>
      </div>

      <div className="network-spatial-map__legend" aria-label="风险图例">
        <span><i className="is-normal" />正常</span>
        <span><i className="is-medium" />关注</span>
        <span><i className="is-low" />提示</span>
        <span><i className="is-high" />异常</span>
      </div>

      {config.projects.map((project) => {
        const side = config.mapNodes[project.id]
        const snapshot = config.snapshots[project.id]
        if (!side || !snapshot) return null
        const point = getSpatialMapPoint(project.longitude, project.latitude, mapView)
        const mapMetric = snapshot.metrics[0]

        return (
          <button
            type="button"
            key={project.id}
            className={`network-spatial-node network-spatial-node--${snapshot.risk} network-spatial-node--${side.side}`}
            style={{ left: point.left, top: point.top, '--project-accent': project.accent } as CSSProperties}
            onClick={() => onOpen(project)}
            aria-label={`打开${project.name}项目详情`}
          >
            <span className="network-spatial-node__dot" />
            <span
              className="network-spatial-node__label"
              style={{ '--label-x': `${side.dx ?? 0}px`, '--label-y': `${side.dy ?? 0}px` } as CSSProperties}
            >
              <strong>{project.name}</strong>
              <small>{RISK_LABEL[snapshot.risk]} · {config.mapNodeMetricLabel} {mapMetric.value} {mapMetric.unit}</small>
            </span>
          </button>
        )
      })}

      <div className="network-spatial-map__foot">
        {config.mapFoot.map((item) => (
          <span key={item.label}><b>{item.value}</b> {item.label}</span>
        ))}
      </div>
    </div>
  )
}

export default function NetworkOverviewPage({ kind }: { kind: NetworkKind }) {
  const navigate = useNavigate()
  const config = NETWORK_OVERVIEW_CONFIG[kind]

  const openProject = (project: DemoProject) => {
    if (!canOpenProjectDetail(project.id)) return
    navigate(`${config.detailBasePath}/${project.id}`)
  }

  return (
    <div className="app-shell">
      <AppHeader network={kind} overviewName={config.overviewName} overviewCode={config.overviewCode} accent={config.accent} />
      <main className={`home-overview network-overview network-overview--${kind}`}>
        <header className="home-toolbar">
          <div className="home-toolbar__title">
            <small>{config.pageEyebrow}</small>
            <h2>{config.pageTitle}</h2>
            <p>{config.pageDescription}</p>
          </div>
          <div className="home-toolbar__actions">
            <span className="home-data-badge network-data-badge"><i />运行监测数据</span>
          </div>
        </header>

        <section className="home-health" aria-label={config.healthAria}>
          <article className="health-score">
            <div className="health-score__ring">
              <span>{config.healthScore}</span>
              <small>/ 100</small>
            </div>
            <div className="health-score__copy">
              <span>{config.healthLabel}</span>
              <strong>{config.healthTitle}</strong>
              <p>{config.healthSummary}</p>
            </div>
          </article>
          {config.summaryMetrics.map((metric) => (
            <article className="home-kpi" key={metric.label}>
              <span>{metric.label}</span>
              <strong>{metric.value}<small>{metric.unit}</small></strong>
              <p>{metric.note}</p>
            </article>
          ))}
        </section>

        <section className="network-overview__body">
          <aside className="network-overview__left" aria-label={config.statusAria}>
            <section className="home-panel network-status-panel">
              <header className="home-panel__head">
                <div>
                  <small>RUNNING SUMMARY</small>
                  <h3>全网运行摘要</h3>
                </div>
                <span className={`network-state-badge network-state-badge--${config.statusTone}`}>{config.statusBadge}</span>
              </header>
              <div className="network-status-list">
                {config.runningStates.map((state) => (
                  <div className="network-status-row" key={state.label}>
                    <span>{state.label}</span>
                    <strong className={`network-status-row__value network-status-row__value--${state.tone}`}>{state.value}</strong>
                  </div>
                ))}
              </div>
              <p className="network-status-note">{config.statusNote}</p>
            </section>

            <section className="home-panel network-alert-panel">
              <header className="home-panel__head">
                <div>
                  <small>ACTION QUEUE</small>
                  <h3>待处置异常</h3>
                </div>
                <span>{config.alertMeta}</span>
              </header>
              <div className="network-alert-list">
                {config.alerts.map((alert) => (
                  <NetworkAlertItem key={`${alert.projectId}-${alert.title}`} alert={alert} onOpen={openProject} />
                ))}
              </div>
            </section>
          </aside>

          <section className="home-panel network-map-panel" aria-label={config.mapAria}>
            <header className="home-panel__head">
              <div>
                <small>SPATIAL SITUATION</small>
                <h3>{config.mapTitle}</h3>
              </div>
              <span>{config.mapMeta}</span>
            </header>
            <NetworkSpatialMap config={config} onOpen={openProject} tone={kind} />
          </section>

          <aside className="home-panel network-projects-panel" aria-label={config.projectPanelAria}>
            <header className="home-panel__head">
              <div>
                <small>PROJECT DIRECTORY</small>
                <h3>{config.projectPanelTitle}</h3>
              </div>
              <span>{config.projectPanelMeta}</span>
            </header>
            <div className="network-project-list">
              {config.projects.map((project) => (
                <NetworkProjectCard key={project.id} project={project} snapshot={config.snapshots[project.id]} onOpen={openProject} />
              ))}
            </div>
            <p className="network-projects-panel__foot">{config.projectPanelHint}</p>
          </aside>
        </section>
      </main>
    </div>
  )
}




