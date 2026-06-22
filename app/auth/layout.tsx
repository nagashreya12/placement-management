export const dynamic = 'force-dynamic'
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="text-brand-600 font-bold text-sm">PT</span>
            </div>
            <span className="text-white font-bold text-xl">PlaceTrack</span>
          </div>
          <p className="text-brand-200 text-sm">Campus Placement Management</p>
        </div>
        {children}
      </div>
    </div>
  )
}
