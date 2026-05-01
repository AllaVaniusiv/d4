# IoT Platform Frontend

A modern React 18 frontend for IoT monitoring with real-time telemetry visualization, device management, and alert system.

## 🚀 Features

- **Modern Tech Stack**: React 18, TypeScript, Vite, Tailwind CSS
- **Real-time Dashboard**: Live telemetry charts with 5-second refresh
- **Device Management**: Monitor and control IoT devices
- **Alert System**: Create and manage alert rules
- **Reports**: Generate and download reports
- **Authentication**: JWT-based auth with protected routes
- **Responsive Design**: Mobile-friendly interface
- **State Management**: React Query for server state
- **UI Components**: Radix UI + custom components

## 🏗️ Architecture

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx      # Main app layout
│   └── ui/            # Base UI components
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication state
├── pages/              # Page components
│   ├── Dashboard.tsx   # Main dashboard
│   ├── Devices.tsx     # Device management
│   ├── Alerts.tsx      # Alert management
│   └── Reports.tsx      # Reports
├── services/           # API services
│   └── api.ts          # Axios API client
└── types/              # TypeScript types
```

## 🛠️ Tech Stack

- **React 18**: Modern React with hooks
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool
- **Tailwind CSS**: Utility-first CSS
- **React Router**: Client-side routing
- **React Query**: Server state management
- **Axios**: HTTP client
- **Recharts**: Data visualization
- **Radix UI**: Accessible components
- **Lucide React**: Icon library

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_ENV=development
VITE_DEBUG=true
```

## 📱 Pages

### Dashboard
- Real-time telemetry charts (temperature, humidity, voltage)
- Device selector and date range filters
- Auto-refresh every 5 seconds
- Device statistics and status overview

### Device Management
- View all devices with status indicators
- Add, edit, and delete devices
- Filter by status and search
- Real-time status updates

### Alerts
- Create and manage alert rules
- View alert events and history
- Acknowledge alerts
- Configure thresholds and conditions

### Reports
- Generate various report types
- Download in multiple formats (JSON, CSV, PDF)
- Schedule and manage reports
- View report generation status

## 🔐 Authentication

- JWT-based authentication
- Protected routes with role-based access
- Token refresh mechanism
- Login/logout functionality

## 🎨 UI Components

- **Responsive Layout**: Sidebar navigation with mobile support
- **Charts**: Interactive Recharts visualizations
- **Forms**: Form validation and error handling
- **Modals**: Reusable modal components
- **Loading States**: Skeleton loaders and spinners

## 📊 Data Visualization

- **Line Charts**: Time-series telemetry data
- **Bar Charts**: Device statistics
- **Real-time Updates**: Auto-refreshing data
- **Interactive**: Hover states and tooltips

## 🔧 Configuration

### Vite Configuration
- Path aliases (`@/` for src)
- Build optimization
- Development server settings
- Bundle splitting

### Tailwind Configuration
- Custom color palette
- Extended animations
- Component utilities

## 🚀 Build & Deploy

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test
```

## 📱 Responsive Design

- **Mobile First**: Optimized for mobile devices
- **Tablet Support**: Adaptive layouts
- **Desktop**: Full-featured experience
- **Touch Friendly**: Mobile interactions

## 🔍 Development

### Code Structure
- Component-based architecture
- Custom hooks for reusable logic
- TypeScript for type safety
- ESLint + Prettier for code quality

### API Integration
- Axios interceptors for auth
- Error handling and retry logic
- Request/response logging
- Type-safe API calls

## 🎯 Features

### Real-time Updates
- WebSocket support for live data
- Auto-refresh capabilities
- Optimistic updates
- Error boundaries

### Performance
- Code splitting with lazy loading
- Memoized components
- Efficient re-renders
- Bundle optimization

### Accessibility
- ARIA labels and roles
- Keyboard navigation
- Screen reader support
- Focus management

## 🐛 Troubleshooting

### Common Issues

1. **API Connection Error**
   - Check API URL in `.env`
   - Verify backend is running
   - Check CORS configuration

2. **Build Errors**
   - Clear node_modules and reinstall
   - Check Node.js version
   - Verify TypeScript configuration

3. **Styling Issues**
   - Check Tailwind imports
   - Verify CSS build process
   - Clear browser cache

### Development Tips

- Use React DevTools for debugging
- Check Network tab for API calls
- Use TypeScript strict mode
- Enable React Query devtools

## 📚 Dependencies

### Core Dependencies
- `react`: React library
- `react-dom`: DOM renderer
- `react-router-dom`: Routing
- `@tanstack/react-query`: State management
- `axios`: HTTP client

### UI Dependencies
- `tailwindcss`: CSS framework
- `lucide-react`: Icons
- `recharts`: Charts
- `@radix-ui/*`: UI components

### Development Dependencies
- `@vitejs/plugin-react`: Vite React plugin
- `typescript`: TypeScript
- `eslint`: Linting
- `prettier`: Code formatting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- Check the documentation
- Review the code examples
- Open an issue on GitHub
- Contact the development team

---

**Built with ❤️ for IoT monitoring**
