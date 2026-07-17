using Microsoft.EntityFrameworkCore;
using TravelManagementAPI.Data;
using TravelManagementAPI.DTOs.Itinerary;
using TravelManagementAPI.Interfaces;
using TravelManagementAPI.Models;

namespace TravelManagementAPI.Services
{
    public class ItineraryService : IItineraryService
    {
        private readonly ApplicationDbContext _context;

        public ItineraryService(
            ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<Itinerary>> GetAllAsync()
        {
            return await _context.Itineraries
                .ToListAsync();
        }

        public async Task<Itinerary?> GetByIdAsync(int id)
        {
            return await _context.Itineraries
                .FindAsync(id);
        }

        public async Task<List<Itinerary>> GetByRequestIdAsync(int requestId)
        {
            return await _context.Itineraries
                .Where(x => x.TravelRequestId == requestId)
                .ToListAsync();
        }

        public async Task<Itinerary> CreateAsync(
            ItineraryCreateDTO dto)
        {
            var itinerary = new Itinerary
            {

                Date = dto.Date,
                Mode = dto.Mode,
                Source = dto.Source,
                Destination = dto.Destination,
                HotelName = dto.HotelName,
                CheckIn = dto.CheckIn,
                CheckOut = dto.CheckOut,
                TravelRequestId = dto.TravelRequestId,


                Activity = dto.Activity,

                //HotelName = dto.HotelName,
                //CheckIn = dto.CheckIn,
                //CheckOut = dto.CheckOut
            };

            _context.Itineraries.Add(itinerary);

            await _context.SaveChangesAsync();

            return itinerary;
        }

        public async Task<Itinerary?> UpdateAsync(
            int id,
            ItineraryUpdateDTO dto)
        {
            var data = await _context.Itineraries
                .FindAsync(id);

            if (data == null)
                return null;

            data.Date = dto.Date;
            data.Mode = dto.Mode;
            data.Source = dto.Source;
            data.Destination = dto.Destination;
            data.HotelName = dto.HotelName;
            data.CheckIn = dto.CheckIn;
            data.CheckOut = dto.CheckOut;
            data.Activity = dto.Activity;

            await _context.SaveChangesAsync();

            return data;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var data = await _context.Itineraries
                .FindAsync(id);

            if (data == null)
                return false;

            _context.Itineraries.Remove(data);

            await _context.SaveChangesAsync();

            return true;
        }
    }
}