import { useEffect, useRef, useState, type CSSProperties } from 'react'
import '../styles/spatial-basemap.css'

export type SpatialBasemapTone = 'global' | 'steam' | 'lng'

export type SpatialMapView = {
  zoom: number
  center: [number, number]
}

const TILE_SIZE = 256
const MAP_VIEWS: Record<SpatialBasemapTone, SpatialMapView> = {
  global: { zoom: 5, center: [119.2, 30.3] },
  steam: { zoom: 4, center: [117.5, 30.3] },
  lng: { zoom: 5, center: [120.3, 35.2] },
}
const MAP_BOUNDS = { minLon: 104, maxLon: 126, minLat: 18, maxLat: 43 }
const PI = Math.PI
const EARTH_AXIS = 6378245.0
const EARTH_ECCENTRICITY = 0.00669342162296594323

function outOfChina(longitude: number, latitude: number) {
  return longitude < 72.004 || longitude > 137.8347 || latitude < 0.8293 || latitude > 55.8271
}

function transformLatitude(x: number, y: number) {
  let value = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x))
  value += (20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2 / 3
  value += (20 * Math.sin(y * PI) + 40 * Math.sin(y / 3 * PI)) * 2 / 3
  value += (160 * Math.sin(y / 12 * PI) + 320 * Math.sin(y * PI / 30)) * 2 / 3
  return value
}

function transformLongitude(x: number, y: number) {
  let value = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x))
  value += (20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2 / 3
  value += (20 * Math.sin(x * PI) + 40 * Math.sin(x / 3 * PI)) * 2 / 3
  value += (150 * Math.sin(x / 12 * PI) + 300 * Math.sin(x / 30 * PI)) * 2 / 3
  return value
}

/** 项目与业务数据保存为 WGS84，高德瓦片使用 GCJ-02。 */
function wgs84ToGcj02([longitude, latitude]: [number, number]): [number, number] {
  if (outOfChina(longitude, latitude)) return [longitude, latitude]
  let latitudeOffset = transformLatitude(longitude - 105, latitude - 35)
  let longitudeOffset = transformLongitude(longitude - 105, latitude - 35)
  const radians = latitude / 180 * PI
  const magic = Math.sin(radians)
  const adjustedMagic = 1 - EARTH_ECCENTRICITY * magic * magic
  const squareRootMagic = Math.sqrt(adjustedMagic)
  latitudeOffset = latitudeOffset * 180 / ((EARTH_AXIS * (1 - EARTH_ECCENTRICITY)) / (adjustedMagic * squareRootMagic) * PI)
  longitudeOffset = longitudeOffset * 180 / (EARTH_AXIS / squareRootMagic * Math.cos(radians) * PI)
  return [longitude + longitudeOffset, latitude + latitudeOffset]
}

function getDefaultView(tone: SpatialBasemapTone): SpatialMapView {
  return {
    zoom: MAP_VIEWS[tone].zoom,
    center: wgs84ToGcj02(MAP_VIEWS[tone].center),
  }
}

function getZoomRange(tone: SpatialBasemapTone) {
  const baseZoom = MAP_VIEWS[tone].zoom
  return { min: Math.max(3, baseZoom - 1), max: Math.min(8, baseZoom + 2) }
}

function lonToTileX(longitude: number, zoom: number) {
  return ((longitude + 180) / 360) * 2 ** zoom
}

