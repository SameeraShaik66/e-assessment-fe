# E-Assessment Platform - Frontend

A modern Angular 20+ application for online assessments and evaluations, built with PrimeNG, PrimeFlex, and custom theming.

# Demo Link
https://e-assessment-fe-vert.vercel.app/home

## 🚀 Features

- ✨ **Angular 20+** with standalone components
- 🎨 **PrimeNG** UI component library
- 💅 **Custom Theme** with design tokens
- 📐 **PrimeFlex** utility-first CSS framework
- 🔐 **Route-based architecture** with public/private separation
- 🎯 **OnPush Change Detection** for optimal performance
- ⚡ **Signals** for reactive state management
- 🌐 **Path Aliases** for clean imports (@shared, @core, @public, @private)
- 📱 **Responsive Design**

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- Angular CLI (v20+)

## 🛠️ Installation

```bash
# Install dependencies
npm install

# Install Angular CLI globally (if not already installed)
npm install -g @angular/cli@20
```

## 🏃 Development Server

```bash
# Start development server
ng serve
# or
npm start

# Application will be available at http://localhost:4200/
```

## 📁 Project Structure

```
e-assessment-fe/
├── src/
│   ├── app/
│   │   ├── core/                    # Core application components
│   │   │   └── components/
│   │   │       └── header/          # Global header component
│   │   ├── private/                 # Private/Authenticated routes
│   │   │   └── components/
│   │   │       ├── home/            # Dashboard home page
│   │   │       ├── start-assessment/
│   │   │       ├── attempt-assessment/
│   │   │       └── end-assessment/
│   │   ├── public/                  # Public routes (no auth required)
│   │   │   └── components/
│   │   ├── shared/                  # Shared components, services, utilities
│   │   │   └── components/
│   │   ├── theme/                   # Custom theme configuration
│   │   │   └── custom-preset.ts     # PrimeNG custom preset
│   │   ├── app.component.ts         # Root component
│   │   ├── app.config.ts            # Application configuration
│   │   └── app.routes.ts            # Route definitions
│   ├── environments/                # Environment configurations
│   ├── index.html                   # Main HTML file
│   ├── main.ts                      # Application entry point
│   ├── styles.scss                  # Global styles
│   └── theme.scss                   # Custom PrimeNG theme overrides
├── public/
│   └── images/                      # Static images and assets
├── angular.json                     # Angular CLI configuration
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript configuration
└── INSTRUCTIONS.md                  # Angular 20+ coding standards
```

## 🎨 Theming

The application uses a custom PrimeNG theme with the following color scheme:

- **Primary Color**: Blue (#3b82f6)
- **Text Colors**: Dark navy (#2c3e50) for headings, gray for secondary text
- **Font Family**: Poppins (400, 500, 600 weights)

### Theme Files

- `src/theme.scss` - CSS overrides for PrimeNG components
- `src/app/theme/custom-preset.ts` - PrimeNG design tokens configuration
- `src/styles.scss` - Global styles and imports

## 🛣️ Routing Structure

### Public Routes
- `/` - Home page

### Private Routes (under `/private`)
- `/private/start-assessment` - Start a new assessment
- `/private/attempt-assessment` - Attempt an assessment
- `/private/end-assessment` - Complete an assessment

## 📝 Coding Guidelines

### Component Structure

Follow Angular 20+ best practices as defined in `INSTRUCTIONS.md`:

1. **Use Standalone Components** (default in CLI)
2. **Do NOT set `standalone: true`** explicitly in decorators
3. **Use `ChangeDetectionStrategy.OnPush`** for all components
4. **Use Signals** for state management
5. **Use Native Control Flow** (`@if`, `@for`, `@switch`) instead of structural directives
6. **Use `inject()`** instead of constructor injection

### Example Component

```typescript
import { ChangeDetectionStrategy, Component, signal, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-example',
  imports: [],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Example {
  private readonly router = inject(Router);
  protected readonly count = signal(0);

  protected increment(): void {
    this.count.update(c => c + 1);
  }
}
```

### Template Example

```html
<div class="flex flex-column align-items-center gap-3">
  @if (count() > 0) {
    <span>Count: {{ count() }}</span>
  } @else {
    <span>No items</span>
  }
  
  <p-button label="Increment" (onClick)="increment()" />
</div>
```

## 🎯 Path Aliases

Use path aliases for cleaner imports:

```typescript
// ✅ Good
import { Header } from '@core/components/header/header';
import { AuthService } from '@shared/services/auth.service';

// ❌ Bad
import { Header } from '../../../core/components/header/header';
```

Available aliases:
- `@core/*` → `src/app/core/*`
- `@shared/*` → `src/app/shared/*`
- `@public/*` → `src/app/public/*`
- `@private/*` → `src/app/private/*`

## 🔧 CLI Configuration

### Generate Components

```bash
# Components are automatically created with:
# - Standalone enabled
# - No spec files
# - SCSS styling
# - OnPush change detection (add manually)

ng generate component my-component
# or
ng g c my-component
```

### Component Naming Convention

- **File names**: Use kebab-case (e.g., `start-assessment.ts`)
- **Class names**: Use PascalCase (e.g., `StartAssessment`)
- **Selectors**: Use kebab-case with `app-` prefix (e.g., `app-start-assessment`)

## 🎨 Styling Guidelines

### Use PrimeFlex Utility Classes

```html
<!-- ✅ Good: Use PrimeFlex -->
<div class="flex flex-column align-items-center gap-3 p-4">
  <h1 class="text-5xl font-bold text-primary mb-4">Title</h1>
  <p class="text-xl text-surface-700 line-height-3">Description</p>
</div>

<!-- ❌ Bad: Avoid custom CSS or Tailwind -->
<div class="flex-col items-center custom-spacing">
  <h1 class="custom-title">Title</h1>
</div>
```

### Common PrimeFlex Classes

- **Layout**: `flex`, `flex-row`, `flex-column`, `grid`
- **Alignment**: `align-items-center`, `justify-content-between`
- **Spacing**: `p-4`, `m-2`, `gap-3`, `mb-4`
- **Text**: `text-xl`, `font-bold`, `text-center`, `line-height-3`
- **Colors**: `text-primary`, `bg-surface-0`, `text-surface-700`

## 🧪 Testing

```bash
# Run unit tests
ng test

# Run tests with coverage
ng test --code-coverage
```

## 🏗️ Build

```bash
# Build for production
ng build

# Build output will be in dist/
```

## 📦 Dependencies

### Main Dependencies
- **Angular 20+** - Framework
- **PrimeNG 20+** - UI components
- **PrimeFlex 4+** - Utility CSS
- **PrimeIcons 7+** - Icon library
- **RxJS 7+** - Reactive programming

## 🤝 Contributing

1. Follow the coding guidelines in `INSTRUCTIONS.md`
2. Use Angular 20+ best practices
3. Use signals for state management
4. Use native control flow in templates
5. Use PrimeFlex for styling
6. Write components with OnPush change detection
7. Use path aliases for imports

## 📚 Additional Resources

- [Angular Documentation](https://angular.dev)
- [PrimeNG Documentation](https://primeng.org)
- [PrimeFlex Documentation](https://primeflex.org)
- [Angular Style Guide](https://angular.dev/style-guide)

## 📄 License

This project is proprietary and confidential.

---

**Built with ❤️ by AVK Tech Inc**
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
