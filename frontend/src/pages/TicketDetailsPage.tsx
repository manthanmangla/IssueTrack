import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Alert } from '../components/Alert';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { AdminOnly } from '../components/AdminOnly';
import { StatusBadge } from '../components/StatusBadge';
import type { TicketStatusType } from '../components/StatusBadge';
import { assignTicket, closeTicket, getTicket, resolveTicket, updateTicket, type Ticket } from '../services/ticket.service';

type DialogType = 'assign' | 'resolve' | 'close' | 'edit' | null;

export const TicketDetailsPage: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const { user } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [openDialog, setOpenDialog] = useState<DialogType>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Status transition validation helpers
  const canAssign = ticket?.status === 'OPEN';
  const canResolve = ticket?.status === 'IN_PROGRESS';
  const canClose = ticket?.status === 'RESOLVED';
  const canEdit = ticket && (ticket.status === 'OPEN' || ticket.status === 'IN_PROGRESS');
  const isOwner = ticket && user && ticket.createdById === user.id;
  const isAdmin = user?.role === 'ADMIN';
  const canUserEdit = canEdit && (isOwner || isAdmin);

  useEffect(() => {
    if (!ticketId) return;

    const fetchTicket = async () => {
      setIsLoading(true);
      setError('');
      try {
        const t = await getTicket(ticketId);
        setTicket(t);
        setEditTitle(t.title);
        setEditDescription(t.description);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Failed to load ticket. Please try again later.';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTicket();
  }, [ticketId]);

  // Open confirmation dialogs
  const handleAssignClick = () => {
    if (!canAssign || isActionLoading) return;
    setOpenDialog('assign');
  };

  const handleResolveClick = () => {
    if (!canResolve || isActionLoading) return;
    setOpenDialog('resolve');
  };

  const handleCloseClick = () => {
    if (!canClose || isActionLoading) return;
    setOpenDialog('close');
  };

  const handleEditClick = () => {
    if (!canUserEdit || isActionLoading) return;
    setIsEditing(true);
    setEditTitle(ticket?.title || '');
    setEditDescription(ticket?.description || '');
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setEditTitle(ticket?.title || '');
    setEditDescription(ticket?.description || '');
  };

  // Close dialog
  const handleDialogCancel = () => {
    setOpenDialog(null);
  };

  // Execute actions after confirmation
  const handleAssignConfirm = async () => {
    if (!ticketId || !canAssign || isActionLoading || !user) return;
    setError('');
    setActionMessage('');
    setIsActionLoading(true);
    try {
      const updated = await assignTicket(ticketId, user.id);
      setTicket(updated);
      setActionMessage('Ticket assigned to you.');
      setOpenDialog(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to assign ticket. Please try again.';
      setError(message);
      setOpenDialog(null);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleResolveConfirm = async () => {
    if (!ticketId || !canResolve || isActionLoading) return;
    setError('');
    setActionMessage('');
    setIsActionLoading(true);
    try {
      const updated = await resolveTicket(ticketId);
      setTicket(updated);
      setActionMessage('Ticket marked as resolved.');
      setOpenDialog(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to resolve ticket. Please try again.';
      setError(message);
      setOpenDialog(null);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCloseConfirm = async () => {
    if (!ticketId || !canClose || isActionLoading) return;
    setError('');
    setActionMessage('');
    setIsActionLoading(true);
    try {
      const updated = await closeTicket(ticketId);
      setTicket(updated);
      setActionMessage('Ticket closed.');
      setOpenDialog(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to close ticket. Please try again.';
      setError(message);
      setOpenDialog(null);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleEditSave = async () => {
    if (!ticketId || !canUserEdit || isActionLoading) return;
    setError('');
    setActionMessage('');
    setIsActionLoading(true);
    try {
      const updateData: { title?: string; description?: string } = {};
      if (editTitle.trim() !== ticket?.title) {
        updateData.title = editTitle.trim();
      }
      if (editDescription.trim() !== ticket?.description) {
        updateData.description = editDescription.trim();
      }

      if (Object.keys(updateData).length === 0) {
        setIsEditing(false);
        setIsActionLoading(false);
        return;
      }

      const updated = await updateTicket(ticketId, updateData);
      setTicket(updated);
      setEditTitle(updated.title);
      setEditDescription(updated.description);
      setActionMessage('Ticket updated successfully.');
      setIsEditing(false);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to update ticket. Please try again.';
      setError(message);
    } finally {
      setIsActionLoading(false);
    }
  };

  if (isLoading || !ticket) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow-sm">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-900">{ticket.title}</h1>
        <StatusBadge status={ticket.status as TicketStatusType} size="md" />
      </div>

      <Alert type="error" message={error} />
      <Alert type="success" message={actionMessage} />

      {/* Edit Ticket Section */}
      {canUserEdit && (
        <div className="mt-4">
          {!isEditing ? (
            <button
              type="button"
              onClick={handleEditClick}
              disabled={isActionLoading}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Edit Ticket
            </button>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">Edit Ticket</h3>
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700" htmlFor="edit-title">
                    Title
                  </label>
                  <input
                    id="edit-title"
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    maxLength={200}
                  />
                </div>
                <div>
                  <label
                    className="mb-1 block text-xs font-medium text-slate-700"
                    htmlFor="edit-description"
                  >
                    Description
                  </label>
                  <textarea
                    id="edit-description"
                    rows={5}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleEditSave}
                    disabled={isActionLoading || !editTitle.trim() || !editDescription.trim()}
                    className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white shadow-sm hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isActionLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={handleEditCancel}
                    disabled={isActionLoading}
                    className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {!isEditing && (
        <>
          <p className="mt-4 whitespace-pre-line text-sm text-slate-700">{ticket.description}</p>
        </>
      )}

      <div className="mt-4 text-xs text-slate-500">
        <p>Created by: {ticket.createdBy?.email ?? ticket.createdById}</p>
        {ticket.assignedTo && <p>Assigned to: {ticket.assignedTo.email}</p>}
      </div>

      {/* Admin Action Section */}
      <section className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Admin Actions
        </h2>
        <AdminOnly
          fallback={
            <p className="text-xs text-slate-500">
              Only administrators can manage ticket status.
            </p>
          }
        >
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAssignClick}
              disabled={!canAssign || isActionLoading}
              className="rounded-md bg-blue-600 px-3 py-2 text-xs font-medium text-white shadow-sm hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Assign to me
            </button>
            <button
              type="button"
              onClick={handleResolveClick}
              disabled={!canResolve || isActionLoading}
              className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white shadow-sm hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Resolve
            </button>
            <button
              type="button"
              onClick={handleCloseClick}
              disabled={!canClose || isActionLoading}
              className="rounded-md bg-red-600 px-3 py-2 text-xs font-medium text-white shadow-sm hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Close
            </button>
          </div>
        </AdminOnly>
      </section>

      {/* Confirmation Dialogs - only relevant for admins via button triggers */}
      <ConfirmDialog
        open={openDialog === 'assign'}
        title="Assign Ticket"
        message="Are you sure you want to assign this ticket?"
        confirmText="Assign"
        cancelText="Cancel"
        confirmVariant="primary"
        onConfirm={handleAssignConfirm}
        onCancel={handleDialogCancel}
        isConfirming={isActionLoading && openDialog === 'assign'}
      />

      <ConfirmDialog
        open={openDialog === 'resolve'}
        title="Resolve Ticket"
        message="This will mark the ticket as resolved. Continue?"
        confirmText="Resolve"
        cancelText="Cancel"
        confirmVariant="primary"
        onConfirm={handleResolveConfirm}
        onCancel={handleDialogCancel}
        isConfirming={isActionLoading && openDialog === 'resolve'}
      />

      <ConfirmDialog
        open={openDialog === 'close'}
        title="Close Ticket"
        message="This will permanently close the ticket. This action cannot be undone."
        confirmText="Close"
        cancelText="Cancel"
        confirmVariant="danger"
        onConfirm={handleCloseConfirm}
        onCancel={handleDialogCancel}
        isConfirming={isActionLoading && openDialog === 'close'}
      />
    </div>
  );
};