function latToTileY(latitude: number, zoom: number) {
  const radians = latitude * Math.PI / 180
  return (1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2 * 2 ** zoom
}

function tileXToLon(tileX: number, zoom: number) {
  return tileX / 2 ** zoom * 360 - 180
}

function tileYToLat(tileY: number, zoom: number) {
  const radians = Math.atan(Math.sinh(Math.PI * (1 - 2 * tileY / 2 ** zoom)))
  return radians * 180 / Math.PI
}

function clampCenter(center: [number, number]): [number, number] {
  return [
    Math.min(MAP_BOUNDS.maxLon, Math.max(MAP_BOUNDS.minLon, center[0])),
    Math.min(MAP_BOUNDS.maxLat, Math.max(MAP_BOUNDS.minLat, center[1])),
  ]
}

function getTileCenter(view: SpatialMapView) {
  return {
    x: lonToTileX(view.center[0], view.zoom),
    y: latToTileY(view.center[1], view.zoom),
  }
}

export function useSpatialMapView(tone: SpatialBasemapTone) {
  const [view, setView] = useState<SpatialMapView>(() => getDefaultView(tone))

  useEffect(() => {
    setView(getDefaultView(tone))
  }, [tone])

  return [view, setView] as const
}

export function getSpatialMapPoint(longitude: number, latitude: number, view: SpatialMapView) {
  const center = getTileCenter(view)
  const [gcjLongitude, gcjLatitude] = wgs84ToGcj02([longitude, latitude])
  const x = (lonToTileX(gcjLongitude, view.zoom) - center.x) * TILE_SIZE
  const y = (latToTileY(gcjLatitude, view.zoom) - center.y) * TILE_SIZE
  return {
    x,
    y,
    left: `calc(50% + ${x.toFixed(1)}px)`,
    top: `calc(50% + ${y.toFixed(1)}px)`,
  }
}

export function getSpatialRouteStyle(
  from: { longitude: number; latitude: number },
  to: { longitude: number; latitude: number },
  view: SpatialMapView,
): CSSProperties {
  const start = getSpatialMapPoint(from.longitude, from.latitude, view)
  const end = getSpatialMapPoint(to.longitude, to.latitude, view)
  const dx = end.x - start.x
  const dy = end.y - start.y
  return {
    left: start.left,
    top: start.top,
    width: `${Math.hypot(dx, dy).toFixed(1)}px`,
    transform: `rotate(${Math.atan2(dy, dx)}rad)`,
  }
}

function MapTiles({ view }: { view: SpatialMapView }) {
  const center = getTileCenter(view)
  const firstTileX = Math.floor(center.x) - 3
  const firstTileY = Math.floor(center.y) - 2

  return (
    <div className="spatial-basemap__tiles">
      {Array.from({ length: 5 }, (_, row) => row).flatMap((row) => (
        Array.from({ length: 7 }, (_, column) => column).map((column) => {
          const tileX = firstTileX + column
          const tileY = firstTileY + row
          const x = (tileX - center.x) * TILE_SIZE
          const y = (tileY - center.y) * TILE_SIZE
          const server = 1 + ((tileX + tileY) % 4 + 4) % 4
          return (
            <img
              key={`${view.zoom}-${tileX}-${tileY}`}
              className="spatial-basemap__tile"
              src={`https://webrd0${server}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=${tileX}&y=${tileY}&z=${view.zoom}`}
              alt=""
              draggable={false}
              loading={Math.abs(column - 3) > 1 || Math.abs(row - 2) > 1 ? 'lazy' : 'eager'}
              style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
            />
          )
        })
      ))}
    </div>
  )
}

type SpatialBasemapProps = {
  tone: SpatialBasemapTone
  view: SpatialMapView
  onChange: (view: SpatialMapView) => void
}

export default function SpatialBasemap({ tone, view, onChange }: SpatialBasemapProps) {
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; view: SpatialMapView } | null>(null)
  const zoomRange = getZoomRange(tone)

  const changeZoom = (delta: number) => {
    const zoom = Math.min(zoomRange.max, Math.max(zoomRange.min, view.zoom + delta))
    if (zoom !== view.zoom) onChange({ ...view, zoom })
  }

  const resetView = () => onChange(getDefaultView(tone))

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return
    dragRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <div
      className={`spatial-basemap spatial-basemap--${tone}`}
      role="region"
      aria-label="项目空间地图，可滚轮缩放、拖拽平移"
      onWheel={(event) => {
        if (Math.abs(event.deltaY) < 1) return
        changeZoom(event.deltaY < 0 ? 1 : -1)
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          view,
        }
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        const dx = event.clientX - drag.startX
        const dy = event.clientY - drag.startY
        const center = getTileCenter(drag.view)
        onChange({
          zoom: drag.view.zoom,
          center: clampCenter([
            tileXToLon(center.x - dx / TILE_SIZE, drag.view.zoom),
            tileYToLat(center.y - dy / TILE_SIZE, drag.view.zoom),
          ]),
        })
      }}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
    >
      <MapTiles view={view} />
      <span className="spatial-basemap__scan" />
      <span className="spatial-basemap__north">N<b>↑</b></span>
      <span className="spatial-basemap__credit">© 高德地图 · WGS84</span>

      <div
        className="spatial-basemap__controls"
        onPointerDown={(event) => event.stopPropagation()}
        onWheel={(event) => event.stopPropagation()}
      >
        <button type="button" disabled={view.zoom >= zoomRange.max} onClick={() => changeZoom(1)} aria-label="放大地图" title="放大地图">+</button>
        <span>Z{view.zoom}</span>
        <button type="button" disabled={view.zoom <= zoomRange.min} onClick={() => changeZoom(-1)} aria-label="缩小地图" title="缩小地图">−</button>
        <button type="button" className="is-reset" onClick={resetView} title="恢复默认视野">复位</button>
      </div>
    </div>
  )
}


