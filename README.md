# Weather Proxy Service Setup

## Get an API Key

- Visit [OpenWeatherMap](https://openweathermap.org/)
- Sign up for a free account
- Generate an API key from your account dashboard

## Configure Environment Variables

Create a .env file in the project root:

- `cp .env.example .env`
- Edit .env and add your API key:

```
WEATHER_API_KEY=your_actual_api_key_here
WEATHER_BASE_URL=https://api.openweathermap.org/data/2.5
```

## Run the Application

```
npm run start:dev
```

## API Usage

Get Weather for a City:

Endpoint: `GET /weather/:city`

Example Request:

```
curl http://localhost:3000/weather/London
```

Success Response (200 OK):

```
{
  "city": "London",
  "temperature": 15.5,
  "condition": "Cloudy",
  "source": "api",
  "cachedAt": "2026-01-06T14:23:00Z"
}
```

The source field indicates that the above request came from the API. If you run this request again (10 minutes span), it fetches the data from cache.

- "api" - Fresh data from OpenWeatherMap
- "cache" - Cached data (less than 10 minutes old)

Error Responses:

404 Not Found - City doesn't exist:

```
{
  "statusCode": 404,
  "message": "City not found, please ensure you're entering a valid city and try again."
}
```

503 Service Unavailable - External API is down:

```
{
  "statusCode": 503,
  "message": "API is currently unavailable. Please try again later"
}
```

Note: For better code readability, all variable/function names were written very descriptively, entailing what it actually does with less need for comments.
