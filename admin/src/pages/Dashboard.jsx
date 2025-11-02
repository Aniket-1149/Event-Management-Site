import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { toast } from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalBookings: 0,
    totalUsers: 0,
    totalRevenue: 0,
    recentEvents: [],
    recentBookings: [],
    upcomingEvents: [],
    eventsByStatus: {
      upcoming: 0,
      ongoing: 0,
      completed: 0,
      cancelled: 0,
    },
    bookingsByStatus: {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
    },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const { data } = await api.get('/admin/dashboard/stats');
      setStats(data);
    } catch (error) {
      console.error('[Dashboard] fetch error', error);
      toast.error(error.response?.data?.message || 'Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="stat-card">
          <div className="text-lg font-medium text-gray-500">Total Events</div>
          <div className="mt-2 text-3xl font-bold text-gray-900">
            {stats.totalEvents}
          </div>
        </div>
        <div className="stat-card">
          <div className="text-lg font-medium text-gray-500">Total Bookings</div>
          <div className="mt-2 text-3xl font-bold text-gray-900">
            {stats.totalBookings}
          </div>
        </div>
        <div className="stat-card">
          <div className="text-lg font-medium text-gray-500">Total Users</div>
          <div className="mt-2 text-3xl font-bold text-gray-900">
            {stats.totalUsers}
          </div>
        </div>
        <div className="stat-card">
          <div className="text-lg font-medium text-gray-500">Total Revenue</div>
          <div className="mt-2 text-3xl font-bold text-gray-900">
            ${stats.totalRevenue.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Event Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="card-title">Event Status Distribution</h3>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span>Upcoming</span>
              <span className="font-bold">{stats.eventsByStatus.upcoming}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span>Ongoing</span>
              <span className="font-bold">{stats.eventsByStatus.ongoing}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <span>Completed</span>
              <span className="font-bold">{stats.eventsByStatus.completed}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <span>Cancelled</span>
              <span className="font-bold">{stats.eventsByStatus.cancelled}</span>
            </div>
          </div>
        </div>

        {/* Booking Status */}
        <div className="card">
          <h3 className="card-title">Booking Status Distribution</h3>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <span>Pending</span>
              <span className="font-bold">{stats.bookingsByStatus.pending}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span>Confirmed</span>
              <span className="font-bold">{stats.bookingsByStatus.confirmed}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <span>Cancelled</span>
              <span className="font-bold">{stats.bookingsByStatus.cancelled}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Events */}
        <div className="card">
          <h3 className="card-title">Recent Events</h3>
          <div className="space-y-4 mt-4">
            {stats.recentEvents.map((event) => (
              <div
                key={event._id}
                className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm"
              >
                <div>
                  <div className="font-medium">{event.name}</div>
                  <div className="text-sm text-gray-500">
                    {new Date(event.date).toLocaleDateString()}
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    event.status === 'upcoming'
                      ? 'bg-blue-100 text-blue-800'
                      : event.status === 'ongoing'
                      ? 'bg-green-100 text-green-800'
                      : event.status === 'completed'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="card">
          <h3 className="card-title">Recent Bookings</h3>
          <div className="space-y-4 mt-4">
            {stats.recentBookings.map((booking) => (
              <div
                key={booking._id}
                className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm"
              >
                <div>
                  <div className="font-medium">{booking.event.name}</div>
                  <div className="text-sm text-gray-500">
                    by {booking.user.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">
                    ${booking.totalAmount.toFixed(2)}
                  </div>
                  <div
                    className={`text-xs font-medium ${
                      booking.status === 'confirmed'
                        ? 'text-green-600'
                        : booking.status === 'cancelled'
                        ? 'text-red-600'
                        : 'text-yellow-600'
                    }`}
                  >
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;