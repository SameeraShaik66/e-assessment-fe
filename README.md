# E-Assessment Frontend

A modern Angular application for online assessments and evaluations, built with SCSS styling and routing.

## Features

- ✨ Angular 19 with standalone components
- 🎨 SCSS styling
- 🚀 Routing configured with landing page
- 📱 Responsive design
- ⚡ Hot Module Replacement (HMR) enabled

## Project Structure

```
e-assessment-fe/
├── src/
│   ├── app/
│   │   ├── landing/              # Landing page component
│   │   │   ├── landing.component.ts
│   │   │   ├── landing.component.html
│   │   │   └── landing.component.scss
│   │   ├── app.component.ts      # Root component
│   │   ├── app.component.html
│   │   ├── app.component.scss
│   │   ├── app.config.ts         # Application configuration
│   │   └── app.routes.ts         # Route definitions
│   ├── environments/             # Environment configurations
│   ├── index.html                # Main HTML file
│   ├── main.ts                   # Application entry point
│   └── styles.scss               # Global styles
├── public/                       # Static assets
├── angular.json                  # Angular CLI configuration
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript configuration
└── karma.conf.js                 # Test configuration
```

## Prerequisites

- Node.js (v18 or higher recommended)
- npm (v9 or higher)
- Angular CLI (v19)

## Installation

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

## Development Server

Start the development server:

```bash
npm start
```

Navigate to `http://localhost:4200/`. The application will automatically reload when you make changes to source files.

## Build

Build the project for production:

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Running Tests

Execute unit tests via Karma:

```bash
npm test
```

## Routes

- `/` - Landing page (default route)
- All other routes redirect to the landing page

## Styling

The application uses SCSS for styling:
- Global styles: `src/styles.scss`
- Component-specific styles: Each component has its own `.scss` file

## Technology Stack

- **Framework**: Angular 19
- **Language**: TypeScript 5.6
- **Styling**: SCSS
- **Routing**: Angular Router
- **State Management**: Standalone components with signals
- **Build Tool**: Angular CLI with esbuild

## Development

### Adding New Components

```bash
ng generate component component-name
```

### Adding New Routes

Add routes to `src/app/app.routes.ts`:

```typescript
export const routes: Routes = [
  { path: 'new-route', component: NewComponent },
  // ... other routes
];
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

This project is proprietary and confidential.
