import * as React from "react"

import { cn } from "@/lib/utils"

// 套件含約 60KB 的折射貼圖，等畫面載入後再下載，也避開伺服器端渲染
const LiquidGlass = React.lazy(() => import("liquid-glass-react"))

const settings = {
  // shader 依實際尺寸產生折射貼圖；其他模式把固定圖片拉長，寬版玻璃會出現暗線
  mode: "shader",
  displacementScale: 90,
  aberrationIntensity: 1,
  blurAmount: 0.03,
  saturation: 125,
  // 只有玻璃會變形、內容不動，開啟彈性會讓兩者錯位
  elasticity: 0,
} as const

/** 玻璃只是裝飾：套件出錯時退回底下的毛玻璃，不影響整個頁面 */
class GlassBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

const REDUCED_TRANSPARENCY = "(prefers-reduced-transparency: reduce)"

function subscribeTransparency(onChange: () => void) {
  const query = window.matchMedia(REDUCED_TRANSPARENCY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** 系統設定「降低透明度」 */
function useReducedTransparency() {
  return React.useSyncExternalStore(
    subscribeTransparency,
    () => window.matchMedia(REDUCED_TRANSPARENCY).matches,
    () => false
  )
}

/**
 * Liquid Glass 表面，折射來自 liquid-glass-react。只用在浮在內容上方的導覽與控制項。
 *
 * 套件本身會強制置中、把文字改成白色，且只在載入與視窗縮放時量尺寸，
 * 所以這裡只拿它畫背景：依實際尺寸重建，內容放在外面維持原本的樣式。
 */
export function Glass({
  radius = 28,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { radius?: number }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState<{
    width: number
    height: number
  } | null>(null)
  const frame = React.useRef(0)
  const opaque = useReducedTransparency()

  React.useEffect(() => {
    const element = ref.current
    if (!element) return

    const measure = () => {
      const { width, height } = element.getBoundingClientRect()
      // 視窗開啟動畫會縮放，等縮放結束才量得到正確尺寸
      if (Math.abs(width - element.offsetWidth) > 1) {
        frame.current = requestAnimationFrame(measure)
        return
      }
      setSize((current) =>
        current?.width === width && current.height === height
          ? current
          : { width, height }
      )
    }

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(measure)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [])

  return (
    <div
      ref={ref}
      className={cn("relative isolate", className)}
      style={{ borderRadius: radius }}
      {...props}
    >
      <div
        aria-hidden="true"
        className="glass-optics pointer-events-none absolute inset-0 -z-10"
      >
        {/* 折射取樣到玻璃外時會是空白，由這層毛玻璃墊著；載入前與不支援的瀏覽器也看這層 */}
        <div
          className={cn(
            "absolute inset-0 border",
            opaque
              ? "bg-popover shadow-lg"
              : "border-white/50 bg-background/40 backdrop-blur-md dark:border-white/10"
          )}
          style={{ borderRadius: radius }}
        />
        {/* 尺寸為 0（例如被隱藏）時套件會直接拋錯 */}
        {!opaque && size && size.width > 0 && size.height > 0 && (
          <GlassBoundary>
            <React.Suspense>
              <LiquidGlass
                // 套件不會自己更新尺寸，尺寸改變就重建
                key={`${size.width}x${size.height}`}
                {...settings}
                cornerRadius={radius}
                mouseContainer={ref}
                padding="0"
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  lineHeight: 0,
                }}
              >
                <div style={size} />
              </LiquidGlass>
            </React.Suspense>
          </GlassBoundary>
        )}
      </div>
      {children}
    </div>
  )
}
