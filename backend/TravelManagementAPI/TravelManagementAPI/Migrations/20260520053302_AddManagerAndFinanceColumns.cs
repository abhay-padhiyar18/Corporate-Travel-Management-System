using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TravelManagementAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddManagerAndFinanceColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BillName",
                table: "Expenses");

            migrationBuilder.DropColumn(
                name: "BillUrl",
                table: "Expenses");

            migrationBuilder.AddColumn<int>(
                name: "FinanceId",
                table: "TravelRequests",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ManagerId",
                table: "TravelRequests",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "BillPath",
                table: "Expenses",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "FileName",
                table: "Expenses",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<long>(
                name: "FileSize",
                table: "Expenses",
                type: "bigint",
                nullable: false,
                defaultValue: 0L);

            migrationBuilder.CreateIndex(
                name: "IX_TravelRequests_EmployeeId",
                table: "TravelRequests",
                column: "EmployeeId");

            migrationBuilder.CreateIndex(
                name: "IX_TravelRequests_FinanceId",
                table: "TravelRequests",
                column: "FinanceId");

            migrationBuilder.CreateIndex(
                name: "IX_TravelRequests_ManagerId",
                table: "TravelRequests",
                column: "ManagerId");

            migrationBuilder.AddForeignKey(
                name: "FK_TravelRequests_Users_EmployeeId",
                table: "TravelRequests",
                column: "EmployeeId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_TravelRequests_Users_FinanceId",
                table: "TravelRequests",
                column: "FinanceId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_TravelRequests_Users_ManagerId",
                table: "TravelRequests",
                column: "ManagerId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TravelRequests_Users_EmployeeId",
                table: "TravelRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_TravelRequests_Users_FinanceId",
                table: "TravelRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_TravelRequests_Users_ManagerId",
                table: "TravelRequests");

            migrationBuilder.DropIndex(
                name: "IX_TravelRequests_EmployeeId",
                table: "TravelRequests");

            migrationBuilder.DropIndex(
                name: "IX_TravelRequests_FinanceId",
                table: "TravelRequests");

            migrationBuilder.DropIndex(
                name: "IX_TravelRequests_ManagerId",
                table: "TravelRequests");

            migrationBuilder.DropColumn(
                name: "FinanceId",
                table: "TravelRequests");

            migrationBuilder.DropColumn(
                name: "ManagerId",
                table: "TravelRequests");

            migrationBuilder.DropColumn(
                name: "BillPath",
                table: "Expenses");

            migrationBuilder.DropColumn(
                name: "FileName",
                table: "Expenses");

            migrationBuilder.DropColumn(
                name: "FileSize",
                table: "Expenses");

            migrationBuilder.AddColumn<string>(
                name: "BillName",
                table: "Expenses",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "BillUrl",
                table: "Expenses",
                type: "nvarchar(max)",
                nullable: true);
        }
    }
}
