using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TravelManagementAPI.Migrations
{
    /// <inheritdoc />
    public partial class FixItineraryRelationship : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Time",
                table: "Itineraries");

            migrationBuilder.CreateIndex(
                name: "IX_Itineraries_TravelRequestId",
                table: "Itineraries",
                column: "TravelRequestId");

            migrationBuilder.AddForeignKey(
                name: "FK_Itineraries_TravelRequests_TravelRequestId",
                table: "Itineraries",
                column: "TravelRequestId",
                principalTable: "TravelRequests",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Itineraries_TravelRequests_TravelRequestId",
                table: "Itineraries");

            migrationBuilder.DropIndex(
                name: "IX_Itineraries_TravelRequestId",
                table: "Itineraries");

            migrationBuilder.AddColumn<string>(
                name: "Time",
                table: "Itineraries",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }
    }
}
