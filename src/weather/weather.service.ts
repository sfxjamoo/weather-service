import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { CacheEntry } from 'src/models/cache.model';

@Injectable()
export class WeatherService {
  private readonly cacheData = new Map<string, CacheEntry>();
  private readonly timeToLive = 10 * 60 * 1000;

  constructor(private readonly configService: ConfigService) {}

  async getWeather(city: string) {
    const key = city.toLowerCase();
    const cachedWeatherData = this.cacheData.get(key);

    if (
      cachedWeatherData &&
      Date.now() - cachedWeatherData.timestamp < this.timeToLive
    ) {
      return {
        ...cachedWeatherData.data,
        source: 'cache',
        cachedAt: new Date(cachedWeatherData.timestamp).toISOString(),
      };
    }

    try {
      const baseUrl = this.configService.get<string>('WEATHER_BASE_URL');
      const apiKey = this.configService.get<string>('WEATHER_API_KEY');

      if (!baseUrl || !apiKey) {
        throw new BadRequestException(
          'Invalid paramaters, please ensure your parameters are correct',
        );
      }

      const weatherUrl = `${baseUrl}/weather?q=${city}&appid=${apiKey}&units=metric`;
      const response = await fetch(weatherUrl);

      if (response.status === 404) {
        throw new NotFoundException(
          "City not found, please ensure you're entering a valid city and try again.",
        );
      }

      if (response.status === 503) {
        throw new ServiceUnavailableException(
          'API is currently unavailable. Please try again later',
        );
      }

      if (!response.ok) {
        throw new NotFoundException('Error fetching weather');
      }

      const weatherApiData = await response.json();

      const data = {
        city: weatherApiData.name,
        temperature: weatherApiData.main.temp,
        condition: weatherApiData.weather[0].description,
      };

      this.cacheData.set(key, {
        data,
        timestamp: Date.now(),
      });

      return {
        ...data,
        source: 'api',
        cachedAt: new Date().toISOString(),
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }
      throw new ServiceUnavailableException('Weather service is unavailable');
    }
  }
}
