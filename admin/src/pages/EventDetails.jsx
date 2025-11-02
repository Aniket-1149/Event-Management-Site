import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { toast } from 'react-hot-toast';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data);
    } catch (error) {
      toast.error('Failed to load event details');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await api.put(`/events/${id}/status`, { status: newStatus });
      setEvent({ ...event, status: newStatus });
      toast.success('Event status updated successfully');
    } catch (error) {
      toast.error('Failed to update event status');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await api.delete(`/events/${id}`);
        toast.success('Event deleted successfully');
        navigate('/events');
      } catch (error) {
        toast.error('Failed to delete event');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!event) {
    return <div>Event not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Event Details</h2>
        <div className="flex gap-4">
          <button
            onClick={() => navigate(`/events/edit/${id}`)}
            className="btn-primary"
          >
            Edit Event
          </button>
          <button onClick={handleDelete} className="btn-danger">
            Delete Event
          </button>
          <button
            onClick={() => navigate('/events')}
            className="btn-secondary"
          >
            Back to Events
          </button>
        </div>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {/* Event Status Banner */}
        <div
          className={`px-6 py-4 ${
            event.status === 'upcoming'
              ? 'bg-blue-100'
              : event.status === 'ongoing'
              ? 'bg-green-100'
              : event.status === 'completed'
              ? 'bg-purple-100'
              : 'bg-red-100'
          }`}
        >
          <div className="flex justify-between items-center">
            <div>
              <span className="font-medium">Status: </span>
              <span
                className={
                  event.status === 'upcoming'
                    ? 'text-blue-800'
                    : event.status === 'ongoing'
                    ? 'text-green-800'
                    : event.status === 'completed'
                    ? 'text-purple-800'
                    : 'text-red-800'
                }
              >
                {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
              </span>
            </div>
            <div className="flex gap-2">
              {event.status !== 'ongoing' && (
                <button
                  onClick={() => handleStatusUpdate('ongoing')}
                  className="btn-success text-sm"
                >
                  Mark as Ongoing
                </button>
              )}
              {event.status !== 'completed' && (
                <button
                  onClick={() => handleStatusUpdate('completed')}
                  className="btn-primary text-sm"
                >
                  Mark as Completed
                </button>
              )}
              {event.status !== 'cancelled' && (
                <button
                  onClick={() => handleStatusUpdate('cancelled')}
                  className="btn-danger text-sm"
                >
                  Cancel Event
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Event Information */}
        <div className="p-6 space-y-6">
          {/* Basic Details */}
          <div className="border-b pb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Basic Details
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-medium text-gray-500">Event Name</div>
                <div className="mt-1">{event.name}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Date & Time</div>
                <div className="mt-1">
                  {new Date(event.date).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Venue</div>
                <div className="mt-1">{event.venue}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">
                  Total Capacity
                </div>
                <div className="mt-1">{event.capacity}</div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="border-b pb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Description
            </h3>
            <p className="text-gray-700 whitespace-pre-line">{event.description}</p>
          </div>

          {/* Ticket Categories */}
          <div className="border-b pb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Ticket Categories
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="table-header">Category</th>
                    <th className="table-header">Price</th>
                    <th className="table-header">Total Quantity</th>
                    <th className="table-header">Remaining</th>
                    <th className="table-header">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {event.ticketCategories.map((category, index) => (
                    <tr key={index}>
                      <td className="table-cell">{category.name}</td>
                      <td className="table-cell">${category.price.toFixed(2)}</td>
                      <td className="table-cell text-center">{category.quantity}</td>
                      <td className="table-cell text-center">
                        {category.remaining}
                      </td>
                      <td className="table-cell">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            category.remaining === 0
                              ? 'bg-red-100 text-red-800'
                              : category.remaining < category.quantity * 0.2
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {category.remaining === 0
                            ? 'Sold Out'
                            : category.remaining < category.quantity * 0.2
                            ? 'Low Stock'
                            : 'Available'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sales Statistics */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Sales Statistics
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="stat-card">
                <div className="text-sm font-medium text-gray-500">
                  Total Tickets Sold
                </div>
                <div className="mt-1 text-2xl font-semibold text-gray-900">
                  {event.ticketCategories.reduce(
                    (acc, cat) => acc + (cat.quantity - cat.remaining),
                    0
                  )}
                </div>
              </div>
              <div className="stat-card">
                <div className="text-sm font-medium text-gray-500">
                  Total Revenue
                </div>
                <div className="mt-1 text-2xl font-semibold text-gray-900">
                  $
                  {event.ticketCategories
                    .reduce(
                      (acc, cat) =>
                        acc + cat.price * (cat.quantity - cat.remaining),
                      0
                    )
                    .toFixed(2)}
                </div>
              </div>
              <div className="stat-card">
                <div className="text-sm font-medium text-gray-500">
                  Occupancy Rate
                </div>
                <div className="mt-1 text-2xl font-semibold text-gray-900">
                  {(
                    (event.ticketCategories.reduce(
                      (acc, cat) => acc + (cat.quantity - cat.remaining),
                      0
                    ) /
                      event.capacity) *
                    100
                  ).toFixed(1)}
                  %
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;