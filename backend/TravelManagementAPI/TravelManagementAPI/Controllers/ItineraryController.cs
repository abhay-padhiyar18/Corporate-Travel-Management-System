using Microsoft.AspNetCore.Mvc;
using TravelManagementAPI.Data;
using TravelManagementAPI.DTOs.Travel;
using TravelManagementAPI.Models;
using TravelManagementAPI.Interfaces;
using TravelManagementAPI.DTOs.Itinerary;



namespace TravelManagementAPI.Controllers
{

    [Route("api/[controller]")]
    [ApiController]
    public class ItineraryController : ControllerBase
    {
        private readonly IItineraryService _itineraryService;
        public ItineraryController(IItineraryService itineraryService)
        {
            _itineraryService = itineraryService;
        }
        // 1. POST /api/itinerary
        [HttpPost]
        public async Task<IActionResult> CreateItinerary([FromBody] ItineraryCreateDTO dto)
        {
            var result = await _itineraryService.CreateAsync(dto);
            return Ok(result);
        }
        // 2. PUT /api/itinerary/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateItinerary(int id, [FromBody] ItineraryUpdateDTO dto)
        {
            var result = await _itineraryService.UpdateAsync(id, dto);
            return Ok(result);
        }
        // 3. DELETE /api/itinerary/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteItinerary(int id)
        {
            await _itineraryService.DeleteAsync(id);
            return NoContent(); // HTTP 204
        }
        // 4. GET /api/itinerary/request/{travelRequestId}
        [HttpGet("request/{travelRequestId}")]
        public async Task<IActionResult> GetItinerariesByRequestId(int travelRequestId)
        {
            
            var itineraries = await _itineraryService.GetByRequestIdAsync(travelRequestId);
            return Ok(itineraries);
        }
    }

}
