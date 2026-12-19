import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventsAPI, getErrorMessage } from '../services/api';

const INITIAL_FORM = {
  title: '',
  description: '',
  date: '',
  location: '',
  totalSeats: '',
};

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const fetchEvents = useCallback(async () => {
    setLoadingEvents(true);
    setLoadError('');
    try {
      const { data } = await eventsAPI.getAll();
      setEvents(data.events || []);
    } catch (err) {
      setLoadError(getErrorMessage(err, 'Failed to fetch events'));
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitSuccess('');
    setSubmitError('');

    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        date: new Date(formData.date).toISOString(),
        location: formData.location.trim(),
        totalSeats: Number(formData.totalSeats),
      };

      const { data } = await eventsAPI.create(payload);
      setEvents((prev) => [data.event, ...prev]);
      setFormData(INITIAL_FORM);
      setSubmitSuccess(data.message || 'Event created successfully');
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to create event'));
    } finally {
      setSubmitting(false);
    }
  };

  const totalCapacity = events.reduce((sum, ev) => sum + (ev.totalSeats || 0), 0);
  const totalAvailable = events.reduce(
    (sum, ev) => sum + (ev.availableSeats || 0),
    0
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create new events and monitor seat capacity across the platform.
        </p>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Active Events</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {events.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total Capacity</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {totalCapacity}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Seats Available</p>
          <p className="mt-2 text-3xl font-bold text-indigo-600">
            {totalAvailable}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Create Event Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Create New Event
          </h2>

          {submitSuccess && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              {submitSuccess}
            </div>
          )}

          {submitError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="event-title" className="block text-sm font-medium text-slate-700">
                Title
              </label>
              <input
                id="event-title"
                name="title"
                type="text"
                required
                minLength={3}
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. React Performance Workshop"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <div>
              <label htmlFor="event-description" className="block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                id="event-description"
                name="description"
                rows={3}
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief summary of topics and speakers..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="event-date" className="block text-sm font-medium text-slate-700">
                  Date &amp; Time
                </label>
                <input
                  id="event-date"
                  name="date"
                  type="datetime-local"
                  required
                  value={formData.date}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <div>
                <label htmlFor="event-seats" className="block text-sm font-medium text-slate-700">
                  Total Seats
                </label>
                <input
                  id="event-seats"
                  name="totalSeats"
                  type="number"
                  min={1}
                  required
                  value={formData.totalSeats}
                  onChange={handleChange}
                  placeholder="50"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            </div>

            <div>
              <label htmlFor="event-location" className="block text-sm font-medium text-slate-700">
                Location
              </label>
              <input
                id="event-location"
                name="location"
                type="text"
                required
                value={formData.location}
                onChange={handleChange}
                placeholder="Main Auditorium, Building B"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Publishing...' : 'Publish Event'}
            </button>
          </form>
        </section>

        {/* Events Overview Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Managed Events
            </h2>
            <button
              type="button"
              onClick={fetchEvents}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Refresh
            </button>
          </div>

          {loadingEvents ? (
            <div className="mt-6 space-y-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-10 animate-pulse rounded bg-slate-100" />
              ))}
            </div>
          ) : loadError ? (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {loadError}
            </div>
          ) : events.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              No events created yet. Use the form to publish your first event.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pr-4">Event</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Location</th>
                    <th className="py-3 text-right">Seats</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((event) => (
                    <tr key={event._id} className="hover:bg-slate-50">
                      <td className="py-3.5 pr-4 font-medium text-slate-900">
                        <Link
                          to={`/events/${event._id}`}
                          className="hover:text-indigo-600"
                        >
                          {event.title}
                        </Link>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600">
                        {new Date(event.date).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600">
                        {event.location}
                      </td>
                      <td className="py-3.5 text-right font-semibold text-slate-800">
                        {event.availableSeats} / {event.totalSeats}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
