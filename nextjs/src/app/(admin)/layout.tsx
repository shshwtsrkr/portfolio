import MaterialRuntime from '@/components/Material'
import './admin.css'

// Shared by /admin and /login: admin styles plus the snackbar runtime.
export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="a-root">
      {children}
      <MaterialRuntime />
    </div>
  )
}
