import { UsersPage } from '../features/users/users-page'

export function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-950/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex flex-col">
            <h1 className="text-lg font-semibold">Carteiras Bitcoin</h1>
            <p className="text-xs text-slate-400">Bitcoin Wallet Dashboard</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <UsersPage />
      </main>
    </div>
  )
}
