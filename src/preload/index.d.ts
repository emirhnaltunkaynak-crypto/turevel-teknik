import type { TurevelApi } from '../shared/types'

declare global {
  interface Window {
    turevel: TurevelApi
  }
}
