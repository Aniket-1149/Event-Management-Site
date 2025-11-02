import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { toast } from 'react-hot-toast';

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [userBookings, setUserBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  const fetchUserDetails = async () => {
    try {
      const [userResponse, bookingsResponse] = await Promise.all([
        api.get(`/users/${id}`),
        api.get(`/users/${id}/bookings`),
      ]);
      setUser(userResponse.data);
      setUserBookings(bookingsResponse.data);
    } catch (error) {
      toast.error('Failed to load user details');
      navigate('/users');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await api.put(`/users/${id}/status`, { status: newStatus });
      setUser({ ...user, status: newStatus });
      toast.success('User status updated successfully');
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return <div>User not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">User Details</h2>
        <div className="flex gap-4">
          {user.status === 'active' ? (
            <button
              onClick={() => handleStatusUpdate('blocked')}
              className="btn-danger"
            >
              Block User
            </button>
          ) : (
            <button
              onClick={() => handleStatusUpdate('active')}
              className="btn-success"
            >
              Activate User
            </button>
          )}
          <button
            onClick={() => navigate('/users')}
            className="btn-secondary"
          >
            Back to Users
          </button>
        </div>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {/* User Status Banner */}
        <div
          className={`px-6 py-4 ${
            user.status === 'active'
              ? 'bg-green-100'
              : user.status === 'blocked'
              ? 'bg-red-100'
              : 'bg-yellow-100'
          }`}
        >
          <div className="flex items-center">
            <span className="font-medium">Status: </span>
            <span
              className={`ml-2 ${
                user.status === 'active'
                  ? 'text-green-800'
                  : user.status === 'blocked'
                  ? 'text-red-800'
                  : 'text-yellow-800'
              }`}
            >
              {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
            </span>
          </div>
        </div>

        {/* User Information */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="border-b pb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Basic Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-medium text-gray-500">Name</div>
                <div className="mt-1">{user.name}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Email</div>
                <div className="mt-1">{user.email}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Phone</div>
                <div className="mt-1">{user.phone || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">
                  Member Since
                </div>
                <div className="mt-1">
                  {new Date(user.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="border-b pb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              User Statistics
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="stat-card">
                <div className="text-sm font-medium text-gray-500">
                  Total Bookings
                </div>
                <div className="mt-1 text-2xl font-semibold text-gray-900">
                  {userBookings.length}
                </div>
              </div>
              <div className="stat-card">
                <div className="text-sm font-medium text-gray-500">
                  Total Spent
                </div>
                <div className="mt-1 text-2xl font-semibold text-gray-900">
                  $
                  {userBookings
                    .reduce((acc, booking) => acc + booking.totalAmount, 0)
                    .toFixed(2)}
                </div>
              </div>
              <div className="stat-card">
                <div className="text-sm font-medium text-gray-500">
                  Active Bookings
                </div>
                <div className="mt-1 text-2xl font-semibold text-gray-900">
                  {
                    userBookings.filter(
                      (booking) => booking.status === 'confirmed'
                    ).length
                  }
                </div>
              </div>
            </div>
          </div>

          {/* Booking History */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Booking History
            </h3>
            {userBookings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="table-header">Event</th>
                      <th className="table-header">Date</th>
                      <th className="table-header">Amount</th>
                      <th className="table-header">Status</th>
                      <th className="table-header">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {userBookings.map((booking) => (
                      <tr key={booking._id}>
                        <td className="table-cell">{booking.event.name}</td>
                        <td className="table-cell">
                          {new Date(booking.createdAt).toLocaleDateString()}
                        </td>
                        <td className="table-cell">
                          ${booking.totalAmount.toFixed(2)}
                        </td>
                        <td className="table-cell">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              booking.status === 'confirmed'
                                ? 'bg-green-100 text-green-800'
                                : booking.status === 'cancelled'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {booking.status.charAt(0).toUpperCase() +
                              booking.status.slice(1)}
                          </span>
                        </td>
                        <td className="table-cell">
                          <button
                            onClick={() => navigate(`/bookings/${booking._id}`)}
                            className="btn-secondary text-xs"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500">
                No bookings found
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetails;