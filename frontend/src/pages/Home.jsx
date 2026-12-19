import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventsAPI, getErrorMessage } from '../services/api';

function formatEventDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getSeatBadge(availableSeats) {
  if (availableSeats === 0) {
    return {
      label: 'Housefull',
      classes: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    };
  }
  if (availableSeats <= 10) {
    return {
      label: 'Almost Full',
      classes: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    };
  }
  return {
    label: 'Available',
    classes: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  };
}

export default function Home() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await eventsAPI.getAll();
      setEvents(data.events || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredEvents = events.filter((event) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      event.title.toLowerCase().includes(q) ||
      event.location.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 px-6 py-12 text-white shadow-lg sm:px-10 sm:py-14">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-100 backdrop-blur">
            Curated Live Experiences
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Discover &amp; Book Tech Events Effortlessly
          </h1>
          <p className="text-base text-indigo-100 sm:text-lg">
            Browse upcoming workshops, conferences, and community meetups with real-time seat availability.
          </p>

          {/* Search input */}
          <div className="pt-2">
            <label htmlFor="event-search" className="sr-only">
              Search events by title or location
            </label>
            <div className="relative max-w-md">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                id="event-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by event name or city..."
                className="w-full rounded-xl border border-white/20 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Upcoming Events
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select an event to view details and reserve your seat.
            </p>
          </div>
          {!loading && !error && (
            <span className="text-sm font-medium text-slate-500">
              Showing {filteredEvents.length} event{filteredEvents.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="h-5 w-24 rounded-full bg-slate-200" />
                <div className="mt-5 h-6 w-3/4 rounded bg-slate-200" />
                <div className="mt-3 h-4 w-full rounded bg-slate-100" />
                <div className="mt-2 h-4 w-2/3 rounded bg-slate-100" />
                <div className="mt-10 h-10 w-full rounded-xl bg-slate-200" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
            <p className="text-sm font-semibold text-rose-800">{error}</p>
            <button
              type="button"
              onClick={fetchEvents}
              className="mt-4 inline-flex items-center rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && events.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <h3 className="text-base font-semibold text-slate-800">
              No events published yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Check back soon for upcoming workshops and conferences.
            </p>
            {isAdmin && (
              <Link
                to="/admin"
                className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Create First Event
              </Link>
            )}
          </div>
        )}

        {/* Search Empty State */}
        {!loading && !error && events.length > 0 && filteredEvents.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-medium text-slate-700">
              No events match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Clear search
            </button>
          </div>
        )}

        {/* Event Grid */}
        {!loading && !error && filteredEvents.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => {
              const badge = getSeatBadge(event.availableSeats);
              const isSoldOut = event.availableSeats === 0;

              return (
                <article
                  key={event._id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {event.availableSeats} / {event.totalSeats} seats left
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-semibold leading-snug text-slate-900">
                      {event.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {event.description}
                    </p>

                    <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <svg
                          className="h-4 w-4 shrink-0 text-indigo-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <dt className="sr-only">Date</dt>
                        <dd>{formatEventDate(event.date)}</dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg
                          className="h-4 w-4 shrink-0 text-indigo-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                        <dt className="sr-only">Location</dt>
                        <dd>{event.location}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6">
                    <Link
                      to={`/events/${event._id}`}
                      className={`inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                        isSoldOut
                          ? 'border border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {isSoldOut ? 'View Details' : 'View & Book'}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
