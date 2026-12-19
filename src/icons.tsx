const PATHS = {
  home: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm3.5 5.500-2 5-5 2 2-5 5-2Z',
  jobs: 'M4 20V5h8v15M12 10h8v10M3 20h18M7 9h2M7 13h2M15.500 14h1.500',
  career: 'M2.500 9.500 12 5l9.500 4.500L12 14 2.500 9.500ZM6.500 12v4.500c3 2.500 8 2.500 11 0V12M21 10v5',
  toolkit: 'M12 3c1 5.500 3.500 8 9 9-5.500 1-8 3.500-9 9-1-5.500-3.500-8-9-9 5.500-1 8-3.500 9-9Z',
  inbox: 'M4 10v10h16V10l-8-6-8 6Zm0 0 8 6 8-6',
  events: 'M4 6h16v14H4zM4 10h16M8 3.500V6M16 3.500V6',
  people: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 20c0-8 13-8 13 0M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.500.5 3.500 2.500 3.500 5.500',
  employers: 'M5 7h14v14H5zM9 7V3h6v4M12 11.500v.01M9 17c0-3 6-3 6 0',
  feed: 'M4 7h16v10H4zM6 3.500h12M6 20.500h12',
  bell: 'M6 16V10a6 6 0 0 1 12 0v6l2 2H4l2-2ZM10 21h4',
  search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 21 21',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  sort: 'M8 10l4-4 4 4M8 14l4 4 4-4',
  out: 'M13 5h6v6M19 5l-9 9M10 6H5v13h13v-5',
  mail: 'M3.500 6h17v12h-17zM4 7l8 6 8-6',
  check: 'M5 12.500 10 17.500 19.500 7',
}
export type IconName = keyof typeof PATHS

export const Icon = ({ name, size = 18 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.700"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
)
