import React from 'react';

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-orange-500/30">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-zinc-900 border-r border-zinc-800 p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center font-bold text-xl">
            TR
          </div>
          <h1 className="text-xl font-bold tracking-tight">TaskRadar</h1>
        </div>

        <nav className="space-y-4">
          <NavItem label="Dashboard" active />
          <NavItem label="Live Map" />
          <NavItem label="Users" />
          <NavItem label="Pins" />
          <NavItem label="Transactions" />
          <NavItem label="Settings" />
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-10">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-bold">Admin Central</h2>
            <p className="text-zinc-400 mt-1">Managing hyper-local manpower across India</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full text-sm font-medium border border-orange-500/20">
              Live System
            </span>
            <div className="w-10 h-10 bg-zinc-800 rounded-full border border-zinc-700"></div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <StatCard label="Total Users" value="12,482" change="+12%" />
          <StatCard label="Active Pins" value="842" change="+5%" />
          <StatCard label="Completed Deals" value="5,291" change="+18%" />
          <StatCard label="Revenue (MTD)" value="₹1.2L" change="+24%" />
        </div>

        {/* Recent Activity */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
            <h3 className="text-lg font-bold">Recent Pins</h3>
            <button className="text-sm text-orange-500 font-medium">View All</button>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="text-zinc-500 border-b border-zinc-800">
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">User</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Time</th>
              </tr>
            </thead>
            <tbody>
              <ActivityRow
                category="Moving"
                user="Rahul S."
                type="Need"
                status="Active"
                time="2m ago"
              />
              <ActivityRow
                category="AC Repair"
                user="Amit K."
                type="Have"
                status="Matched"
                time="15m ago"
              />
              <ActivityRow
                category="Gardening"
                user="Priya M."
                type="Need"
                status="Completed"
                time="1h ago"
              />
              <ActivityRow
                category="Labor (Bulk)"
                user="Suresh V."
                type="B2B"
                status="Active"
                time="2h ago"
                color="blue"
              />
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function NavItem({ label, active = false }: { label: string; active?: boolean }) {
  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-not-allowed transition-all ${active ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
    >
      <span className="text-sm font-semibold">{label}</span>
    </div>
  );
}

function StatCard({ label, value, change }: { label: string; value: string; change: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
      <p className="text-zinc-400 text-sm font-medium mb-2">{label}</p>
      <div className="flex items-end justify-between">
        <h4 className="text-2xl font-bold">{value}</h4>
        <span className="text-emerald-400 text-sm font-medium">{change}</span>
      </div>
    </div>
  );
}

function ActivityRow({ category, user, type, status, time, color = 'orange' }: any) {
  const colorClass =
    color === 'blue' ? 'bg-blue-500' : type === 'Need' ? 'bg-red-500' : 'bg-green-500';
  return (
    <tr className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${colorClass}`}></div>
          <span className="font-medium">{category}</span>
        </div>
      </td>
      <td className="px-6 py-4 text-zinc-300">{user}</td>
      <td className="px-6 py-4">
        <span
          className={`px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${color === 'blue' ? 'bg-blue-500/10 text-blue-500' : type === 'Need' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}
        >
          {type}
        </span>
      </td>
      <td className="px-6 py-4">
        <span className="text-sm text-zinc-400">{status}</span>
      </td>
      <td className="px-6 py-4 text-sm text-zinc-500">{time}</td>
    </tr>
  );
}
