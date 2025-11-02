import React, { useState } from 'react';
import api from '../api/axiosConfig';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AddEvent = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    venue: '',
    date: '',
    capacity: '',
    ticketCategories: [{ name: '', price: '', quantity: '' }],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events', {
        ...formData,
        capacity: parseInt(formData.capacity),
        ticketCategories: formData.ticketCategories.map((cat) => ({
          ...cat,
          price: parseFloat(cat.price),
          quantity: parseInt(cat.quantity),
        })),
      });
      toast.success('Event created successfully');
      navigate('/events');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create event');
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
        { name: '', price: '', quantity: '' },
      ],
    });
  };

  const removeCategory = (index) => {
    const newCategories = formData.ticketCategories.filter((_, i) => i !== index);
    setFormData({ ...formData, ticketCategories: newCategories });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Event</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="form-label">
            Event Name
          </label>
          <input
            type="text"
            id="name"
            className="input-field"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="form-label">
            Description
          </label>
          <textarea
            id="description"
            rows="4"
            className="input-field"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            required
          />
        </div>

        <div>
          <label htmlFor="venue" className="form-label">
            Venue
          </label>
          <input
            type="text"
            id="venue"
            className="input-field"
            value={formData.venue}
            onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            required
          />
        </div>

        <div>
          <label htmlFor="date" className="form-label">
            Date and Time
          </label>
          <input
            type="datetime-local"
            id="date"
            className="input-field"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
        </div>

        <div>
          <label htmlFor="capacity" className="form-label">
            Total Capacity
          </label>
          <input
            type="number"
            id="capacity"
            min="1"
            className="input-field"
            value={formData.capacity}
            onChange={(e) =>
              setFormData({ ...formData, capacity: e.target.value })
            }
            required
          />
        </div>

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

        <div className="flex gap-4">
          <button type="submit" className="flex-1 btn-primary">
            Create Event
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

export default AddEvent;