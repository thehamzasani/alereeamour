import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import AdminSidebar from '@/components/admin/AdminSidebar'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) {
    redirect('/login?callbackUrl=/admin')
  }

  if (!session.user.adminRole) {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-background">
      <AdminSidebar
        adminName={session.user.name ?? 'Admin'}
        adminEmail={session.user.email ?? ''}
        adminImage={session.user.image ?? null}
        adminRole={session.user.adminRole}
      />
      <main className="min-h-screen p-6 lg:ml-60">
        {children}
      </main>
    </div>
  )
}
