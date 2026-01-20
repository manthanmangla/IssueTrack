import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { TicketCard } from '../components/TicketCard';
import { StatusBadge } from '../components/StatusBadge';
import type { TicketStatusType } from '../components/StatusBadge';
import { Pagination } from '../components/Pagination';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Alert } from '../components/Alert';
import { listTickets, type Ticket } from '../services/ticket.service';

type StatusFilter = 'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [allTickets, setAllTickets] = useState<Ticket[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const isAdmin = user?.role === 'ADMIN';

  const fetchTickets = async (status?: string) => {
    setIsLoading(true);
    setError('');
    try {
      const result = await listTickets(1, 100, status); // Fetch all for stats
      setAllTickets(result.data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to load tickets. Please try again later.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Calculate statistics
  const stats = useMemo(() => {
    return {
      total: allTickets.length,
      open: allTickets.filter((t) => t.status === 'OPEN').length,
      inProgress: allTickets.filter((t) => t.status === 'IN_PROGRESS').length,
      resolved: allTickets.filter((t) => t.status === 'RESOLVED').length,
      closed: allTickets.filter((t) => t.status === 'CLOSED').length,
    };
  }, [allTickets]);

  // Filter tickets by status and search
  const filteredTickets = useMemo(() => {
    let filtered = allTickets;

    // Status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description.toLowerCase().includes(query) ||
          t.createdBy?.email.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [allTickets, statusFilter, searchQuery]);

  // Paginate filtered tickets
  const ticketsPerPage = 6;
  const paginatedTickets = useMemo(() => {
    const start = (page - 1) * ticketsPerPage;
    return filteredTickets.slice(start, start + ticketsPerPage);
  }, [filteredTickets, page]);

  const filteredTotalPages = Math.ceil(filteredTickets.length / ticketsPerPage);

  // Reset to page 1 when filter changes
  useEffect(() => {
    setPage(1);
  }, [statusFilter, searchQuery]);

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            {isAdmin
              ? 'View and manage all support tickets across the system.'
              : 'View and manage your support tickets.'}
          </p>
        </div>
        {!isAdmin && (
          <button
            type="button"
            onClick={() => navigate('/tickets/create')}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-500"
          >
            ➕ Create ticket
          </button>
        )}
      </div>

      <Alert type="error" message={error} />

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">Total</h3>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.total}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">Open</h3>
              <p className="mt-2 text-2xl font-semibold text-blue-600">{stats.open}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">In Progress</h3>
              <p className="mt-2 text-2xl font-semibold text-emerald-600">{stats.inProgress}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">Resolved</h3>
              <p className="mt-2 text-2xl font-semibold text-green-600">{stats.resolved}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">Closed</h3>
              <p className="mt-2 text-2xl font-semibold text-red-600">{stats.closed}</p>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              {/* Status Filter */}
              <div className="flex flex-wrap gap-2">
                {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as StatusFilter[]).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      statusFilter === status
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {status === 'ALL' ? 'All' : status.replace('_', ' ')}
                    {status !== 'ALL' && (
                      <span className="ml-1.5 rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px]">
                        {status === 'OPEN'
                          ? stats.open
                          : status === 'IN_PROGRESS'
                            ? stats.inProgress
                            : status === 'RESOLVED'
                              ? stats.resolved
                              : stats.closed}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="flex-1 md:max-w-xs">
                <input
                  type="text"
                  placeholder="Search tickets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

            {/* Results count */}
            {filteredTickets.length !== allTickets.length && (
              <p className="mt-3 text-xs text-slate-500">
                Showing {filteredTickets.length} of {allTickets.length} tickets
              </p>
            )}
          </div>

          {/* Tickets Grid */}
          {filteredTickets.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center shadow-sm">
              <p className="text-slate-600">
                {searchQuery || statusFilter !== 'ALL'
                  ? 'No tickets match your filters.'
                  : 'No tickets found.'}
              </p>
              {!isAdmin && !searchQuery && statusFilter === 'ALL' && (
                <button
                  type="button"
                  onClick={() => navigate('/tickets/create')}
                  className="mt-4 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-500"
                >
                  Create your first ticket
                </button>
              )}
              {(searchQuery || statusFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                  }}
                  className="mt-4 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {paginatedTickets.map((ticket) => (
                  <TicketCard
                    key={ticket.id}
                    title={ticket.title}
                    description={ticket.description}
                    status={ticket.status as TicketStatusType}
                    createdByEmail={ticket.createdBy?.email}
                    onClick={() => navigate(`/tickets/${ticket.id}`)}
                  />
                ))}
              </div>

              {filteredTotalPages > 1 && (
                <div className="mt-6">
                  <Pagination page={page} totalPages={filteredTotalPages} onPageChange={setPage} />
                </div>
              )}
            </>
          )}

          {/* Quick Stats Summary */}
          {allTickets.length > 0 && (
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">Quick Stats</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-center gap-2">
                  <StatusBadge status="OPEN" size="sm" />
                  <span className="text-xs text-slate-600">
                    {stats.open} open ticket{stats.open !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status="IN_PROGRESS" size="sm" />
                  <span className="text-xs text-slate-600">
                    {stats.inProgress} in progress
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status="RESOLVED" size="sm" />
                  <span className="text-xs text-slate-600">
                    {stats.resolved} resolved
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status="CLOSED" size="sm" />
                  <span className="text-xs text-slate-600">
                    {stats.closed} closed
                  </span>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};


