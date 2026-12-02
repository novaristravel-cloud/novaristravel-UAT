# Java (Spring Boot) REST contract

Angular 19 calls these endpoints via `TravelApiService` (proxied to `http://localhost:8080` in dev).

| Method | Path | Response |
|--------|------|----------|
| GET | `/api/hero` | `{ "image": "...", "alt": "..." }` |
| GET | `/api/categories` | `Category[]` |
| GET | `/api/destinations` | `Destination[]` |
| GET | `/api/trips` | `Trip[]` |
| GET | `/api/value-props` | `ValueProp[]` |
| GET | `/api/inspirations` | `Inspiration[]` |
| GET | `/api/testimonials` | `Testimonial[]` |
| POST | `/api/search` | `{ "message"?: string, "items"?: Trip[] }` body: `TripSearchRequest` |

Types live in `src/app/shared/models/travel.models.ts`.

## Spring CORS (if not using the dev proxy)

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
  @Override
  public void addCorsMappings(CorsRegistry registry) {
    registry.addMapping("/api/**")
        .allowedOrigins("http://localhost:4200")
        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS");
  }
}
```

## Example controller sketch

```java
@RestController
@RequestMapping("/api")
public class TravelController {
  @GetMapping("/categories")
  public List<CategoryDto> categories() { /* ... */ }
}
```

When the API is offline, the UI falls back to static content in `src/app/shared/data.ts`.