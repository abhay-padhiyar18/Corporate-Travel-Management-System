using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TravelManagementAPI.Migrations
{
    /// <inheritdoc />
    public partial class FixItineraryForeignKey : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Notes",
                table: "Itineraries",
                newName: "Source");

            migrationBuilder.RenameColumn(
                name: "Location",
                table: "Itineraries",
                newName: "Mode");

            migrationBuilder.RenameColumn(
                name: "Activity",
                table: "Itineraries",
                newName: "HotelName");

            migrationBuilder.AlterColumn<int>(
                name: "TravelRequestId",
                table: "Itineraries",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<DateTime>(
                name: "CheckIn",
                table: "Itineraries",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "CheckOut",
                table: "Itineraries",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<string>(
                name: "Destination",
                table: "Itineraries",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CheckIn",
                table: "Itineraries");

            migrationBuilder.DropColumn(
                name: "CheckOut",
                table: "Itineraries");

            migrationBuilder.DropColumn(
                name: "Destination",
                table: "Itineraries");

            migrationBuilder.RenameColumn(
                name: "Source",
                table: "Itineraries",
                newName: "Notes");

            migrationBuilder.RenameColumn(
                name: "Mode",
                table: "Itineraries",
                newName: "Location");

            migrationBuilder.RenameColumn(
                name: "HotelName",
                table: "Itineraries",
                newName: "Activity");

            migrationBuilder.AlterColumn<int>(
                name: "TravelRequestId",
                table: "Itineraries",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);
        }
    }
}
