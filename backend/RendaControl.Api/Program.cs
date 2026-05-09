using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using RendaControl.Api;

var builder = WebApplication.CreateBuilder(args);

var conexao =
    builder.Configuration.GetConnectionString("DefaultConnection")
    ?? Environment.GetEnvironmentVariable("DATABASE_URL")
    ?? throw new InvalidOperationException("Configura ConnectionStrings:DefaultConnection no appsettings");

builder.Services.AddDbContext<BancoDados>(opcoes => opcoes.UseNpgsql(conexao));

builder.Services.AddControllers().AddJsonOptions(o =>
{
    o.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
});

builder.Services.AddSwaggerGen();
builder.Services.AddCors(opt =>
{
    opt.AddPolicy("front", p =>
        p.WithOrigins(
                "http://localhost:3000",
                "http://localhost:3001",
                "http://127.0.0.1:5500",
                "http://localhost:5500",
                "http://127.0.0.1:8080",
                "http://localhost:8080")
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<BancoDados>();
    await db.Database.EnsureCreatedAsync();
}

app.UseCors("front");
app.MapControllers();
app.Run();
