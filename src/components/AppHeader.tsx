import { useEffect, useState, type CSSProperties } from 'react'
import { Link, NavLink } from 'react-router-dom'
import brandLogo from '../assets/twinlink-logo.png'

function pad(value: number) {
  return value.toString().padStart(2, '0')
}

type AppHeaderProps = {
  network?: 'steam' | 'lng'
  projectName?: string
  projectCode?: string
  overviewName?: string
  overviewCode?: string
  accent?: string
}

/** 全局顶部导航：统一品牌、业务入口和运行状态，详情页突出当前项目。 */
export default function AppHeader({ network = 'steam', projectName, projectCode, overviewName, overviewCode, accent }: AppHeaderProps) {
  const [now, setNow] = useState(() => new Date())
  const contextName = projectName ?? overviewName
  const contextCode = projectName ? projectCode ?? 'CURRENT PROJECT' : overviewCode ?? 'NETWORK OVERVIEW'
  const activeNetwork = contextName ? network : 'overview'
  const isLng = network === 'lng'

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const dateText = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  const weekText = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()]
  const timeText = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`

  return (
    <header
      className={`app-header app-header--${activeNetwork}${isLng ? ' app-header--lng' : ''}${contextName ? ' app-header--project' : ''}`}
      style={contextName ? ({ '--project-accent': accent ?? '#3fe1ff' } as CSSProperties) : undefined}
    >
      <Link to="/" className="brand" aria-label="返回项目总览">
        <img className="brand-logo" src={brandLogo} alt="探灵科技 TwinLink Technologies" />
        <span className="brand-divider" aria-hidden="true" />
        <span className="brand-text">
          <h1>智慧管网健康监测平台</h1>
          <p>TWINLINK DIGITAL TWIN PLATFORM</p>
        </span>
      </Link>

      <nav className="header-nav" aria-label="主导航">
        <NavLink to="/" end className={({ isActive }) => `header-nav__item${isActive ? ' is-active' : ''}`}>
          <span>项目总览</span>
          <small>OVERVIEW</small>
        </NavLink>
        <NavLink to="/network/steam" className={({ isActive }) => `header-nav__item${isActive ? ' is-active' : ''}`}>
          <span>蒸汽热网</span>
          <small>STEAM</small>
        </NavLink>
        <NavLink to="/network/lng" className={({ isActive }) => `header-nav__item${isActive ? ' is-active' : ''}`}>
          <span>LNG冷网</span>
          <small>COLD</small>
        </NavLink>
      </nav>

      <div className="header-right">
        <div className="header-project">
          <span>{contextName ? contextCode : 'PROJECT MATRIX'}</span>
          <strong>{contextName ?? '多项目运行总览'}</strong>
        </div>
        <div className="sys-status">
          <i className="sys-dot" />
          系统运行正常
        </div>
        <div className="header-clock">
          <span>{dateText}</span>
          <em>星期{weekText}</em>
          <strong>{timeText}</strong>
        </div>
      </div>
    </header>
  )
}