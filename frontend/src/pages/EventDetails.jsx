import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingsAPI, eventsAPI, getErrorMessage } from '../services/api';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingError, setBookingError] = useState('');

  const fetchEvent = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const { data } = await eventsAPI.getById(id);
      setEvent(data.event);
    } catch (err) {
      setLoadError(getErrorMessage(err, 'Unable to load event details'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  const handleBookEvent = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setBookingLoading(true);
    setBookingSuccess('');
    setBookingError('');

    try {
      const { data } = await bookingsAPI.book(event._id);
      const updatedSeats = data.booking?.eventId?.availableSeats;
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              availableSeats:
                typeof updatedSeats === 'number'
                  ? updatedSeats
                  : Math.max(0, prev.availableSeats - 1),
            }
          : prev
      );
      setBookingSuccess(data.message || 'Event booked successfully!');
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to book event');
      setBookingError(msg);
      if (msg === 'Housefull') {
        setEvent((prev) => (prev ? { ...prev, availableSeats: 0 } : prev));
      }
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  if (loadError || !event) {
    return (
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          &larr; Back to Events
        </Link>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
          <h1 className="text-lg font-semibold text-rose-900">
            {loadError || 'Event not found'}
          </h1>
          <button
            type="button"
            onClick={fetchEvent}
            className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(event.date).toLocaleString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const bookedSeats = event.totalSeats - event.availableSeats;
  const occupancyPercent =
    event.totalSeats > 0 ? Math.round((bookedSeats / event.totalSeats) * 100) : 100;
  const isSoldOut = event.availableSeats <= 0;

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to Events
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main Event Content */}
        <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            {isSoldOut ? (
              <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                Housefull
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                Open for Booking
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {event.title}
          </h1>

          <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Date &amp; Time
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {formattedDate}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Location
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {event.location}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              About This Event
            </h2>
            <p className="whitespace-pre-line leading-relaxed text-slate-600">
              {event.description}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4 text-sm text-slate-500">
            Hosted by{' '}
            <span className="font-semibold text-slate-700">
              {event.createdBy?.name || 'EventSphere Organizer'}
            </span>
          </div>
        </section>

        {/* Booking Card */}
        <aside className="h-fit space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Seat Availability
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              One seat per logged-in user.
            </p>
          </div>

          <div className="rounded-xl bg-indigo-50/70 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-indigo-700">
                {event.availableSeats}
              </span>
              <span className="text-sm font-medium text-slate-600">
                of {event.totalSeats} seats left
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-indigo-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isSoldOut ? 'bg-rose-500' : 'bg-indigo-600'
                }`}
                style={{ width: `${occupancyPercent}%` }}
              />
            </div>
          </div>

          {bookingSuccess && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
              <p className="font-semibold">{bookingSuccess}</p>
              <Link
                to="/my-bookings"
                className="mt-1 inline-block font-semibold text-emerald-700 underline hover:text-emerald-900"
              >
                View in My Bookings &rarr;
              </Link>
            </div>
          )}

          {bookingError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
              {bookingError}
            </div>
          )}

          <button
            type="button"
            disabled={isSoldOut || bookingLoading || Boolean(bookingSuccess)}
            onClick={handleBookEvent}
            className={`w-full rounded-xl px-4 py-3 text-sm font-semibold shadow-sm transition-colors ${
              isSoldOut
                ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                : bookingSuccess
                  ? 'cursor-default bg-emerald-600 text-white'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60'
            }`}
          >
            {isSoldOut
              ? 'Housefull'
              : bookingLoading
                ? 'Booking Seat...'
                : bookingSuccess
                  ? 'Booked'
                  : isAuthenticated
                    ? 'Book Event'
                    : 'Sign In to Book'}
          </button>

          {!isAuthenticated && !isSoldOut && (
            <p className="text-center text-xs text-slate-500">
              You will be redirected to login before reserving your seat.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
