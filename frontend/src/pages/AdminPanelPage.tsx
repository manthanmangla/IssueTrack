import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Alert } from '../components/Alert';
import { StatusBadge } from '../components/StatusBadge';
import type { TicketStatusType } from '../components/StatusBadge';
import { listUsers, type User } from '../services/user.service';
import { listTickets, type Ticket } from '../services/ticket.service';

interface Stats {
  totalUsers: number;
  totalAdmins: number;
  totalRegularUsers: number;
  totalTickets: number;
  ticketsByStatus: {
    OPEN: number;
    IN_PROGRESS: number;
    RESOLVED: number;
    CLOSED: number;
  };
}

type RoleFilter = 'ALL' | 'USER' | 'ADMIN';
type TicketStatusFilter = 'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export const AdminPanelPage: React.FC = () => {
  const navigate = useNavigate();
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allTickets, setAllTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [userSearch, setUserSearch] = useState('');
  const [ticketStatusFilter, setTicketStatusFilter] = useState<TicketStatusFilter>('ALL');
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'tickets'>('overview');

  const fetchData = async () => {
    setIsLoading(true);
    setError('');

    try {
      // Fetch all users and tickets in parallel
      const [usersResult, ticketsResult] = await Promise.all([
        listUsers(1, 100), // Get all users (max 100)
        listTickets(1, 100), // Get all tickets (max 100)
      ]);

      setAllUsers(usersResult.data);
      setAllTickets(ticketsResult.data);

      // Calculate statistics
      const totalAdmins = usersResult.data.filter((u) => u.role === 'ADMIN').length;
      const totalRegularUsers = usersResult.data.filter((u) => u.role === 'USER').length;

      const ticketsByStatus = {
        OPEN: ticketsResult.data.filter((t) => t.status === 'OPEN').length,
        IN_PROGRESS: ticketsResult.data.filter((t) => t.status === 'IN_PROGRESS').length,
        RESOLVED: ticketsResult.data.filter((t) => t.status === 'RESOLVED').length,
        CLOSED: ticketsResult.data.filter((t) => t.status === 'CLOSED').length,
      };

      setStats({
        totalUsers: usersResult.pagination.total,
        totalAdmins,
        totalRegularUsers,
        totalTickets: ticketsResult.pagination.total,
        ticketsByStatus,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to load admin data. Please try again later.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter users by role and search
  const filteredUsers = useMemo(() => {
    let filtered = allUsers;

    // Role filter
    if (roleFilter !== 'ALL') {
      filtered = filtered.filter((u) => u.role === roleFilter);
    }

    // Search filter
    if (userSearch.trim()) {
      const searchLower = userSearch.toLowerCase().trim();
      filtered = filtered.filter((u) => u.email.toLowerCase().includes(searchLower));
    }

    return filtered;
  }, [allUsers, roleFilter, userSearch]);

  // Filter tickets by status
  const filteredTickets = useMemo(() => {
    if (ticketStatusFilter === 'ALL') return allTickets;
    return allTickets.filter((t) => t.status === ticketStatusFilter);
  }, [allTickets, ticketStatusFilter]);

  // Calculate top users by ticket count
  const topUsersByTickets = useMemo(() => {
    const userTicketMap = new Map<string, { user: User; count: number }>();

    allTickets.forEach((ticket) => {
      const userId = ticket.createdById;
      const existing = userTicketMap.get(userId);
      if (existing) {
        existing.count++;
      } else {
        const user = allUsers.find((u) => u.id === userId);
        if (user) {
          userTicketMap.set(userId, { user, count: 1 });
        }
      }
    });

    return Array.from(userTicketMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map((item) => ({
        userId: item.user.id,
        email: item.user.email,
        role: item.user.role,
        ticketCount: item.count,
      }));
  }, [allTickets, allUsers]);

  // Get recent tickets (last 5)
  const recentTickets = useMemo(() => {
    return [...allTickets]
      .sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 5);
  }, [allTickets]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Admin Panel</h1>
          <p className="mt-1 text-sm text-slate-600">System overview and user management</p>
        </div>
        <button
          type="button"
          onClick={fetchData}
          disabled={isLoading}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          🔄 Refresh
        </button>
      </div>

      <Alert type="error" message={error} />

      {/* Tabs */}
      <div className="mb-6 border-b border-slate-200">
        <nav className="-mb-px flex gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'users'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
            }`}
          >
            Users ({filteredUsers.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tickets')}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'tickets'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
            }`}
          >
            Tickets ({filteredTickets.length})
          </button>
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && stats && (
        <>
          {/* Statistics Cards */}
          <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">Total Users</h3>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.totalUsers}</p>
              <p className="mt-1 text-xs text-slate-500">
                {stats.totalAdmins} Admin{stats.totalAdmins !== 1 ? 's' : ''}, {stats.totalRegularUsers}{' '}
                User{stats.totalRegularUsers !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">Total Tickets</h3>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.totalTickets}</p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">Open Tickets</h3>
              <p className="mt-2 text-2xl font-semibold text-blue-600">{stats.ticketsByStatus.OPEN}</p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">In Progress</h3>
              <p className="mt-2 text-2xl font-semibold text-emerald-600">
                {stats.ticketsByStatus.IN_PROGRESS}
              </p>
            </div>
          </div>

          <div className="mb-6 grid gap-6 md:grid-cols-2">
            {/* Tickets by Status Breakdown */}
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-900">Tickets by Status</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Open</span>
                  <span className="text-lg font-semibold text-slate-900">{stats.ticketsByStatus.OPEN}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">In Progress</span>
                  <span className="text-lg font-semibold text-slate-900">
                    {stats.ticketsByStatus.IN_PROGRESS}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Resolved</span>
                  <span className="text-lg font-semibold text-slate-900">
                    {stats.ticketsByStatus.RESOLVED}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Closed</span>
                  <span className="text-lg font-semibold text-slate-900">{stats.ticketsByStatus.CLOSED}</span>
                </div>
              </div>
            </div>

            {/* Top Users by Tickets */}
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-900">Top Users by Tickets</h2>
              {topUsersByTickets.length === 0 ? (
                <p className="text-sm text-slate-500">No tickets created yet.</p>
              ) : (
                <div className="space-y-3">
                  {topUsersByTickets.map((user, index) => (
                    <div key={user.userId} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-400">#{index + 1}</span>
                        <span className="text-sm text-slate-900">{user.email}</span>
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                            user.role === 'ADMIN'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {user.role}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-slate-900">{user.ticketCount}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Tickets */}
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent Tickets</h2>
            {recentTickets.length === 0 ? (
              <p className="text-sm text-slate-500">No tickets found.</p>
            ) : (
              <div className="space-y-2">
                {recentTickets.map((ticket) => (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => navigate(`/tickets/${ticket.id}`)}
                    className="w-full rounded-md border border-slate-200 bg-white p-3 text-left transition hover:bg-slate-50"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-900">{ticket.title}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Created by: {ticket.createdBy?.email ?? 'Unknown'}
                        </p>
                      </div>
                      <div className="ml-4">
                        <StatusBadge status={ticket.status as TicketStatusType} size="sm" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-lg font-semibold text-slate-900">All Users</h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              {/* Role Filter */}
              <div className="flex rounded-md border border-slate-300">
                <button
                  type="button"
                  onClick={() => setRoleFilter('ALL')}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                    roleFilter === 'ALL'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setRoleFilter('USER')}
                  className={`border-l border-slate-300 px-3 py-1.5 text-xs font-medium transition-colors ${
                    roleFilter === 'USER'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Users
                </button>
                <button
                  type="button"
                  onClick={() => setRoleFilter('ADMIN')}
                  className={`border-l border-slate-300 px-3 py-1.5 text-xs font-medium transition-colors ${
                    roleFilter === 'ADMIN'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Admins
                </button>
              </div>

              {/* Search */}
              <input
                type="text"
                placeholder="Search by email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <p className="text-sm text-slate-500">No users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-4 py-2 text-left font-semibold text-slate-700">Email</th>
                    <th className="px-4 py-2 text-left font-semibold text-slate-700">Role</th>
                    <th className="px-4 py-2 text-left font-semibold text-slate-700">Created</th>
                    <th className="px-4 py-2 text-left font-semibold text-slate-700">Tickets</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => {
                    const userTicketCount = allTickets.filter((t) => t.createdById === user.id).length;
                    return (
                      <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-4 py-2 text-slate-900">{user.email}</td>
                        <td className="px-4 py-2">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                              user.role === 'ADMIN'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-slate-500">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-2 text-slate-700">{userTicketCount}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tickets Tab */}
      {activeTab === 'tickets' && (
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-lg font-semibold text-slate-900">All Tickets</h2>
            {/* Status Filter */}
            <div className="flex flex-wrap gap-2">
              {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as TicketStatusFilter[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setTicketStatusFilter(status)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                    ticketStatusFilter === status
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {status === 'ALL' ? 'All' : status.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <p className="text-sm text-slate-500">No tickets found.</p>
          ) : (
            <div className="space-y-2">
              {filteredTickets.map((ticket) => (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => navigate(`/tickets/${ticket.id}`)}
                  className="w-full rounded-md border border-slate-200 bg-white p-4 text-left transition hover:border-slate-400 hover:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-slate-900">{ticket.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">{ticket.description}</p>
                      <div className="mt-2 flex gap-4 text-xs text-slate-500">
                        <span>Created by: {ticket.createdBy?.email ?? 'Unknown'}</span>
                        {ticket.assignedTo && <span>Assigned to: {ticket.assignedTo.email}</span>}
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <StatusBadge status={ticket.status as TicketStatusType} size="sm" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
