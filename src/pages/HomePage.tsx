import { useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import SpatialBasemap, { getSpatialMapPoint, getSpatialRouteStyle, useSpatialMapView } from '../components/SpatialBasemap'
import StatsPanel from '../components/StatsPanel'
import { canOpenProjectDetail, demoProjects, type DemoProject } from '../data/demoProjects'

type HomeView = 'overview' | 'spatial'
type AlertLevel = 'high' | 'medium' | 'low'
type ProjectRisk = AlertLevel | 'normal'

type HomeAlert = {
  projectId: string
  level: AlertLevel
  title: string
  location: string
  value: string
  threshold: string
  duration: string
  advice: string
}

const homeAlerts: HomeAlert[] = [
  {
    projectId: 'longkou-lng',
    level: 'high',
    title: '保冷层表面温度异常',
    location: 'ST-64 · 预制保冷段',
    value: '-10.0 °C',
    threshold: '阈值 -120 °C',
    duration: '18 min',
    advice: '优先复核光纤测点并现场定位',
  },
  {
    projectId: 'lianyungang-steam',
    level: 'medium',
    title: '管段热损连续偏高',
    location: 'G4-064 · 主线支管',
    value: '18.6%',
    threshold: '阈值 12.0%',
    duration: '12 min',
    advice: '核查保温层与疏水状态',
  },
  {
    projectId: 'tianjin-nangang-lng',
    level: 'medium',
    title: '冷损偏离设计区间',
    location: 'CL-12 · 港区支线',
    value: '26.4 W/m²',
    threshold: '阈值 22.0 W/m²',
    duration: '9 min',
    advice: '检查保冷层接缝与阀门',
  },
  {
    projectId: 'shanghai-chemical-steam',
    level: 'low',
    title: '供汽压力小幅波动',
    location: 'SH-07 · 2# 主线',
    value: '±0.12 MPa',
    threshold: '阈值 ±0.10 MPa',
    duration: '6 min',
    advice: '观察调压站阀位变化',
  },
]

const ALERT_TEXT: Record<AlertLevel, string> = {
  high: '高风险',
  medium: '需关注',
  low: '提示',
}

const PROJECT_RISK_TEXT: Record<ProjectRisk, string> = {
  normal: '正常',
  high: '异常',
  medium: '关注',
  low: '提示',
}

const alertsByProject = new Map(homeAlerts.map((alert) => [alert.projectId, alert]))

const summaryMetrics = [
  { label: '在运项目', value: '12', unit: '个', note: '蒸汽 6 · LNG 6' },
  { label: '在线监测点', value: '2,610', unit: '个', note: '在线率 99.3%' },
  { label: '综合健康度', value: '93.8', unit: '分', note: '较昨日 +0.8' },
  { label: '待处置异常', value: '4', unit: '项', note: '高风险 1 项' },
]

const mapLinks: [string, string][] = [
  ['tangshan-lng', 'tianjin-nangang-lng'],
  ['tianjin-nangang-lng', 'longkou-lng'],
  ['longkou-lng', 'yantai-wanhua-steam'],
  ['yantai-wanhua-steam', 'qingdao-lng'],
  ['qingdao-lng', 'lianyungang-steam'],
  ['lianyungang-steam', 'shenghong-steam'],
  ['shenghong-steam', 'shanghai-chemical-steam'],
  ['shanghai-chemical-steam', 'ningbo-daxie-lng'],
  ['ningbo-daxie-lng', 'zhoushan-lng'],
  ['shanghai-chemical-steam', 'quanzhou-quangang-steam'],
  ['quanzhou-quangang-steam', 'zhanjiang-donghai-steam'],
]

function ViewSwitch({ value, onChange }: { value: HomeView; onChange: (view: HomeView) => void }) {
  return (
    <div className="home-view-switch" role="group" aria-label="首页视图切换">
      <button type="button" className={value === 'overview' ? 'is-active' : ''} aria-pressed={value === 'overview'} onClick={() => onChange('overview')}>
        健康总览
      </button>
      <button type="button" className={value === 'spatial' ? 'is-active' : ''} aria-pressed={value === 'spatial'} onClick={() => onChange('spatial')}>
        空间态势
      </button>
    </div>
  )
}

function DataBadge() {
  return (
    <span className="home-data-badge">
      <i />
      运行监测数据
    </span>
  )
}

function ProjectCard({ project, index, onOpen }: { project: DemoProject; index: number; onOpen: (project: DemoProject) => void }) {
  const alert = alertsByProject.get(project.id)
  const risk = alert?.level ?? 'normal'
  return (
    <button
      type="button"
      className={`matrix-item matrix-item--${project.type} matrix-item--${risk}`}
      style={{ '--project-accent': project.accent, '--project-accent-2': project.secondary } as CSSProperties}
      title={`${project.name} · ${project.focus} · ${project.location}`}
      onClick={() => onOpen(project)}
    >
      <span className="matrix-item__status" aria-hidden="true" />
      <span className="matrix-item__index">{String(index + 1).padStart(2, '0')}</span>
      <span className="matrix-item__body">
        <span className="matrix-item__meta">
          {project.type === 'lng' ? 'LNG 冷网' : '蒸汽热网'}
          <em>{alert ? PROJECT_RISK_TEXT[alert.level] : '正常'}</em>
        </span>
        <strong>{project.name}</strong>
        <span className="matrix-item__location">{project.location}</span>
      </span>
      <span className="matrix-item__arrow" aria-hidden="true">↗</span>
    </button>
  )
}

function ProjectOrbit({ onOpen }: { onOpen: (project: DemoProject) => void }) {
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const focusedProject = demoProjects.find((project) => project.id === focusedId)
  const focusedAlert = focusedProject ? alertsByProject.get(focusedProject.id) : undefined
  const focusedRisk: ProjectRisk = focusedAlert?.level ?? 'normal'

  const nodes = demoProjects.map((project, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / demoProjects.length
    const x = 50 + Math.cos(angle) * 43
    const y = 50 + Math.sin(angle) * 37
    const inward = x < 32 || x > 68
    const labelSide = inward ? (x < 50 ? 'right' : 'left') : (x < 50 ? 'left' : 'right')
    return { project, index, x, y, labelSide, risk: (alertsByProject.get(project.id)?.level ?? 'normal') as ProjectRisk }
  })

  return (
    <div className="project-orbit" onMouseLeave={() => setFocusedId(null)}>
      <svg className="project-orbit__field" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="project-orbit__coast" d="M 7 2 C 18 14, 13 25, 27 34 S 34 48, 43 57 S 53 72, 46 84 S 56 94, 66 100" />
        <path className="project-orbit__coast project-orbit__coast--inner" d="M 13 0 C 23 12, 19 24, 32 33 S 39 47, 48 56 S 58 69, 51 82 S 61 92, 72 100" />
        <path className="project-orbit__corridor" d="M 0 72 C 17 67, 29 73, 43 65 S 64 48, 76 55 S 91 66, 100 57" />
        <path className="project-orbit__contour" d="M 0 20 C 20 24, 33 18, 49 24 S 78 35, 100 29" />
        <path className="project-orbit__contour" d="M 0 87 C 18 83, 32 91, 50 84 S 79 76, 100 82" />
        <ellipse className="project-orbit__ring" cx="50" cy="50" rx="43" ry="37" />
        <ellipse className="project-orbit__ring project-orbit__ring--inner" cx="50" cy="50" rx="27" ry="22" />
        <ellipse className="project-orbit__scan" cx="50" cy="50" rx="43" ry="37" />
        {nodes.map((node) => (
          <line
            key={node.project.id}
            className={`project-orbit__link project-orbit__link--${node.risk}`}
            x1="50"
            y1="50"
            x2={node.x}
            y2={node.y}
          />
        ))}
      </svg>

      <span className="project-orbit__north" aria-hidden="true">N<span>↑</span></span>

      <div className={`project-orbit__core project-orbit__core--${focusedRisk}`}>
        <span>{focusedProject ? 'PROJECT FOCUS' : 'GLOBAL HEALTH'}</span>
        {focusedProject ? (
          <strong className="is-project">{focusedProject.name}</strong>
        ) : (
          <strong>93.8<small>/ 100</small></strong>
        )}
        <em>
          {focusedProject
            ? `${PROJECT_RISK_TEXT[focusedRisk]} · ${focusedProject.location}`
            : '总体平稳 · 局部关注'}
        </em>
      </div>

      {nodes.map((node) => (
        <button
          type="button"
          key={node.project.id}
          className={`orbit-node orbit-node--${node.risk} ${node.labelSide === 'left' ? 'is-left' : 'is-right'}`}
          style={{ left: `${node.x}%`, top: `${node.y}%`, '--project-accent': node.project.accent } as CSSProperties}
          title={`${node.project.name} · ${node.project.focus} · ${node.project.location}`}
          onMouseEnter={() => setFocusedId(node.project.id)}
          onFocus={() => setFocusedId(node.project.id)}
          onBlur={() => setFocusedId(null)}
          onClick={() => onOpen(node.project)}
          aria-label={`打开${node.project.name}运行详情`}
        >
          <span className="orbit-node__dot" />
          <span className="orbit-node__label">
            <strong>{node.project.name}</strong>
            <small>{node.project.type === 'lng' ? 'LNG 冷网' : '蒸汽热网'} · {PROJECT_RISK_TEXT[node.risk]}</small>
          </span>
        </button>
      ))}
    </div>
  )
}
function AnomalyItem({ alert, onOpen }: { alert: HomeAlert; onOpen: (project: DemoProject) => void }) {
  const project = demoProjects.find((item) => item.id === alert.projectId)
  if (!project) return null

  return (
    <button type="button" className={`anomaly-item anomaly-item--${alert.level}`} onClick={() => onOpen(project)}>
      <span className="anomaly-item__top">
        <span className={`anomaly-level anomaly-level--${alert.level}`}>{ALERT_TEXT[alert.level]}</span>
        <span>{alert.duration}</span>
      </span>
      <strong>{alert.title}</strong>
      <span className="anomaly-item__location">{project.name} · {alert.location}</span>
      <span className="anomaly-item__metrics">
        <b>{alert.value}</b>
        <span>{alert.threshold}</span>
      </span>
      <span className="anomaly-item__advice">{alert.advice}</span>
    </button>
  )
}

function SpatialMap({ onOpen }: { onOpen: (project: DemoProject) => void }) {
  const [mapView, setMapView] = useSpatialMapView('global')

  return (
    <div className="spatial-map">
      <SpatialBasemap tone="global" view={mapView} onChange={setMapView} />

      {mapLinks.map(([from, to]) => {
        const fromProject = demoProjects.find((project) => project.id === from)
        const toProject = demoProjects.find((project) => project.id === to)
        if (!fromProject || !toProject) return null
        const active = alertsByProject.has(from) || alertsByProject.has(to)
        return (
          <span
            key={`${from}-${to}`}
            className={`spatial-route${active ? ' is-active' : ''}`}
            style={getSpatialRouteStyle(fromProject, toProject, mapView)}
          />
        )
      })}

      <div className="spatial-map__caption">
        <span>SPATIAL SITUATION</span>
        <strong>全域管网健康态势</strong>
        <small>点击项目节点进入运行详情</small>
      </div>

      <div className="spatial-map__legend">
        <span><i className="is-normal" />正常</span>
        <span><i className="is-medium" />关注</span>
        <span><i className="is-high" />异常</span>
      </div>

      {demoProjects.map((project) => {
        const point = getSpatialMapPoint(project.longitude, project.latitude, mapView)
        const alert = alertsByProject.get(project.id)
        const risk = alert?.level ?? 'normal'
        const labelSide = project.longitude >= 120 ? 'left' : 'right'
        return (
          <button
            type="button"
            key={project.id}
            className={`spatial-node spatial-node--${risk} spatial-node--label-${labelSide}`}
            style={{ left: point.left, top: point.top, '--project-accent': project.accent } as CSSProperties}
            onClick={() => onOpen(project)}
            aria-label={`打开${project.name}运行详情`}
          >
            <span className="spatial-node__dot" />
            <span className="spatial-node__label">
              <strong>{project.name}</strong>
              <small>{project.type === 'lng' ? 'LNG 冷网' : '蒸汽热网'}{alert ? ` · ${ALERT_TEXT[alert.level]}` : ' · 正常'}</small>
            </span>
          </button>
        )
      })}
    </div>
  )
}
export default function HomePage() {
  const navigate = useNavigate()
  const [view, setView] = useState<HomeView>('overview')


  const openProject = (project: DemoProject) => {
    if (!canOpenProjectDetail(project.id)) return
    if (project.type === 'lng') {
      navigate(`/network/lng/${project.id}`)
      return
    }
    navigate(`/network/steam/${project.id}`)
  }

  return (
    <div className="app-shell">
      <AppHeader />
      {view === 'overview' ? (
        <main className="home-overview">
          <header className="home-toolbar">
            <div className="home-toolbar__title">
              <small>NETWORK HEALTH COMMAND CENTER</small>
              <h2>全域管网运行健康总览</h2>
              <p>12 个项目 · 6 张蒸汽热网 · 6 张 LNG 冷网 · 覆盖监测、评估与处置闭环</p>
            </div>
            <div className="home-toolbar__actions">
              <DataBadge />
              <ViewSwitch value={view} onChange={setView} />
            </div>
          </header>

          <section className="home-health" aria-label="全域健康摘要">
            <article className="health-score">
              <div className="health-score__ring">
                <span>93.8</span>
                <small>/ 100</small>
              </div>
              <div className="health-score__copy">
                <span>全域健康度</span>
                <strong>总体平稳，局部需关注</strong>
                <p>1 项高风险 · 3 项一般异常 · 受影响下游企业 3 家</p>
              </div>
            </article>
            {summaryMetrics.map((metric) => (
              <article className="home-kpi" key={metric.label}>
                <span>{metric.label}</span>
                <strong>{metric.value}<small>{metric.unit}</small></strong>
                <p>{metric.note}</p>
              </article>
            ))}
          </section>

          <section className="home-dashboard-grid">
            <div className="overview-sidebar">
              <StatsPanel network="steam" />
            </div>

            <div className="overview-center">
              <section className="home-panel project-matrix">
                <header className="home-panel__head">
                  <div>
                    <small>PROJECT HEALTH MAP</small>
                    <h3>项目健康图谱</h3>
                  </div>
                  <span>12 个项目 · 风险节点分布 · 悬浮聚焦</span>
                </header>
                <ProjectOrbit onOpen={openProject} />
                <div className="matrix-grid">
                  {demoProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} onOpen={openProject} />)}
                </div>
              </section>

              <section className="home-panel anomaly-queue">
                <header className="home-panel__head">
                  <div>
                    <small>ACTION QUEUE</small>
                    <h3>异常与待处置队列</h3>
                  </div>
                  <span>按风险等级排序 · 4 项</span>
                </header>
                <div className="anomaly-grid">
                  {homeAlerts.map((alert) => <AnomalyItem key={`${alert.projectId}-${alert.title}`} alert={alert} onOpen={openProject} />)}
                </div>
              </section>
            </div>

            <div className="overview-sidebar">
              <StatsPanel network="lng" />
            </div>
          </section>
        </main>
      ) : (
        <main className="spatial-home">
          <header className="home-toolbar spatial-home__toolbar">
            <div className="home-toolbar__title">
              <small>SPATIAL OPERATIONS OVERVIEW</small>
              <h2>全域管网空间态势</h2>
              <p>以项目节点、风险状态和管网走廊组织空间信息，快速定位异常项目</p>
            </div>
            <div className="home-toolbar__actions">
              <DataBadge />
              <ViewSwitch value={view} onChange={setView} />
            </div>
          </header>

          <section className="spatial-home__body">
            <div className="spatial-sidebar">
              <StatsPanel network="steam" />
            </div>

            <div className="spatial-canvas">
              <SpatialMap onOpen={openProject} />
              <nav className="spatial-project-rail" aria-label="项目快捷入口">
                <div className="spatial-project-rail__head">
                  <small>PROJECTS</small>
                  <strong>12 个项目</strong>
                </div>
                <div className="spatial-project-rail__list">
                  {demoProjects.map((project) => {
                    const alert = alertsByProject.get(project.id)
                    const risk = alert?.level ?? 'normal'
                    return (
                      <button type="button" key={project.id} className={`spatial-project-chip spatial-project-chip--${risk}`} onClick={() => openProject(project)}>
                        <i style={{ background: project.accent }} />
                        <span>{project.name}</span>
                        <small>{project.type === 'lng' ? 'LNG' : 'STEAM'}</small>
                      </button>
                    )
                  })}
                </div>
              </nav>
            </div>

            <div className="spatial-sidebar">
              <StatsPanel network="lng" />
            </div>
          </section>
        </main>
      )}
    </div>
  )
}
