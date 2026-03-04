import { OwningTeam } from './types'

export interface TeamColorScheme {
  border: string
  background: string
  badge: string
  badgeText: string
  hover: string
}

export function getTeamColors(team: OwningTeam | undefined): TeamColorScheme {
  if (!team) {
    return {
      border: 'border-l-muted',
      background: 'bg-card',
      badge: 'bg-muted',
      badgeText: 'text-muted-foreground',
      hover: 'hover:border-muted-foreground'
    }
  }

  switch (team) {
    case 'Business Value Advisory':
      return {
        border: 'border-l-[oklch(0.55_0.18_250)]',
        background: 'bg-card',
        badge: 'bg-[oklch(0.55_0.18_250)]',
        badgeText: 'text-white',
        hover: 'hover:border-[oklch(0.55_0.18_250)]'
      }
    
    case 'Workforce Transformation':
      return {
        border: 'border-l-[oklch(0.60_0.14_195)]',
        background: 'bg-card',
        badge: 'bg-[oklch(0.60_0.14_195)]',
        badgeText: 'text-white',
        hover: 'hover:border-[oklch(0.60_0.14_195)]'
      }
    
    case 'Copilot Analytics':
      return {
        border: 'border-l-[oklch(0.58_0.16_145)]',
        background: 'bg-card',
        badge: 'bg-[oklch(0.58_0.16_145)]',
        badgeText: 'text-white',
        hover: 'hover:border-[oklch(0.58_0.16_145)]'
      }
    
    case 'Transformation Programs':
      return {
        border: 'border-l-[oklch(0.65_0.18_55)]',
        background: 'bg-card',
        badge: 'bg-[oklch(0.65_0.18_55)]',
        badgeText: 'text-white',
        hover: 'hover:border-[oklch(0.65_0.18_55)]'
      }
    
    case 'Operations':
      return {
        border: 'border-l-[oklch(0.50_0.01_270)]',
        background: 'bg-card',
        badge: 'bg-[oklch(0.50_0.01_270)]',
        badgeText: 'text-white',
        hover: 'hover:border-[oklch(0.50_0.01_270)]'
      }
    
    case 'Scale Integration':
      return {
        border: 'border-l-[oklch(0.58_0.20_300)]',
        background: 'bg-card',
        badge: 'bg-[oklch(0.58_0.20_300)]',
        badgeText: 'text-white',
        hover: 'hover:border-[oklch(0.58_0.20_300)]'
      }
    
    case 'Voice of Customer':
      return {
        border: 'border-l-[oklch(0.62_0.20_345)]',
        background: 'bg-card',
        badge: 'bg-[oklch(0.62_0.20_345)]',
        badgeText: 'text-white',
        hover: 'hover:border-[oklch(0.62_0.20_345)]'
      }
  }
}
