import { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Receipt,
  Settings,
  MessageSquare,
  Search,
  Plus,
  Star,
  Phone,
  Mail,
  MapPin,
  Clock,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Send,
  X,
  Upload,
  Download,
  Filter,
  BarChart3,
  Calendar,
  Building2,
  Briefcase,
  ChevronDown,
  Edit2,
  Trash2,
  MoreVertical
} from 'lucide-react';

// Demo Data
const initialVendors = [
  { id: 1, name: "Precision Landscaping Co.", category: "Landscaping", location: "A", phone: "(555) 123-4567", email: "info@precisionland.com", preferred: true, rating: 4.8, completedProjects: 23 },
  { id: 2, name: "BuildRight Construction", category: "Construction", location: "A", phone: "(555) 234-5678", email: "contact@buildright.com", preferred: true, rating: 4.9, completedProjects: 45 },
  { id: 3, name: "Aqua Pool Services", category: "Pool Maintenance", location: "B", phone: "(555) 345-6789", email: "service@aquapool.com", preferred: false, rating: 4.5, completedProjects: 12 },
  { id: 4, name: "Elite Plumbing Solutions", category: "Plumbing", location: "C", phone: "(555) 456-7890", email: "help@eliteplumbing.com", preferred: true, rating: 4.7, completedProjects: 67 },
  { id: 5, name: "ProPaint Masters", category: "Painting", location: "B", phone: "(555) 567-8901", email: "quotes@propaint.com", preferred: false, rating: 4.6, completedProjects: 34 },
  { id: 6, name: "Sparks Electric", category: "Electrical", location: "A", phone: "(555) 678-9012", email: "service@sparkselectric.com", preferred: true, rating: 4.8, completedProjects: 56 },
  { id: 7, name: "Cool Air HVAC", category: "HVAC", location: "C", phone: "(555) 789-0123", email: "info@coolairhvac.com", preferred: false, rating: 4.4, completedProjects: 28 },
  { id: 8, name: "GreenScape Gardens", category: "Landscaping", location: "B", phone: "(555) 890-1234", email: "hello@greenscape.com", preferred: false, rating: 4.3, completedProjects: 15 }
];

const initialProjects = [
  { id: 1, title: "Pool Deck Renovation", location: "A", status: "in_progress", assignedVendor: "Precision Landscaping Co.", timeline: "2 weeks", budget: "$8,500", updates: ["Materials ordered", "Started demolition"], createdAt: "2024-01-15" },
  { id: 2, title: "Emergency Pipe Repair", location: "C", status: "completed", assignedVendor: "Elite Plumbing Solutions", timeline: "3 days", budget: "$1,200", updates: ["Diagnosed issue", "Replaced section", "Tested system"], createdAt: "2024-01-10" },
  { id: 3, title: "Building Exterior Painting", location: "B", status: "open", assignedVendor: null, timeline: "3 weeks", budget: "$15,000", updates: ["Sent bid requests"], createdAt: "2024-01-20" },
  { id: 4, title: "Lobby Renovation", location: "A", status: "in_progress", assignedVendor: "BuildRight Construction", timeline: "4 weeks", budget: "$25,000", updates: ["Design approved", "Permits obtained"], createdAt: "2024-01-05" },
  { id: 5, title: "HVAC System Upgrade", location: "C", status: "open", assignedVendor: null, timeline: "2 weeks", budget: "$12,000", updates: [], createdAt: "2024-01-22" }
];

const initialUsers = [
  { id: 1, name: "John Admin", email: "john@company.com", role: "Admin", locations: ["A", "B", "C"], createdAt: "2024-01-01" },
  { id: 2, name: "Sarah Manager", email: "sarah@company.com", role: "Manager", locations: ["A", "B"], createdAt: "2024-01-05" },
  { id: 3, name: "Mike Supervisor", email: "mike@company.com", role: "Supervisor", locations: ["C"], createdAt: "2024-01-10" }
];

const bidRequests = [
  { id: 1, projectId: 3, vendorId: 5, vendorName: "ProPaint Masters", status: "received", bidAmount: 13800, bidDetails: "Premium paint, 2-week timeline", responseDate: "2024-01-25" },
  { id: 2, projectId: 3, vendorId: 8, vendorName: "ColorCraft Painters", status: "received", bidAmount: 16500, bidDetails: "Eco-friendly paint, 3-week timeline", responseDate: "2024-01-26" },
  { id: 3, projectId: 3, vendorId: 9, vendorName: "Quick Coat Inc", status: "sent", bidAmount: null, bidDetails: null, responseDate: null }
];

