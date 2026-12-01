import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Download,
  Edit,
  Eye,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { contactsApi, exportApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { triggerBlobDownload } from '../utils/download';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { Pagination } from '../components/common/Pagination';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

export function ContactsPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [company, setCompany] = useState(searchParams.get('company') || '');
  const [industry, setIndustry] = useState(searchParams.get('industry') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'recent');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  const [contacts, setContacts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({ cities: [], companies: [], industries: [] });
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const loadFilters = useCallback(async () => {
    try {
      const res = await contactsApi.getFilters();
      setFilters(res.data || { cities: [], companies: [], industries: [] });
    } catch {
      // Non-blocking
    }
  }, []);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await contactsApi.list({
        page,
        limit: 15,
        search: search || undefined,
        city: city || undefined,
        company: company || undefined,
        industry: industry || undefined,
        sort,
      });
      setContacts(res.data.items || []);
      setPagination(res.data.pagination || null);
      setSelectedIds([]);
    } catch (err) {
      toast.error(err.message || 'Failed to load contacts');
    } finally {
      setLoading(false);
    }
  }, [page, search, city, company, industry, sort, toast]);

  useEffect(() => {
    loadFilters();
  }, [loadFilters]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    if (urlSearch !== search) {
      setSearch(urlSearch);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const applyFilterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    const next = {};
    if (search.trim()) next.search = search.trim();
    setSearchParams(next);
    loadContacts();
  };

  const toggleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(contacts.map((c) => c._id));
    } else {
      setSelectedIds([]);
    }
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExport = async (format) => {
    setExporting(true);
    try {
      const activeFilters = {
        search: search || undefined,
        city: city || undefined,
        company: company || undefined,
        industry: industry || undefined,
      };
      const ext = format;
      if (selectedIds.length > 0) {
        const res = await exportApi.downloadSelected({
          format,
          contactIds: selectedIds,
        });
        triggerBlobDownload(res.data, `selected-contacts.${ext}`);
      } else if (format === 'xlsx') {
        const res = await exportApi.downloadExcel(activeFilters);
        triggerBlobDownload(res.data, 'visiting-card-contacts.xlsx');
      } else if (format === 'csv') {
        const res = await exportApi.downloadCsv(activeFilters);
        triggerBlobDownload(res.data, 'visiting-card-contacts.csv');
      } else {
        const res = await exportApi.downloadSelected({
          format: 'vcf',
          filters: activeFilters,
        });
        triggerBlobDownload(res.data, 'visiting-card-contacts.vcf');
      }
      toast.success(`Exported ${format.toUpperCase()} successfully`);
    } catch (err) {
      toast.error(err.message || 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await contactsApi.remove(deleteTarget._id);
      toast.success('Contact deleted');
      setDeleteTarget(null);
      await loadContacts();
      await loadFilters();
    } catch (err) {
      toast.error(err.message || 'Failed to delete contact');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contacts Directory</h1>
          <p className="page-subtitle">
            Search, filter, manage, and export your digitized visiting card contacts
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={exporting}
            onClick={() => handleExport('xlsx')}
          >
            <Download size={15} />
            {selectedIds.length > 0 ? `Excel (${selectedIds.length})` : 'Export Excel'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={exporting}
            onClick={() => handleExport('csv')}
          >
            <Download size={15} />
            {selectedIds.length > 0 ? `CSV (${selectedIds.length})` : 'Export CSV'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={exporting}
            onClick={() => handleExport('vcf')}
          >
            <Download size={15} />
            {selectedIds.length > 0 ? `VCF (${selectedIds.length})` : 'Export VCF'}
          </button>
          <Link to="/contacts/new" className="btn btn-primary btn-sm">
            <Plus size={16} /> Add Contact
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <form
          onSubmit={handleSearchSubmit}
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(220px, 2fr) repeat(4, minmax(140px, 1fr)) auto',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative' }}>
            <input
              type="search"
              className="input"
              placeholder="Search name, phone, email, company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search contacts"
            />
          </div>

          <select
            className="select"
            value={city}
            onChange={(e) => applyFilterChange(setCity)(e.target.value)}
            aria-label="Filter by city"
          >
            <option value="">All Cities</option>
            {filters.cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={company}
            onChange={(e) => applyFilterChange(setCompany)(e.target.value)}
            aria-label="Filter by company"
          >
            <option value="">All Companies</option>
            {filters.companies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={industry}
            onChange={(e) => applyFilterChange(setIndustry)(e.target.value)}
            aria-label="Filter by industry"
          >
            <option value="">All Industries</option>
            {filters.industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={sort}
            onChange={(e) => applyFilterChange(setSort)(e.target.value)}
            aria-label="Sort contacts"
          >
            <option value="recent">Recently Added</option>
            <option value="name_asc">Name (A–Z)</option>
            <option value="name_desc">Name (Z–A)</option>
            <option value="oldest">Oldest First</option>
          </select>

          <button type="submit" className="btn btn-primary">
            <Search size={16} /> Search
          </button>
        </form>
      </div>

      {/* Contacts Table */}
      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading contacts..." />
        ) : contacts.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No contacts match your criteria"
            description="Try clearing your search/filters or upload a new visiting card."
            action={
              <Link to="/upload" className="btn btn-primary btn-sm">
                Upload Visiting Card
              </Link>
            }
          />
        ) : (
          <>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 38 }}>
                      <input
                        type="checkbox"
                        aria-label="Select all contacts on page"
                        checked={
                          contacts.length > 0 && selectedIds.length === contacts.length
                        }
                        onChange={(e) => toggleSelectAll(e.target.checked)}
                      />
                    </th>
                    <th>Name</th>
                    <th>Designation</th>
                    <th>Company</th>
                    <th>Phone Number</th>
                    <th>Email</th>
                    <th>City</th>
                    <th>Date Added</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact) => (
                    <tr key={contact._id}>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Select ${contact.fullName || contact.companyName}`}
                          checked={selectedIds.includes(contact._id)}
                          onChange={() => toggleOne(contact._id)}
                        />
                      </td>
                      <td>
                        <Link to={`/contacts/${contact._id}`} style={{ fontWeight: 600 }}>
                          {contact.fullName || '—'}
                        </Link>
                        {contact.verificationStatus === 'draft' && (
                          <div style={{ marginTop: 3 }}>
                            <StatusBadge status="draft" />
                          </div>
                        )}
                      </td>
                      <td>{contact.designation || '—'}</td>
                      <td>{contact.companyName || '—'}</td>
                      <td>{contact.phoneNumbers?.[0]?.number || '—'}</td>
                      <td>{contact.emails?.[0] || '—'}</td>
                      <td>{contact.address?.city || '—'}</td>
                      <td>{new Date(contact.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Link
                            to={`/contacts/${contact._id}`}
                            className="btn btn-secondary btn-sm"
                            aria-label={`View ${contact.fullName || 'contact'}`}
                          >
                            <Eye size={14} />
                          </Link>
                          <Link
                            to={`/contacts/${contact._id}/edit`}
                            className="btn btn-secondary btn-sm"
                            aria-label={`Edit ${contact.fullName || 'contact'}`}
                          >
                            <Edit size={14} />
                          </Link>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setDeleteTarget(contact)}
                            aria-label={`Delete ${contact.fullName || 'contact'}`}
                          >
                            <Trash2 size={15} color="var(--danger)" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Contact"
        message={`Are you sure you want to delete "${
          deleteTarget?.fullName || deleteTarget?.companyName || 'this contact'
        }"?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
