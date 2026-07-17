using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TravelManagementAPI.Migrations
{
    /// <inheritdoc />
    public partial class UpdateTravelRequestTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "UserId",
                table: "TravelRequests",
                newName: "EmployeeId");

            migrationBuilder.AddColumn<string>(
                name: "CreatorRole",
                table: "TravelRequests",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "EmployeeName",
                table: "TravelRequests",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "FinanceComment",
                table: "TravelRequests",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ManagerComment",
                table: "TravelRequests",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Source",
                table: "TravelRequests",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CreatorRole",
                table: "TravelRequests");

            migrationBuilder.DropColumn(
                name: "EmployeeName",
                table: "TravelRequests");

            migrationBuilder.DropColumn(
                name: "FinanceComment",
                table: "TravelRequests");

            migrationBuilder.DropColumn(
                name: "ManagerComment",
                table: "TravelRequests");

            migrationBuilder.DropColumn(
                name: "Source",
                table: "TravelRequests");

            migrationBuilder.RenameColumn(
                name: "EmployeeId",
                table: "TravelRequests",
                newName: "UserId");
        }
    }
}