// Helper function for AI chat responses
const processAIQuery = (query, vendors, location = null) => {
  const lowerQuery = query.toLowerCase();
  let matchedVendors = [...vendors];

  // Keywords for categories
  const categoryKeywords = {
    'landscaping': ['landscape', 'landscaping', 'garden', 'patio', 'outdoor', 'yard', 'lawn', 'tree'],
    'construction': ['construction', 'build', 'renovate', 'renovation', 'remodel'],
    'plumbing': ['plumb', 'pipe', 'leak', 'water', 'drain', 'toilet', 'faucet'],
    'painting': ['paint', 'painting', 'color', 'wall', 'exterior'],
    'electrical': ['electric', 'electrical', 'wiring', 'outlet', 'light'],
    'hvac': ['hvac', 'air conditioning', 'ac', 'heating', 'cooling', 'ventilation'],
    'pool maintenance': ['pool', 'swim', 'water treatment']
  };

  // Find matching category
  let matchedCategory = null;
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(kw => lowerQuery.includes(kw))) {
      matchedCategory = category;
      break;
    }
  }

  // Filter by category
  if (matchedCategory) {
    matchedVendors = matchedVendors.filter(v =>
      v.category.toLowerCase().includes(matchedCategory.toLowerCase())
    );
  }

  // Filter by location if specified in query or provided
  const locationMatch = lowerQuery.match(/location\s*([abc])/i);
  const filterLocation = locationMatch ? locationMatch[1].toUpperCase() : location;
  if (filterLocation) {
    matchedVendors = matchedVendors.filter(v => v.location === filterLocation);
  }

  // Prioritize preferred vendors
  matchedVendors.sort((a, b) => {
    if (a.preferred && !b.preferred) return -1;
    if (!a.preferred && b.preferred) return 1;
    return b.rating - a.rating;
  });

  if (matchedVendors.length === 0) {
    return {
      message: "I couldn't find any vendors matching your criteria. Try broadening your search or adding new vendors to the system.",
      vendors: []
    };
  }

  const preferredCount = matchedVendors.filter(v => v.preferred).length;
  const categoryText = matchedCategory ? matchedCategory : 'matching';

  let response = `I found ${matchedVendors.length} ${categoryText} vendor(s)`;
  if (preferredCount > 0) {
    response += ` (${preferredCount} preferred)`;
  }
  response += ':\n\n';

  matchedVendors.slice(0, 5).forEach(v => {
    response += `**${v.name}**${v.preferred ? ' (Preferred)' : ''}\n`;
    response += `Location: ${v.location} | Rating: ${v.rating}\n`;
    response += `Phone: ${v.phone}\n`;
    response += `Email: ${v.email}\n`;
    response += `${v.completedProjects} completed projects\n\n`;
  });

  return {
    message: response,
    vendors: matchedVendors.slice(0, 5)
  };
};

// Rating component
const Rating = ({ value }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <Star
        key={i}
        size={14}
        className={i <= Math.round(value) ? 'star' : 'star empty'}
        fill={i <= Math.round(value) ? '#FFE66D' : 'none'}
      />
    );
  }
  return <div className="rating">{stars} <span style={{ marginLeft: '4px', fontSize: '13px' }}>{value}</span></div>;
};

