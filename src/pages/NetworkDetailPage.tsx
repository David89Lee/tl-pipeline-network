import AppHeader from '../components/AppHeader'
import { useNavigate } from 'react-router-dom'
import PipeHeatLossAnalysis from '../components/PipeHeatLossAnalysis'
import InsulationPerformance from '../components/InsulationPerformance'
import HeatLossPieChart from '../components/HeatLossPieChart'
import InsulationAnomaly from '../components/InsulationAnomaly'

export default function NetworkDetailPage() {
  const navigate = useNavigate()

  // TODO: 接入后端 /api/v1/weather 后改回 useState
  const address = '连云港石化园区'
  const temperature = '26°C'
  const windSpeed = '3 m/s'
  const humidity = '65%'

  return (
    <div className="detail-page">
      <AppHeader />
      <div className="lyg-detail-bg">
        <iframe
          title="detail-bg"
          className="detail-bg-iframe"
          src="http://vpn.szwutu.cn:5678/apps/client/#/share/5mk4x1nj4emrw56g11l6"
        />

        <div className="hot-ui-grid">
          <div className="hot-weather-card">
            <div>📍 地址: {address}</div>
            <div>🌡 环境温度: {temperature}</div>
            <div>💨 环境风速: {windSpeed}</div>
            <div>💧 环境湿度: {humidity}</div>
          </div>

          <button type="button" className="ghost-btn hot-back" onClick={() => navigate('/')}>
            ← 返回管网总览
          </button>

          <div className="hot-slot hot-heat-loss">
            <PipeHeatLossAnalysis />
          </div>

          <div className="hot-slot hot-anomaly">
            <InsulationAnomaly />
          </div>

          <div className="hot-slot hot-loss-pie">
            <HeatLossPieChart />
          </div>

          <div className="hot-slot hot-lifecycle">
            <InsulationPerformance />
          </div>
        </div>
      </div>
    </div>
  )
}
