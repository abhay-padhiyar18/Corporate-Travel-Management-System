using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using TravelManagementAPI.Models;


namespace TravelManagementAPI.Services
{
    public class TokenService
    {
        private readonly IConfiguration _configuration;
        public TokenService(IConfiguration configuration)
        {
            _configuration = configuration;
        }
        public string GenerateToken(User  user)
        {
            var claims = new[]
                   {
                        new Claim(
                                 "UserId",
                                  user.Id.ToString()
                        ),

                        new Claim(
                            ClaimTypes.Email,
                            user.Email
                        ),

                       new Claim(
                           ClaimTypes.Role,
                           user.Role
                       )
            };
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));

            //var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration[key: "Jwt:Key"]));

            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(1),
                signingCredentials: creds
            );
            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