// Modal component
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Dashboard Page
const Dashboard = ({ vendors, projects }) => {
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your BidWise assistant. I can help you find vendors, manage projects, and answer questions. Try asking me something like "Find landscaping vendors in Location A" or "We need to build a patio by the pool".' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = { role: 'user', content: chatInput };
    setChatMessages(prev => [...prev, userMessage]);

    // Process query
    const result = processAIQuery(chatInput, vendors);
    const assistantMessage = { role: 'assistant', content: result.message };

    setTimeout(() => {
      setChatMessages(prev => [...prev, assistantMessage]);
    }, 500);

    setChatInput('');
  };

  const stats = {
    totalVendors: vendors.length,
    activeProjects: projects.filter(p => p.status === 'in_progress').length,
    preferredVendors: vendors.filter(v => v.preferred).length,
    completedProjects: projects.filter(p => p.status === 'completed').length
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back! Here's your overview.</p>
        </div>
      </div>

      <div className="page-content">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon primary">
              <Users size={24} />
            </div>
            <div>
              <div className="stat-value">{stats.totalVendors}</div>
              <div className="stat-label">Total Vendors</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon secondary">
              <FolderKanban size={24} />
            </div>
            <div>
              <div className="stat-value">{stats.activeProjects}</div>
              <div className="stat-label">Active Projects</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon accent">
              <Star size={24} />
            </div>
            <div>
              <div className="stat-value">{stats.preferredVendors}</div>
              <div className="stat-label">Preferred Vendors</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon success">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <div className="stat-value">{stats.completedProjects}</div>
              <div className="stat-label">Completed Projects</div>
            </div>
          </div>
        </div>

        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">AI Assistant</h3>
              <MessageSquare size={20} className="text-gray-400" />
            </div>
            <div className="chat-container" style={{ border: 'none', borderRadius: 0 }}>
              <div className="chat-messages">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`chat-message ${msg.role}`}>
                    {msg.content.split('\n').map((line, i) => (
                      <span key={i}>
                        {line.startsWith('**') && line.endsWith('**')
                          ? <strong>{line.slice(2, -2)}</strong>
                          : line.includes('**')
                            ? line.split('**').map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)
                            : line
                        }
                        {i < msg.content.split('\n').length - 1 && <br />}
                      </span>
                    ))}
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <form onSubmit={handleChatSubmit} className="chat-input-container">
                <input
                  type="text"
                  className="chat-input"
                  placeholder="Ask about vendors, projects, or type a request..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  <Send size={18} />
                </button>
              </form>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Recent Projects</h3>
              <FolderKanban size={20} className="text-gray-400" />
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Location</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.slice(0, 5).map(project => (
                      <tr key={project.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{project.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{project.assignedVendor || 'Unassigned'}</div>
                        </td>
                        <td><span className="badge badge-secondary">Location {project.location}</span></td>
                        <td><span className={`badge badge-${project.status}`}>{project.status.replace('_', ' ')}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Vendors Page
const Vendors = ({ vendors, setVendors }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [newVendor, setNewVendor] = useState({
    name: '', category: 'Landscaping', location: 'A', phone: '', email: '', preferred: false
  });

  const categories = [...new Set(vendors.map(v => v.category))];

  const filteredVendors = vendors.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          v.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = locationFilter === 'all' || v.location === locationFilter;
    const matchesCategory = categoryFilter === 'all' || v.category === categoryFilter;
    return matchesSearch && matchesLocation && matchesCategory;
  });

  const handleAddVendor = () => {
    if (!newVendor.name || !newVendor.email) return;

    const vendor = {
      ...newVendor,
      id: Math.max(...vendors.map(v => v.id)) + 1,
      rating: 0,
      completedProjects: 0
    };

    setVendors([...vendors, vendor]);
    setNewVendor({ name: '', category: 'Landscaping', location: 'A', phone: '', email: '', preferred: false });
    setIsModalOpen(false);
  };

  const handleDeleteVendor = (id) => {
    if (confirm('Are you sure you want to delete this vendor?')) {
      setVendors(vendors.filter(v => v.id !== id));
    }
  };

  const togglePreferred = (id) => {
    setVendors(vendors.map(v =>
      v.id === id ? { ...v, preferred: !v.preferred } : v
    ));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vendor Contact Book</h1>
          <p className="page-subtitle">Manage your vendor relationships</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-outline">
            <Upload size={18} />
            Import
          </button>
          <button className="btn btn-outline">
            <Download size={18} />
            Export
          </button>
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} />
            Add Vendor
          </button>
        </div>
      </div>

      <div className="page-content">
        <div className="filters-bar">
          <div className="search-container">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search vendors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select className="filter-select" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}>
            <option value="all">All Locations</option>
            <option value="A">Location A</option>
            <option value="B">Location B</option>
            <option value="C">Location C</option>
          </select>

          <select className="filter-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="grid-3">
          {filteredVendors.map(vendor => (
            <div key={vendor.id} className="vendor-card fade-in">
              <div className="vendor-header">
                <div>
                  <div className="vendor-name">{vendor.name}</div>
                  <div className="vendor-category">{vendor.category}</div>
                </div>
                {vendor.preferred && <span className="preferred-badge">Preferred</span>}
              </div>

              <div className="vendor-meta">
                <div className="vendor-meta-item">
                  <MapPin size={16} />
                  <span>Location {vendor.location}</span>
                </div>
                <div className="vendor-meta-item">
                  <Phone size={16} />
                  <span>{vendor.phone}</span>
                </div>
                <div className="vendor-meta-item">
                  <Mail size={16} />
                  <span>{vendor.email}</span>
                </div>
              </div>

              <div className="vendor-footer">
                <div className="vendor-stats">
                  <Rating value={vendor.rating} />
                  <span>{vendor.completedProjects} projects</span>
                </div>
                <div className="flex gap-2">
                  <button
                    className="btn btn-icon btn-secondary"
                    onClick={() => togglePreferred(vendor.id)}
                    title={vendor.preferred ? 'Remove from preferred' : 'Mark as preferred'}
                  >
                    <Star size={16} fill={vendor.preferred ? '#FFE66D' : 'none'} color={vendor.preferred ? '#FFE66D' : 'currentColor'} />
                  </button>
                  <button
                    className="btn btn-icon btn-secondary"
                    onClick={() => handleDeleteVendor(vendor.id)}
                    title="Delete vendor"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredVendors.length === 0 && (
          <div className="empty-state">
            <Users size={64} className="empty-state-icon" />
            <div className="empty-state-title">No vendors found</div>
            <p>Try adjusting your filters or add a new vendor.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Vendor">
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Vendor Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter vendor name"
              value={newVendor.name}
              onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={newVendor.category}
              onChange={(e) => setNewVendor({ ...newVendor, category: e.target.value })}
            >
              <option value="Landscaping">Landscaping</option>
              <option value="Construction">Construction</option>
              <option value="Plumbing">Plumbing</option>
              <option value="Electrical">Electrical</option>
              <option value="Painting">Painting</option>
              <option value="HVAC">HVAC</option>
              <option value="Pool Maintenance">Pool Maintenance</option>
              <option value="Roofing">Roofing</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Location</label>
            <select
              className="form-select"
              value={newVendor.location}
              onChange={(e) => setNewVendor({ ...newVendor, location: e.target.value })}
            >
              <option value="A">Location A</option>
              <option value="B">Location B</option>
              <option value="C">Location C</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              type="tel"
              className="form-input"
              placeholder="(555) 000-0000"
              value={newVendor.phone}
              onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              className="form-input"
              placeholder="vendor@email.com"
              value={newVendor.email}
              onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={newVendor.preferred}
                onChange={(e) => setNewVendor({ ...newVendor, preferred: e.target.checked })}
              />
              <span className="form-label" style={{ margin: 0 }}>Mark as Preferred Vendor</span>
            </label>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAddVendor}>Add Vendor</button>
        </div>
      </Modal>
    </div>
  );
};

// Projects Page
const Projects = ({ projects, setProjects, vendors }) => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '', location: 'A', status: 'open', assignedVendor: '', timeline: '', budget: ''
  });

  const filteredProjects = projects.filter(p => {
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesLocation = locationFilter === 'all' || p.location === locationFilter;
    return matchesStatus && matchesLocation;
  });

  const handleAddProject = () => {
    if (!newProject.title) return;

    const project = {
      ...newProject,
      id: Math.max(...projects.map(p => p.id)) + 1,
      updates: [],
      createdAt: new Date().toISOString().split('T')[0]
    };

    setProjects([...projects, project]);
    setNewProject({ title: '', location: 'A', status: 'open', assignedVendor: '', timeline: '', budget: '' });
    setIsModalOpen(false);
  };

  const updateProjectStatus = (id, status) => {
    setProjects(projects.map(p =>
      p.id === id ? { ...p, status } : p
    ));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Project Tracker</h1>
          <p className="page-subtitle">Monitor all ongoing and completed projects</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} />
          New Project
        </button>
      </div>

      <div className="page-content">
        <div className="filters-bar">
          <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select className="filter-select" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}>
            <option value="all">All Locations</option>
            <option value="A">Location A</option>
            <option value="B">Location B</option>
            <option value="C">Location C</option>
          </select>
        </div>

        <div className="grid-3">
          {filteredProjects.map(project => (
            <div key={project.id} className="project-card fade-in">
              <div className="project-header">
                <div>
                  <div className="project-title">{project.title}</div>
                  <div className="project-location">Location {project.location}</div>
                </div>
                <span className={`badge badge-${project.status}`}>
                  {project.status.replace('_', ' ')}
                </span>
              </div>

              <div className="project-details">
                <div className="project-detail">
                  <div className="project-detail-label">Vendor</div>
                  <div className="project-detail-value">{project.assignedVendor || 'Unassigned'}</div>
                </div>
                <div className="project-detail">
                  <div className="project-detail-label">Timeline</div>
                  <div className="project-detail-value">{project.timeline}</div>
                </div>
                <div className="project-detail">
                  <div className="project-detail-label">Budget</div>
                  <div className="project-detail-value">{project.budget}</div>
                </div>
                <div className="project-detail">
                  <div className="project-detail-label">Updates</div>
                  <div className="project-detail-value">{project.updates.length} updates</div>
                </div>
              </div>

              <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                {project.status === 'open' && (
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => updateProjectStatus(project.id, 'in_progress')}
                  >
                    Start Project
                  </button>
                )}
                {project.status === 'in_progress' && (
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => updateProjectStatus(project.id, 'completed')}
                  >
                    Mark Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="empty-state">
            <FolderKanban size={64} className="empty-state-icon" />
            <div className="empty-state-title">No projects found</div>
            <p>Create a new project to get started.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Project">
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Project Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter project title"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Location</label>
            <select
              className="form-select"
              value={newProject.location}
              onChange={(e) => setNewProject({ ...newProject, location: e.target.value })}
            >
              <option value="A">Location A</option>
              <option value="B">Location B</option>
              <option value="C">Location C</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Assign Vendor</label>
            <select
              className="form-select"
              value={newProject.assignedVendor}
              onChange={(e) => setNewProject({ ...newProject, assignedVendor: e.target.value })}
            >
              <option value="">Select vendor (optional)</option>
              {vendors.map(v => (
                <option key={v.id} value={v.name}>{v.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Timeline</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., 2 weeks"
              value={newProject.timeline}
              onChange={(e) => setNewProject({ ...newProject, timeline: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Budget</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., $5,000"
              value={newProject.budget}
              onChange={(e) => setNewProject({ ...newProject, budget: e.target.value })}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAddProject}>Create Project</button>
        </div>
      </Modal>
    </div>
  );
};

// Bidding Page
const Bidding = ({ projects, vendors }) => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [activeTab, setActiveTab] = useState('send');

  const openProjects = projects.filter(p => p.status === 'open');

  const toggleVendorSelection = (vendorId) => {
    setSelectedVendors(prev =>
      prev.includes(vendorId)
        ? prev.filter(id => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  const sendBidRequests = () => {
    if (!selectedProject || selectedVendors.length === 0) return;
    alert(`Bid requests sent to ${selectedVendors.length} vendor(s) for project "${selectedProject.title}"!`);
    setSelectedVendors([]);
    setSelectedProject(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bidding Engine</h1>
          <p className="page-subtitle">Request and compare vendor bids</p>
        </div>
      </div>

      <div className="page-content">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'send' ? 'active' : ''}`}
            onClick={() => setActiveTab('send')}
          >
            Send Bid Requests
          </button>
          <button
            className={`tab ${activeTab === 'compare' ? 'active' : ''}`}
            onClick={() => setActiveTab('compare')}
          >
            Compare Bids
          </button>
          <button
            className={`tab ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            Bid History
          </button>
        </div>

        {activeTab === 'send' && (
          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">1. Select Project</h3>
              </div>
              <div className="card-body">
                {openProjects.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {openProjects.map(project => (
                      <div
                        key={project.id}
                        onClick={() => setSelectedProject(project)}
                        style={{
                          padding: '16px',
                          borderRadius: '8px',
                          border: `2px solid ${selectedProject?.id === project.id ? 'var(--primary)' : 'var(--gray-200)'}`,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>{project.title}</div>
                        <div style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '4px' }}>
                          Location {project.location} | Budget: {project.budget}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: '24px' }}>
                    <p>No open projects available for bidding.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">2. Select Vendors</h3>
              </div>
              <div className="card-body">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {vendors.map(vendor => (
                    <label
                      key={vendor.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        border: `2px solid ${selectedVendors.includes(vendor.id) ? 'var(--primary)' : 'var(--gray-200)'}`,
                        cursor: 'pointer'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedVendors.includes(vendor.id)}
                        onChange={() => toggleVendorSelection(vendor.id)}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600 }}>{vendor.name}</div>
                        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
                          {vendor.category} | Rating: {vendor.rating}
                        </div>
                      </div>
                      {vendor.preferred && <span className="preferred-badge">Preferred</span>}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'send' && (
          <div style={{ marginTop: '24px', textAlign: 'right' }}>
            <button
              className="btn btn-primary"
              onClick={sendBidRequests}
              disabled={!selectedProject || selectedVendors.length === 0}
              style={{ opacity: (!selectedProject || selectedVendors.length === 0) ? 0.5 : 1 }}
            >
              <Send size={18} />
              Send Bid Requests ({selectedVendors.length})
            </button>
          </div>
        )}

        {activeTab === 'compare' && (
          <div>
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header">
                <h3 className="card-title">Building Exterior Painting - Bid Comparison</h3>
                <span className="badge badge-secondary">3 Vendors Contacted</span>
              </div>
              <div className="card-body">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
                  <div className="stat-card" style={{ padding: '16px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginBottom: '4px' }}>Lowest Bid</div>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--success)' }}>$13,800</div>
                  </div>
                  <div className="stat-card" style={{ padding: '16px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginBottom: '4px' }}>Highest Bid</div>
                    <div style={{ fontSize: '24px', fontWeight: 700 }}>$16,500</div>
                  </div>
                  <div className="stat-card" style={{ padding: '16px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginBottom: '4px' }}>Average</div>
                    <div style={{ fontSize: '24px', fontWeight: 700 }}>$15,150</div>
                  </div>
                  <div className="stat-card" style={{ padding: '16px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginBottom: '4px' }}>Responses</div>
                    <div style={{ fontSize: '24px', fontWeight: 700 }}>2/3</div>
                  </div>
                </div>

                <div className="bid-comparison-grid">
                  {bidRequests.filter(b => b.projectId === 3 && b.status === 'received').map(bid => (
                    <div key={bid.id} className={`bid-card ${bid.bidAmount === 13800 ? 'best' : ''}`}>
                      <span className="bid-label">Best Value</span>
                      <div className="bid-amount">${bid.bidAmount.toLocaleString()}</div>
                      <div className="bid-vendor">{bid.vendorName}</div>
                      <div style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '8px' }}>{bid.bidDetails}</div>
                      <button className="btn btn-sm btn-primary" style={{ marginTop: '16px', width: '100%' }}>
                        Accept Bid
                      </button>
                    </div>
                  ))}

                  <div className="bid-card" style={{ opacity: 0.6 }}>
                    <div style={{ fontSize: '14px', color: 'var(--gray-500)', marginBottom: '8px' }}>Awaiting Response</div>
                    <div className="bid-vendor">Quick Coat Inc</div>
                    <div style={{ fontSize: '13px', color: 'var(--gray-400)', marginTop: '8px' }}>Bid request sent Jan 20</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="card">
            <div className="card-body" style={{ padding: 0 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Vendors Contacted</th>
                    <th>Responses</th>
                    <th>Best Bid</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Building Exterior Painting</strong></td>
                    <td>3</td>
                    <td>2</td>
                    <td>$13,800</td>
                    <td><span className="badge badge-in_progress">In Review</span></td>
                  </tr>
                  <tr>
                    <td><strong>Pool Deck Renovation</strong></td>
                    <td>4</td>
                    <td>4</td>
                    <td>$7,200</td>
                    <td><span className="badge badge-completed">Awarded</span></td>
                  </tr>
                  <tr>
                    <td><strong>Lobby Renovation</strong></td>
                    <td>5</td>
                    <td>5</td>
                    <td>$22,500</td>
                    <td><span className="badge badge-completed">Awarded</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Admin Settings Page
const AdminSettings = ({ users, setUsers }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '', email: '', role: 'Supervisor', locations: ['A']
  });

  const handleAddUser = () => {
    if (!newUser.name || !newUser.email) return;

    const user = {
      ...newUser,
      id: Math.max(...users.map(u => u.id)) + 1,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setUsers([...users, user]);
    setNewUser({ name: '', email: '', role: 'Supervisor', locations: ['A'] });
    setIsModalOpen(false);
  };

  const handleDeleteUser = (id) => {
    if (users.find(u => u.id === id)?.role === 'Admin') {
      alert('Cannot delete admin user');
      return;
    }
    if (confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const toggleLocation = (location) => {
    setNewUser(prev => ({
      ...prev,
      locations: prev.locations.includes(location)
        ? prev.locations.filter(l => l !== location)
        : [...prev.locations, location]
    }));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Settings</h1>
          <p className="page-subtitle">Manage users and permissions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} />
          Add User
        </button>
      </div>

      <div className="page-content">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">User Management</h3>
            <span className="badge badge-secondary">{users.length} users</span>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Location Access</th>
                  <th>Created</th>
                  <th style={{ width: '100px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="user-avatar" style={{ width: '36px', height: '36px', fontSize: '14px' }}>
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{user.name}</div>
                          <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${user.role === 'Admin' ? 'badge-primary' : user.role === 'Manager' ? 'badge-secondary' : 'badge-warning'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {user.locations.map(loc => (
                          <span key={loc} className="badge badge-secondary">Location {loc}</span>
                        ))}
                      </div>
                    </td>
                    <td>{user.createdAt}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-icon btn-secondary" title="Edit">
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="btn btn-icon btn-secondary"
                          onClick={() => handleDeleteUser(user.id)}
                          title="Delete"
                          disabled={user.role === 'Admin'}
                          style={{ opacity: user.role === 'Admin' ? 0.5 : 1 }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid-3" style={{ marginTop: '24px' }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Role Permissions</h3>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '8px' }}>Administrator</div>
                  <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
                    Full access to all locations, user management, and system settings.
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '8px' }}>Manager</div>
                  <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
                    Access to assigned locations, can create projects and manage vendors.
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '8px' }}>Supervisor</div>
                  <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
                    Limited access, can view and update projects in assigned locations.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Locations</h3>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><strong>Location A</strong> - Main Property</span>
                  <span className="badge badge-success">Active</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><strong>Location B</strong> - North Campus</span>
                  <span className="badge badge-success">Active</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><strong>Location C</strong> - South Campus</span>
                  <span className="badge badge-success">Active</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Quick Stats</h3>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Total Users</span>
                  <strong>{users.length}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Admins</span>
                  <strong>{users.filter(u => u.role === 'Admin').length}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Managers</span>
                  <strong>{users.filter(u => u.role === 'Manager').length}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Supervisors</span>
                  <strong>{users.filter(u => u.role === 'Supervisor').length}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New User">
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter user's name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              className="form-input"
              placeholder="user@company.com"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Role</label>
            <select
              className="form-select"
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            >
              <option value="Manager">Manager</option>
              <option value="Supervisor">Supervisor</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Location Access</label>
            <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
              {['A', 'B', 'C'].map(loc => (
                <label key={loc} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={newUser.locations.includes(loc)}
                    onChange={() => toggleLocation(loc)}
                  />
                  <span>Location {loc}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAddUser}>Add User</button>
        </div>
      </Modal>
    </div>
  );
};

// Main App Component
function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [vendors, setVendors] = useState(initialVendors);
  const [projects, setProjects] = useState(initialProjects);
  const [users, setUsers] = useState(initialUsers);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'vendors', label: 'Vendors', icon: Users },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'bidding', label: 'Bidding', icon: Receipt },
    { id: 'admin', label: 'Admin Settings', icon: Settings }
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard vendors={vendors} projects={projects} />;
      case 'vendors':
        return <Vendors vendors={vendors} setVendors={setVendors} />;
      case 'projects':
        return <Projects projects={projects} setProjects={setProjects} vendors={vendors} />;
      case 'bidding':
        return <Bidding projects={projects} vendors={vendors} />;
      case 'admin':
        return <AdminSettings users={users} setUsers={setUsers} />;
      default:
        return <Dashboard vendors={vendors} projects={projects} />;
    }
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon">B</div>
            <span className="logo-text">BidWise</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => setCurrentPage(item.id)}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">JA</div>
            <div className="user-details">
              <div className="user-name">John Admin</div>
              <div className="user-role">Administrator</div>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
