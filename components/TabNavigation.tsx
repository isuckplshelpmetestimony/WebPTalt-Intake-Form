interface Tab {
  id: string
  label: string
  status: 'complete' | 'active' | 'pending' | 'partial'
}

interface TabNavigationProps {
  tabs: Tab[]
  currentTab: string
  onTabClick: (tabId: string) => void
  progress: number
}

export default function TabNavigation({ tabs, currentTab, onTabClick, progress }: TabNavigationProps) {
  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-700">
          Progress: {tabs.filter(t => t.status === 'complete').length} of {tabs.length} tabs complete ✓
        </span>
        <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
      </div>
      <div className="w-full bg-cairos-border rounded-full h-2 mb-6">
        <div
          className="bg-cairos-primary h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      <div className="flex flex-wrap gap-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onTabClick(tab.id)}
            className={`px-4 py-2 rounded-cairos text-sm font-medium transition-colors ${
              tab.status === 'complete'
                ? 'bg-green-100 text-green-700 border-2 border-green-300'
                : tab.status === 'active'
                ? 'bg-cairos-primary text-white border-2 border-cairos-primary'
                : tab.status === 'partial'
                ? 'bg-yellow-100 text-yellow-700 border-2 border-yellow-300'
                : 'bg-white text-gray-600 border-2 border-cairos-border hover:border-cairos-primary'
            }`}
          >
            {tab.status === 'complete' && '✓ '}
            {tab.status === 'active' && '● '}
            {tab.status === 'partial' && '◐ '}
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  )
}

