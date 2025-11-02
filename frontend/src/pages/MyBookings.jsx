import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { QRCodeCanvas } from 'qrcode.react'; // ✅ Correct import for v4+

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load bookings');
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

  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Bookings</h2>

      <div className="space-y-6">
        {bookings.map((booking) => (
          <div
            key={booking._id}
            className="bg-white shadow rounded-lg overflow-hidden"
          >
            <div className="p-6 flex justify-between items-start">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  {booking.event.name}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {new Date(booking.event.date).toLocaleDateString()}
                </p>
                <p className="mt-2 text-sm text-gray-600">{booking.event.venue}</p>

                <div className="mt-2 space-y-1">
                  <p className="text-sm">
                    <span className="font-medium">Category:</span>{' '}
                    {booking.ticketCategory}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Quantity:</span>{' '}
                    {booking.quantity}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Total Amount:</span> ₹
                    {booking.totalAmount}
                  </p>
                </div>

                <div className="mt-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      booking.paymentStatus === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {booking.paymentStatus}
                  </span>
                </div>
              </div>

              {booking.paymentStatus === 'completed' && booking.qrCode && (
                <div className="ml-6">
                  <QRCodeCanvas value={booking.qrCode} size={128} /> {/* ✅ Fixed */}
                </div>
              )}
            </div>
          </div>
        ))}

        {bookings.length === 0 && (
          <p className="text-center text-gray-500 py-10">No bookings found</p>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
