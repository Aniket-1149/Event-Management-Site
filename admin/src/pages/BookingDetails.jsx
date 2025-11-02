import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { toast } from 'react-hot-toast';

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  const fetchBookingDetails = async () => {
    try {
      const { data } = await api.get(`/bookings/${id}`);
      setBooking(data);
    } catch (error) {
      toast.error('Failed to load booking details');
      navigate('/bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await api.put(`/bookings/${id}/status`, { status: newStatus });
      setBooking({ ...booking, status: newStatus });
      toast.success('Booking status updated successfully');
    } catch (error) {
      toast.error('Failed to update booking status');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!booking) {
    return <div>Booking not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
        <button
          onClick={() => navigate('/bookings')}
          className="btn-secondary"
        >
          Back to Bookings
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {/* Booking Status Banner */}
        <div
          className={`px-6 py-4 ${
            booking.status === 'confirmed'
              ? 'bg-green-100'
              : booking.status === 'cancelled'
              ? 'bg-red-100'
              : 'bg-yellow-100'
          }`}
        >
          <div className="flex justify-between items-center">
            <div>
              <span className="font-medium">Status: </span>
              <span
                className={
                  booking.status === 'confirmed'
                    ? 'text-green-800'
                    : booking.status === 'cancelled'
                    ? 'text-red-800'
                    : 'text-yellow-800'
                }
              >
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </span>
            </div>
            {booking.status === 'pending' && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleStatusUpdate('confirmed')}
                  className="btn-success text-sm"
                >
                  Confirm Booking
                </button>
                <button
                  onClick={() => handleStatusUpdate('cancelled')}
                  className="btn-danger text-sm"
                >
                  Cancel Booking
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Booking Information */}
        <div className="p-6 space-y-6">
          {/* Event Details */}
          <div className="border-b pb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Event Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-medium text-gray-500">Event Name</div>
                <div className="mt-1">{booking.event.name}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Event Date</div>
                <div className="mt-1">
                  {new Date(booking.event.date).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Venue</div>
                <div className="mt-1">{booking.event.venue}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Event Status</div>
                <div className="mt-1">
                  {booking.event.status.charAt(0).toUpperCase() +
                    booking.event.status.slice(1)}
                </div>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="border-b pb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Customer Details
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-medium text-gray-500">Name</div>
                <div className="mt-1">{booking.user.name}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Email</div>
                <div className="mt-1">{booking.user.email}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Phone</div>
                <div className="mt-1">{booking.user.phone || 'N/A'}</div>
              </div>
            </div>
          </div>

          {/* Ticket Details */}
          <div className="border-b pb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Ticket Details
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="table-header">Category</th>
                    <th className="table-header">Quantity</th>
                    <th className="table-header">Price per Ticket</th>
                    <th className="table-header">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {booking.tickets.map((ticket, index) => (
                    <tr key={index}>
                      <td className="table-cell">{ticket.category}</td>
                      <td className="table-cell text-center">{ticket.quantity}</td>
                      <td className="table-cell text-center">
                        ${ticket.price.toFixed(2)}
                      </td>
                      <td className="table-cell text-center">
                        ${(ticket.price * ticket.quantity).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-gray-50">
                    <td
                      colSpan="3"
                      className="table-cell text-right font-medium"
                    >
                      Total Amount:
                    </td>
                    <td className="table-cell text-center font-bold">
                      ${booking.totalAmount.toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Payment Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-medium text-gray-500">
                  Payment Status
                </div>
                <div className="mt-1">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      booking.paymentStatus === 'paid'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {booking.paymentStatus.charAt(0).toUpperCase() +
                      booking.paymentStatus.slice(1)}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">
                  Payment Method
                </div>
                <div className="mt-1">
                  {booking.paymentMethod.charAt(0).toUpperCase() +
                    booking.paymentMethod.slice(1)}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">
                  Transaction ID
                </div>
                <div className="mt-1">{booking.transactionId || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">
                  Payment Date
                </div>
                <div className="mt-1">
                  {booking.paymentDate
                    ? new Date(booking.paymentDate).toLocaleString()
                    : 'N/A'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;