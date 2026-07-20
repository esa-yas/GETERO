# Getero Mobile

Flutter client for the Getero Enterprise Operating System.

## Modules

- Authentication & org context
- Dashboard KPIs
- CRM, HR, Projects, Learning
- AI Assistant
- Analytics

## Run

```bash
flutter pub get
flutter run \
  --dart-define=API_BASE_URL=http://localhost:4000 \
  --dart-define=AI_BASE_URL=http://localhost:8000
```

Requires Flutter 3.24+.
