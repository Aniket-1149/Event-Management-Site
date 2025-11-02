import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

const BookEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState({
    ticketCategory: '',
    quantity: 1,
  });

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data);
      if (data.ticketCategories.length > 0) {
        setBooking(prev => ({
          ...prev,
          ticketCategory: data.ticketCategories[0].name
        }));
      }
    } catch (err) {
      setError('Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data: bookingData } = await api.post('/bookings', {
        eventId: id,
        ...booking
      });

      // Initialize Razorpay
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: bookingData.amount,
        currency: 'INR',
        name: 'EventHub',
        description: `Tickets for ${event.name}`,
        order_id: bookingData.orderId,
        handler: async (response) => {
          try {
            await api.post('/bookings/verify-payment', {
              bookingId: bookingData.bookingId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            });
            navigate('/bookings');
          } catch (err) {
            setError('Payment verification failed');
          }
        },
        prefill: {
          name: event.name,
        },
        theme: {
          color: '#2563eb',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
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

  if (!event) return null;

  const selectedCategory = event.ticketCategories.find(
    cat => cat.name === booking.ticketCategory
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Book Tickets</h2>
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900">{event.name}</h3>
        <p className="mt-2 text-gray-600">{event.description}</p>
        <div className="mt-4 space-y-2">
          <p className="text-sm text-gray-500">
            <span className="font-medium">Venue:</span> {event.venue}
          </p>
          <p className="text-sm text-gray-500">
            <span className="font-medium">Date:</span>{' '}
            {new Date(event.date).toLocaleDateString()}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="ticketCategory" className="form-label">
              Ticket Category
            </label>
            <select
              id="ticketCategory"
              name="ticketCategory"
              value={booking.ticketCategory}
              onChange={(e) =>
                setBooking((prev) => ({
                  ...prev,
                  ticketCategory: e.target.value,
                }))
              }
              className="input-field"
            >
              {event.ticketCategories.map((category) => (
                <option
                  key={category.name}
                  value={category.name}
                  disabled={category.remaining === 0}
                >
                  {category.name} - ₹{category.price} ({category.remaining} available)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="quantity" className="form-label">
              Number of Tickets
            </label>
            <input
              type="number"
              id="quantity"
              name="quantity"
              min="1"
              max={selectedCategory?.remaining || 1}
              value={booking.quantity}
              onChange={(e) =>
                setBooking((prev) => ({
                  ...prev,
                  quantity: parseInt(e.target.value),
                }))
              }
              className="input-field"
            />
          </div>

          <div className="mt-6 bg-gray-50 p-4 rounded-md">
            <h4 className="text-lg font-medium text-gray-900">Order Summary</h4>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between">
                <span>Ticket Price</span>
                <span>₹{selectedCategory?.price || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Quantity</span>
                <span>{booking.quantity}</span>
              </div>
              <div className="flex justify-between font-medium border-t pt-2">
                <span>Total Amount</span>
                <span>₹{(selectedCategory?.price || 0) * booking.quantity}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full btn-primary"
            disabled={!selectedCategory || selectedCategory.remaining === 0}
          >
            Proceed to Payment
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookEvent;