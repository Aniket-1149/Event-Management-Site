import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { toast } from 'react-hot-toast';

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    venue: '',
    date: '',
    capacity: '',
    ticketCategories: [],
    status: 'upcoming',
  });

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setFormData({
        ...data,
        date: new Date(data.date).toISOString().slice(0, 16),
      });
    } catch (error) {
      toast.error('Failed to load event');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/events/${id}`, {
        ...formData,
        capacity: parseInt(formData.capacity),
        ticketCategories: formData.ticketCategories.map((cat) => ({
          ...cat,
          price: parseFloat(cat.price),
          quantity: parseInt(cat.quantity),
        })),
      });
      toast.success('Event updated successfully');
      navigate('/events');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update event');
    }
  };

  const handleCategoryChange = (index, field, value) => {
    const newCategories = [...formData.ticketCategories];
    newCategories[index] = { ...newCategories[index], [field]: value };
    setFormData({ ...formData, ticketCategories: newCategories });
  };

  const addCategory = () => {
    setFormData({
      ...formData,
      ticketCategories: [
        ...formData.ticketCategories,
        { name: '', price: '', quantity: '', remaining: 0 },
      ],
    });
  };

  const removeCategory = (index) => {
    const newCategories = formData.ticketCategories.filter((_, i) => i !== index);
    setFormData({ ...formData, ticketCategories: newCategories });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Event</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Form fields are same as AddEvent component */}
        {/* Event Name */}
        <div>
          <label htmlFor="name" className="form-label">Event Name</label>
          <input
            type="text"
            id="name"
            className="input-field"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="form-label">Description</label>
          <textarea
            id="description"
            rows="4"
            className="input-field"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
          />
        </div>

        {/* Venue */}
        <div>
          <label htmlFor="venue" className="form-label">Venue</label>
          <input
            type="text"
            id="venue"
            className="input-field"
            value={formData.venue}
            onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            required
          />
        </div>

        {/* Date and Time */}
        <div>
          <label htmlFor="date" className="form-label">Date and Time</label>
          <input
            type="datetime-local"
            id="date"
            className="input-field"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status" className="form-label">Status</label>
          <select
            id="status"
            className="input-field"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="upcoming">Upcoming</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Total Capacity */}
        <div>
          <label htmlFor="capacity" className="form-label">Total Capacity</label>
          <input
            type="number"
            id="capacity"
            min="1"
            className="input-field"
            value={formData.capacity}
            onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
            required
          />
        </div>

        {/* Ticket Categories */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <label className="form-label mb-0">Ticket Categories</label>
            <button
              type="button"
              onClick={addCategory}
              className="btn-secondary text-sm"
            >
              Add Category
            </button>
          </div>
          <div className="space-y-4">
            {formData.ticketCategories.map((category, index) => (
              <div key={index} className="flex gap-4 items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Category Name"
                    className="input-field"
                    value={category.name}
                    onChange={(e) =>
                      handleCategoryChange(index, 'name', e.target.value)
                    }
                    required
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="Price"
                    min="0"
                    step="0.01"
                    className="input-field"
                    value={category.price}
                    onChange={(e) =>
                      handleCategoryChange(index, 'price', e.target.value)
                    }
                    required
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="Quantity"
                    min="1"
                    className="input-field"
                    value={category.quantity}
                    onChange={(e) =>
                      handleCategoryChange(index, 'quantity', e.target.value)
                    }
                    required
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="Remaining"
                    className="input-field"
                    value={category.remaining}
                    readOnly
                    disabled
                  />
                </div>
                {formData.ticketCategories.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCategory(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit and Cancel buttons */}
        <div className="flex gap-4">
          <button type="submit" className="flex-1 btn-primary">
            Update Event
          </button>
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="flex-1 btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditEvent;