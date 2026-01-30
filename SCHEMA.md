# BidWise Database Schema

## Overview
This document outlines the database structure for BidWise. For demo purposes, data is stored in React state, but this schema can be implemented in PostgreSQL/Supabase for production.

## Tables

### 1. Users
Stores user accounts and their access permissions.

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) NOT NULL, -- 'Admin', 'Manager', 'Supervisor'
  locations TEXT[], -- Array of location access: ['A', 'B', 'C']
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Example Data:**
```json
{
  "id": 1,
  "name": "John Admin",
  "email": "john@company.com",
  "role": "Admin",
  "locations": ["A", "B", "C"]
}
```

### 2. Vendors
Contact book for all vendors with their details and ratings.

```sql
CREATE TABLE vendors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL, -- 'Landscaping', 'Construction', 'Plumbing', etc.
  location VARCHAR(10) NOT NULL, -- 'A', 'B', or 'C'
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  preferred BOOLEAN DEFAULT false,
  rating DECIMAL(2,1) DEFAULT 0.0, -- 0.0 to 5.0
  completed_projects INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Example Data:**
```json
{
  "id": 1,
  "name": "Precision Landscaping Co.",
  "category": "Landscaping",
  "location": "A",
  "phone": "(555) 123-4567",
  "email": "info@precisionland.com",
  "preferred": true,
  "rating": 4.8,
  "completedProjects": 23
}
```

### 3. Projects
Tracks all repair and construction projects across locations.

```sql
CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  location VARCHAR(10) NOT NULL, -- 'A', 'B', or 'C'
  status VARCHAR(50) NOT NULL, -- 'open', 'in_progress', 'completed'
  assigned_vendor_id INTEGER REFERENCES vendors(id),
  timeline VARCHAR(100),
  budget VARCHAR(50),
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Example Data:**
```json
{
  "id": 1,
  "title": "Pool Deck Renovation",
  "location": "A",
  "status": "in_progress",
  "assignedVendor": "Precision Landscaping Co.",
  "timeline": "2 weeks",
  "budget": "$8,500"
}
```

### 4. Project Updates
Tracks all updates and progress notes for projects.

```sql
CREATE TABLE project_updates (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  update_text TEXT NOT NULL,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Example Data:**
```json
{
  "id": 1,
  "project_id": 1,
  "update_text": "Materials ordered",
  "created_at": "2024-01-15T10:30:00Z"
}
```

### 5. Bid Requests
Manages bid requests sent to vendors for projects.

```sql
CREATE TABLE bid_requests (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  vendor_id INTEGER REFERENCES vendors(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'sent', -- 'sent', 'received', 'declined'
  bid_amount DECIMAL(10,2),
  bid_details TEXT,
  response_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Example Data:**
```json
{
  "id": 1,
  "project_id": 3,
  "vendor_id": 5,
  "status": "received",
  "bid_amount": 14500.00,
  "bid_details": "Includes premium exterior paint with 10-year warranty"
}
```

### 6. Bid Comparisons
Stores comparison data for analyzing multiple bids.

```sql
CREATE TABLE bid_comparisons (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  comparison_data JSONB, -- Stores structured comparison metrics
  best_bid_id INTEGER REFERENCES bid_requests(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 7. Chat Messages
Stores AI assistant conversation history.

```sql
CREATE TABLE chat_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  role VARCHAR(20) NOT NULL, -- 'user' or 'assistant'
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Relationships

```
users
  ↓ (1:many)
projects ← created_by
  ↓ (1:many)
project_updates
  ↓ (many:many via bid_requests)
vendors
  ↑ (1:many)
projects ← assigned_vendor_id
```

## Indexes for Performance

```sql
-- Speed up location-based queries
CREATE INDEX idx_vendors_location ON vendors(location);
CREATE INDEX idx_projects_location ON projects(location);

-- Speed up status filtering
CREATE INDEX idx_projects_status ON projects(status);

-- Speed up vendor searches
CREATE INDEX idx_vendors_category ON vendors(category);
CREATE INDEX idx_vendors_preferred ON vendors(preferred);

-- Speed up project lookups
CREATE INDEX idx_project_updates_project_id ON project_updates(project_id);
CREATE INDEX idx_bid_requests_project_id ON bid_requests(project_id);
CREATE INDEX idx_bid_requests_vendor_id ON bid_requests(vendor_id);
```

## Sample Data Seeds

### Users
```javascript
const sampleUsers = [
  { name: "John Admin", email: "john@company.com", role: "Admin", locations: ["A", "B", "C"] },
  { name: "Sarah Manager", email: "sarah@company.com", role: "Manager", locations: ["A", "B"] },
  { name: "Mike Supervisor", email: "mike@company.com", role: "Supervisor", locations: ["C"] }
];
```

### Vendors
```javascript
const sampleVendors = [
  { name: "Precision Landscaping Co.", category: "Landscaping", location: "A", phone: "(555) 123-4567", email: "info@precisionland.com", preferred: true, rating: 4.8, completedProjects: 23 },
  { name: "BuildRight Construction", category: "Construction", location: "A", phone: "(555) 234-5678", email: "contact@buildright.com", preferred: true, rating: 4.9, completedProjects: 45 },
  { name: "Aqua Pool Services", category: "Pool Maintenance", location: "B", phone: "(555) 345-6789", email: "service@aquapool.com", preferred: false, rating: 4.5, completedProjects: 12 },
  { name: "Elite Plumbing Solutions", category: "Plumbing", location: "C", phone: "(555) 456-7890", email: "help@eliteplumbing.com", preferred: true, rating: 4.7, completedProjects: 67 },
  { name: "ProPaint Masters", category: "Painting", location: "B", phone: "(555) 567-8901", email: "quotes@propaint.com", preferred: false, rating: 4.6, completedProjects: 34 }
];
```

### Projects
```javascript
const sampleProjects = [
  { title: "Pool Deck Renovation", location: "A", status: "in_progress", assignedVendor: "Precision Landscaping Co.", timeline: "2 weeks", budget: "$8,500", updates: ["Materials ordered", "Started demolition"] },
  { title: "Emergency Pipe Repair", location: "C", status: "completed", assignedVendor: "Elite Plumbing Solutions", timeline: "3 days", budget: "$1,200", updates: ["Diagnosed issue", "Replaced section", "Tested system"] },
  { title: "Building Exterior Painting", location: "B", status: "open", assignedVendor: null, timeline: "3 weeks", budget: "$15,000", updates: ["Sent bid requests"] }
];
```

## Migration Notes

### From Demo to Production
1. Replace React state management with Supabase client
2. Implement row-level security (RLS) policies
3. Add real-time subscriptions for live updates
4. Set up database backups
5. Configure connection pooling

### Supabase Setup Example
```javascript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

// Example: Fetch vendors
const { data, error } = await supabase
  .from('vendors')
  .select('*')
  .eq('location', 'A')
  .eq('preferred', true);
```
