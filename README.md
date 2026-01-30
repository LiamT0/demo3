# 🏗️ BidWise

**Professional vendor management and project tracking platform for property managers**

BidWise is a full-stack web application that streamlines vendor communications, bid management, and project tracking across multiple locations. Built with React, designed for efficiency, and powered by AI.

![BidWise Dashboard](https://via.placeholder.com/800x400/FF6B35/FFFFFF?text=BidWise+Dashboard)

## ✨ Features

### 🤖 AI-Powered Chat Interface
- Natural language vendor search
- Intelligent project-to-vendor matching
- Context-aware recommendations based on location, budget, and project type

### 📇 Vendor Contact Book
- Comprehensive vendor database with ratings and history
- Mark preferred vendors for quick access
- Filter by location, category, and status
- Import/export vendor data (CSV, Excel)
- Integration-ready for CRM systems

### 📊 Project Tracker
- Track ongoing repairs and construction projects
- Real-time status updates (Open, In Progress, Completed)
- Assign vendors to projects
- Timeline and budget management
- File attachments support

### 💰 Bidding Engine
- Send bid requests to multiple vendors simultaneously
- Compare vendor responses side-by-side
- Automated bid comparison with metrics
- Track vendor response rates
- Generate recommendation reports

### 📅 Calendar Integration
- Google Calendar sync for project schedules
- Automatic event creation for project milestones
- Real-time updates across team

### 👥 Admin Settings
- Multi-user support with role-based access
- Location-specific permissions (A, B, C)
- User management dashboard
- Audit logs for accountability

## 🎨 Design Philosophy

BidWise features a **distinctive, professional aesthetic** that avoids generic AI interfaces:
- Custom color palette: Coral Primary (#FF6B35) with complementary accents
- Plus Jakarta Sans typography for modern readability
- Thoughtful spacing and card-based layouts
- Smooth micro-interactions and transitions
- Dark sidebar with light content areas for optimal contrast

## 🛠️ Tech Stack

### Frontend
- **React 18** - Component-based UI framework
- **Vite** - Lightning-fast build tool
- **Lucide React** - Beautiful, consistent icons
- **Custom CSS** - No framework bloat, full design control

### Backend (Production Ready)
- **Netlify Functions** - Serverless API endpoints
- **Supabase** - PostgreSQL database with real-time subscriptions
- **Anthropic Claude API** - AI-powered chat assistance

### Authentication (Choose One)
- Clerk
- Supabase Auth
- Firebase Auth

### Integrations
- **Google Calendar API** - Schedule synchronization
- **SendGrid** - Email notifications for bids
- **Anthropic API** - AI chat functionality

## 📁 Project Structure

```
bidwise/
├── src/
│   ├── App.jsx              # Main application component
│   ├── main.jsx             # React entry point
│   ├── index.css            # Global styles
│   ├── components/          # Reusable components
│   ├── pages/              # Page components
│   ├── lib/                # Utilities and helpers
│   └── styles/             # Additional styles
├── functions/              # Netlify serverless functions
│   ├── ai-chat.js          # AI chat endpoint
│   ├── vendors.js          # Vendor CRUD operations
│   └── projects.js         # Project management
├── database/
│   ├── SCHEMA.md           # Database schema documentation
│   └── API_ENDPOINTS.md    # API documentation
├── public/                 # Static assets
├── netlify.toml           # Netlify configuration
├── package.json           # Dependencies
├── vite.config.js         # Vite configuration
├── DEPLOYMENT.md          # Deployment guide
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Installation

1. **Clone or download the project**
```bash
cd bidwise
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

4. **Open in browser**
```
http://localhost:3000
```

## 📦 Build for Production

```bash
npm run build
```

Build output will be in the `dist` directory.

## 🌐 Deploy to Netlify

### Quick Deploy (via CLI)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize and deploy
netlify init
netlify deploy --prod
```

### Deploy from GitHub

1. Push code to GitHub repository
2. Go to [Netlify](https://app.netlify.com)
3. Click "New site from Git"
4. Select your repository
5. Configure:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `functions`
6. Click "Deploy site"

**See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions**

## 🔧 Configuration

### Environment Variables

Create `.env` file for local development:

```env
# AI Chat (Anthropic Claude)
ANTHROPIC_API_KEY=your_anthropic_api_key

# Database (Supabase)
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Authentication
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_key

# Email Service
SENDGRID_API_KEY=your_sendgrid_key

# Google Calendar
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

For production, add these in Netlify Dashboard → Site settings → Environment variables.

## 📊 Database Setup

The application includes complete database schema documentation in `database/SCHEMA.md`.

### Demo Mode (Default)
Data is stored in React state - perfect for testing and demos.

### Production Mode
Migrate to Supabase/PostgreSQL:

1. Create Supabase project
2. Run SQL from `database/SCHEMA.md`
3. Update environment variables
4. Replace demo data with Supabase queries

**Example:**
```javascript
// Before (Demo)
const [vendors, setVendors] = useState(demoData);

// After (Production)
const { data: vendors } = await supabase
  .from('vendors')
  .select('*')
  .eq('location', 'A');
```

## 🎯 Use Cases

### Property Management Companies
- Manage vendors across multiple properties
- Track maintenance requests and repairs
- Compare bids for cost savings
- Maintain vendor performance records

### Facility Managers
- Coordinate maintenance across buildings
- Quick vendor lookup for emergencies
- Project timeline management
- Budget tracking and reporting

### Construction Project Managers
- Vendor relationship management
- Bid comparison and selection
- Project milestone tracking
- Team collaboration on vendor selection

## 🔒 Security Features

- **Role-based access control** - Admin, Manager, Supervisor roles
- **Location-based permissions** - Users only see their assigned locations
- **Secure API endpoints** - Authentication required for all operations
- **Input validation** - Prevent injection attacks
- **HTTPS enforcement** - All traffic encrypted
- **Rate limiting** - Prevent API abuse

## 📈 Scaling Considerations

### Current Architecture (Good for 100s of users)
- React state management
- Netlify Functions
- Supabase free tier

### Scale to 1000s of users
- Add Redis for caching
- Implement database connection pooling
- Set up CDN for static assets
- Add load balancing

### Enterprise Scale
- Microservices architecture
- Kubernetes orchestration
- Dedicated database cluster
- Multi-region deployment

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Test Coverage
```bash
npm run test:coverage
```

### E2E Tests
```bash
npm run test:e2e
```

## 📝 API Documentation

Complete API documentation available in `database/API_ENDPOINTS.md`.

**Quick Reference:**

- `GET /vendors` - List all vendors
- `POST /vendors` - Create new vendor
- `GET /projects` - List projects
- `POST /ai/chat` - AI chat endpoint
- `POST /bids/send-requests` - Send bid requests

## 🎨 Customization

### Branding
Update colors in `src/App.jsx`:

```javascript
const styles = {
  // Primary brand color
  primaryColor: '#FF6B35',
  // Accent colors
  accentColor: '#4ECDC4',
  // ... more colors
};
```

### Typography
Change font in `src/index.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Your+Font:wght@400;500;600;700;800&display=swap');

body {
  font-family: 'Your Font', sans-serif;
}
```

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is provided as a demonstration application. Feel free to use it as a starting point for your own projects.

## 🆘 Support

- **Documentation**: See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment help
- **Issues**: Open an issue on GitHub
- **Email**: support@bidwise.app (if applicable)

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Core vendor management
- ✅ Project tracking
- ✅ AI chat interface
- ✅ Bidding engine
- ✅ Multi-location support

### Phase 2 (Next)
- [ ] Mobile app (React Native)
- [ ] Advanced reporting and analytics
- [ ] Vendor performance scoring
- [ ] Document management system
- [ ] SMS notifications

### Phase 3 (Future)
- [ ] Vendor portal for bid submissions
- [ ] Payment processing integration
- [ ] Contract management
- [ ] Insurance verification
- [ ] Automated vendor vetting

## 💡 Tips for Success

1. **Start with demo data** - Test all features before connecting real database
2. **Customize for your needs** - Adapt location names, categories, and workflows
3. **Train your team** - Create user guides and onboarding materials
4. **Monitor usage** - Use Netlify Analytics to track adoption
5. **Gather feedback** - Iterate based on real user needs

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Netlify Documentation](https://docs.netlify.com)
- [Supabase Documentation](https://supabase.com/docs)
- [Anthropic Claude API](https://docs.anthropic.com)

## ⭐ Acknowledgments

Built with modern web technologies and best practices:
- React team for the amazing framework
- Netlify for seamless deployment
- Anthropic for Claude API
- Lucide for beautiful icons
- Open source community

---

**Made with ❤️ for property managers and facility teams**

Need help? Have questions? Want to share your BidWise success story? Get in touch!
