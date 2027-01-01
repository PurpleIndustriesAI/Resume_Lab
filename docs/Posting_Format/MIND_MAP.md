# Posting format decision map

```mermaid
flowchart TD
 A[Exact posting evidence] --> B{Format specified}
 B -->|No| C[Hold format claim]
 B -->|Yes| D[Select format and preference]
 D --> E[Save private job record]
 E --> F{Current text review}
 F -->|Incomplete| G[Review again]
 F -->|Current| H[Choose supported preparation route]
 H --> I[Check actual file or manual destination]
 I --> J[Record exact verified evidence]
```

See [format guide](README.md) for the capability boundaries and normal supported alternatives. No automatic submission or hosted service.
