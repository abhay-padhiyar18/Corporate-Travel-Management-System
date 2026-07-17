using TravelManagementAPI.DTOs.Itinerary;
using TravelManagementAPI.Models;

namespace TravelManagementAPI.Interfaces
{
    public interface IItineraryService
    {
        Task<List<Itinerary>> GetAllAsync();

        Task<Itinerary?> GetByIdAsync(int id);

        Task<List<Itinerary>> GetByRequestIdAsync(int requestId);

        Task<Itinerary> CreateAsync(ItineraryCreateDTO dto);

        Task<Itinerary?> UpdateAsync(
            int id,
            ItineraryUpdateDTO dto);

        Task<bool> DeleteAsync(int id);
    }

}