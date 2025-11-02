import React from 'react';

const EventCard = ({ event, onBookTicket }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-6">
        <h3 className="text-xl font-semibold text-gray-900">{event.name}</h3>
        <p className="mt-2 text-gray-600">{event.description}</p>
        <div className="mt-4">
          <p className="text-sm text-gray-500">
            <span className="font-medium">Venue:</span> {event.venue}
          </p>
          <p className="text-sm text-gray-500">
            <span className="font-medium">Date:</span>{' '}
            {new Date(event.date).toLocaleDateString()}
          </p>
        </div>
        <div className="mt-4 space-y-2">
          {event.ticketCategories.map((category) => (
            <div
              key={category.name}
              className="flex justify-between items-center"
            >
              <div>
                <span className="font-medium">{category.name}</span>
                <span className="ml-2 text-gray-500">₹{category.price}</span>
              </div>
              <div className="text-sm text-gray-500">
                {category.remaining} available
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={() => onBookTicket(event)}
          className="mt-6 w-full btn-primary"
          disabled={event.ticketCategories.every((cat) => cat.remaining === 0)}
        >
          {event.ticketCategories.every((cat) => cat.remaining === 0)
            ? 'Sold Out'
            : 'Book Tickets'}
        </button>
      </div>
    </div>
  );
};

export default EventCard;