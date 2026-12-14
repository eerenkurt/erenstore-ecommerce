FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# önce yalnızca proje dosyaları: kod değişince paketler yeniden indirilmez
COPY Entities/*.csproj Entities/
COPY Application/*.csproj Application/
COPY Infrastructure/*.csproj Infrastructure/
COPY WebAPI/*.csproj WebAPI/
RUN dotnet restore WebAPI/WebAPI.csproj

COPY . .
RUN dotnet publish WebAPI/WebAPI.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
USER app
EXPOSE 8080
ENTRYPOINT ["dotnet", "WebAPI.dll"]
