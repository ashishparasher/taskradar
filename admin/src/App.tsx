import { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { LayoutDashboard, Users, MapPin, CreditCard, ShieldAlert } from 'lucide-react';
import axios from 'axios';

const Dashboard = () => {
  const [health, setHealth] = useState<any>(null);
  useEffect(() => {
    axios
      .get('/api/health')
      .then((res) => setHealth(res.data))
      .catch((e) => console.error(e));
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-primary mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-secondary p-6 rounded-xl border border-gray-800">
          <h3 className="text-gray-400 text-sm mb-2">API Status</h3>
          <p
            className={`text-2xl font-bold ${health?.status === 'ok' ? 'text-accent' : 'text-primary'}`}
          >
            {health?.status === 'ok' ? 'Online' : 'Loading...'}
          </p>
          <p className="text-xs text-gray-500 mt-2">v1.0.0 (Node 20 Express)</p>
        </div>
        <div className="bg-secondary p-6 rounded-xl border border-gray-800">
          <h3 className="text-gray-400 text-sm mb-2">Total Pins</h3>
          <p className="text-2xl font-bold text-white">---</p>
          <p className="text-xs text-gray-500 mt-2">Syncing with DB...</p>
        </div>
        <div className="bg-secondary p-6 rounded-xl border border-gray-800">
          <h3 className="text-gray-400 text-sm mb-2">Active Subscriptions</h3>
          <p className="text-2xl font-bold text-white">---</p>
          <p className="text-xs text-gray-500 mt-2">B2B Contractor Hub</p>
        </div>
      </div>
    </div>
  );
};

const UsersPage = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold text-primary mb-8">User Management</h1>
    <div className="overflow-x-auto bg-secondary rounded-xl border border-gray-800">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-800">
            <th className="p-4 text-gray-400 font-medium">Name</th>
            <th className="p-4 text-gray-400 font-medium">Phone</th>
            <th className="p-4 text-gray-400 font-medium">Reputation</th>
            <th className="p-4 text-gray-400 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-gray-800">
            <td className="p-4">Ravi Kumar</td>
            <td className="p-4 text-gray-500">+91 9876543210</td>
            <td className="p-4">⭐ 4.8</td>
            <td className="p-4">
              <span className="px-2 py-1 bg-accent/20 text-accent text-xs rounded">Active</span>
            </td>
          </tr>
          <tr>
            <td className="p-4">Suresh B2B</td>
            <td className="p-4 text-gray-500">+91 9876543211</td>
            <td className="p-4">⭐ 4.5</td>
            <td className="p-4">
              <span className="px-2 py-1 bg-accent/20 text-accent text-xs rounded">Active</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
);

const App = () => {
  return (
    <div className="flex min-h-screen bg-dark text-white">
      {/* Sidebar */}
      <div className="w-64 bg-secondary border-r border-gray-800 flex flex-col">
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="text-primary" /> TaskRadar
          </h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <LayoutDashboard size={20} className="text-primary" /> Dashboard
          </Link>
          <Link
            to="/users"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <Users size={20} className="text-primary" /> Users
          </Link>
          <div className="flex items-center gap-3 p-3 rounded-lg opacity-40 cursor-not-allowed">
            <MapPin size={20} /> Pins
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg opacity-40 cursor-not-allowed">
            <CreditCard size={20} /> Payments
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/pins" element={<div>Pins</div>} />
          <Route path="/subscriptions" element={<div>Subscriptions</div>} />
        </Routes>
      </div>
    </div>
  );
};

export default App;
