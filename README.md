# Factory Quality Control System

A comprehensive quality control management system for factory production lines, built on top of **TailAdmin React** template. This system provides a complete frontend solution for managing factory quality control operations with mock data.

![Factory Quality Control System Preview](./banner.png)

## Overview

This factory quality control system is designed to manage production quality across multiple production lines. It's built on:

- React 19
- TypeScript
- Tailwind CSS
- Mock data for demonstration

## Features

### 🏭 Production Line Management
- **6 Production Lines**: Manage quality control across 6 different production lines
- **3 Components per Line**: Each line has Conducteur Machine, Avant Four, and AOI components
- **User Assignment**: Assign specific users to each component

### 👥 User Management
- **User Creation**: Add new users with roles and line assignments
- **User Editing**: Modify user information, notes, and remarks
- **User Listing**: View all users with their roles and performance notes
- **Role-based System**: Three roles - Conducteur Machine, Avant Four, AOI

### 📊 Daily Production Tracking
- **Production Recording**: Record daily production data by line and component
- **Card Model Tracking**: Track production by specific card models (carte code)
- **Quality Metrics**: Monitor total cards produced, failed cards, and failure rates
- **Time Tracking**: Record start and end times for production sessions

### 🔍 Advanced Filtering & Reports
- **Multi-criteria Filtering**: Filter by user, line, date range
- **Production Analytics**: View production data with failure rate calculations
- **Real-time Filtering**: Apply filters to see relevant data instantly
- **Export Capabilities**: Export filtered data for further analysis

### 🎨 Modern UI/UX
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Dark Mode Support**: Toggle between light and dark themes
- **Intuitive Navigation**: Easy-to-use sidebar navigation
- **Professional Interface**: Clean, modern design following best practices

## System Structure

### Production Lines
- **Line 1-6**: Each line contains 3 components
- **Components per Line**:
  - Conducteur Machine (Machine Operator)
  - Avant Four (Pre-Oven)
  - AOI (Automated Optical Inspection)

### User Roles
- **Conducteur Machine**: Operates production machines (GSM, SUMSUNG)
- **Avant Four**: Manages pre-oven processes (Four Standard, Four Advanced)
- **AOI**: Performs optical inspections (AOI Vision, AOI Precision)

### Data Tracking
- **Production Quantity**: Total cards produced per session
- **Quality Metrics**: Failed cards and failure reasons
- **Time Tracking**: Production start and end times
- **Quality Notes**: Detailed observations and remarks

## Installation

### Prerequisites

- Node.js 18.x or later (recommended Node.js 20.x or later)

### Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd factory-quality-control
   ```

2. **Install dependencies**:
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. **Open your browser** and navigate to `http://localhost:5173`

## Usage

### Navigation
The system includes the following main pages accessible via the sidebar:

- **Dashboard**: Overview and main metrics
- **Gestion Utilisateurs**: User management (add, edit, delete users)
- **Production Quotidienne**: Daily production data entry
- **Filtres et Rapports**: Advanced filtering and reporting
- **Saisie Données**: Quality data entry (original TailAdmin feature)
- **Tous les Enregistrements**: View all quality records

### Adding Users
1. Navigate to "Gestion Utilisateurs"
2. Click "Ajouter un Utilisateur"
3. Fill in user details (name, role, line assignment, notes)
4. Save the user

### Recording Production
1. Navigate to "Production Quotidienne"
2. Select production line, component, and user
3. Choose card model and enter production details
4. Record quantities, times, and quality notes
5. Submit the production record

### Filtering Data
1. Navigate to "Filtres et Rapports"
2. Use filters to select specific criteria:
   - User selection
   - Production line
   - Date range
3. Click "Appliquer" to see filtered results
4. View production data with failure rates and metrics

## Technical Details

### Frontend Architecture
- **React 19**: Latest React features and performance improvements
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **React Router**: Client-side routing
- **Lucide React**: Modern icon library

### Data Management
- **Mock Data**: All data is stored in memory using mock objects
- **State Management**: React hooks for local state management
- **Filtering Logic**: Client-side filtering and search functionality
- **Form Handling**: Controlled components with validation

### Component Structure
```
src/
├── components/
│   ├── factory/
│   │   ├── UserManagement.tsx
│   │   ├── DailyProductionForm.tsx
│   │   └── ReportsAndFilters.tsx
│   └── ...
├── pages/
│   ├── Users/
│   ├── DailyProduction/
│   ├── Reports/
│   └── ...
└── ...
```

## Customization

### Adding New Production Lines
1. Update mock data in components
2. Add new line options to select components
3. Update filtering logic if needed

### Modifying User Roles
1. Update role options in UserManagement component
2. Adjust machine type options in DailyProductionForm
3. Update filtering and display logic

### Styling Changes
- Modify Tailwind classes in components
- Update theme colors in CSS variables
- Customize component layouts as needed

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is based on TailAdmin React template and is released under the MIT License.

## Support

For questions or issues related to this factory quality control system, please refer to the project documentation or create an issue in the repository.

---

**Note**: This is a frontend-only demonstration system using mock data. For production use, integrate with a backend API and database system.
# ems-tebourba-v1
