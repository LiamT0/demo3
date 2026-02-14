// Projects API Netlify Function
// Provides CRUD operations for project management

// Demo project data
let projects = [
  { id: 1, title: "Pool Deck Renovation", location: "A", status: "in_progress", assignedVendor: "Precision Landscaping Co.", timeline: "2 weeks", budget: "$8,500", updates: ["Materials ordered", "Started demolition"], createdAt: "2024-01-15" },
  { id: 2, title: "Emergency Pipe Repair", location: "C", status: "completed", assignedVendor: "Elite Plumbing Solutions", timeline: "3 days", budget: "$1,200", updates: ["Diagnosed issue", "Replaced section", "Tested system"], createdAt: "2024-01-10" },
  { id: 3, title: "Building Exterior Painting", location: "B", status: "open", assignedVendor: null, timeline: "3 weeks", budget: "$15,000", updates: ["Sent bid requests"], createdAt: "2024-01-20" },
  { id: 4, title: "Lobby Renovation", location: "A", status: "in_progress", assignedVendor: "BuildRight Construction", timeline: "4 weeks", budget: "$25,000", updates: ["Design approved", "Permits obtained"], createdAt: "2024-01-05" },
  { id: 5, title: "HVAC System Upgrade", location: "C", status: "open", assignedVendor: null, timeline: "2 weeks", budget: "$12,000", updates: [], createdAt: "2024-01-22" }
];

export default async (req, context) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers });
  }

  const url = new URL(req.url);
  const pathParts = url.pathname.split('/').filter(Boolean);
  const projectId = pathParts.length > 2 ? parseInt(pathParts[2]) : null;
  const isUpdatesEndpoint = pathParts.includes('updates');

  try {
    // GET all projects or single project
    if (req.method === 'GET') {
      if (projectId) {
        const project = projects.find(p => p.id === projectId);
        if (!project) {
          return new Response(JSON.stringify({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Project not found' }
          }), { status: 404, headers });
        }
        return new Response(JSON.stringify({ success: true, data: project }), { status: 200, headers });
      }

      // Apply filters
      let filtered = [...projects];
      const location = url.searchParams.get('location');
      const status = url.searchParams.get('status');

      if (location) filtered = filtered.filter(p => p.location === location);
      if (status) filtered = filtered.filter(p => p.status === status);

      return new Response(JSON.stringify({ success: true, data: filtered }), { status: 200, headers });
    }

    // POST - Create project or add update
    if (req.method === 'POST') {
      const body = await req.json();

      // Adding update to existing project
      if (projectId && isUpdatesEndpoint) {
        const projectIndex = projects.findIndex(p => p.id === projectId);
        if (projectIndex === -1) {
          return new Response(JSON.stringify({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Project not found' }
          }), { status: 404, headers });
        }

        const { updateText } = body;
        if (!updateText) {
          return new Response(JSON.stringify({
            success: false,
            error: { code: 'VALIDATION_ERROR', message: 'Update text is required' }
          }), { status: 400, headers });
        }

        projects[projectIndex].updates.push(updateText);
        return new Response(JSON.stringify({
          success: true,
          data: {
            projectId,
            updateText,
            createdAt: new Date().toISOString()
          }
        }), { status: 201, headers });
      }

      // Creating new project
      const { title, location, status = 'open', assignedVendor, timeline, budget } = body;

      if (!title) {
        return new Response(JSON.stringify({
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Title is required' }
        }), { status: 400, headers });
      }

      const newProject = {
        id: Math.max(...projects.map(p => p.id)) + 1,
        title,
        location: location || 'A',
        status,
        assignedVendor: assignedVendor || null,
        timeline: timeline || '',
        budget: budget || '',
        updates: [],
        createdAt: new Date().toISOString().split('T')[0]
      };

      projects.push(newProject);
      return new Response(JSON.stringify({ success: true, data: newProject }), { status: 201, headers });
    }

    // PUT - Update project
    if (req.method === 'PUT' && projectId) {
      const projectIndex = projects.findIndex(p => p.id === projectId);
      if (projectIndex === -1) {
        return new Response(JSON.stringify({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Project not found' }
        }), { status: 404, headers });
      }

      const body = await req.json();
      projects[projectIndex] = { ...projects[projectIndex], ...body, id: projectId };
      return new Response(JSON.stringify({ success: true, data: projects[projectIndex] }), { status: 200, headers });
    }

    // DELETE - Remove project
    if (req.method === 'DELETE' && projectId) {
      const projectIndex = projects.findIndex(p => p.id === projectId);
      if (projectIndex === -1) {
        return new Response(JSON.stringify({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Project not found' }
        }), { status: 404, headers });
      }

      projects.splice(projectIndex, 1);
      return new Response(JSON.stringify({ success: true, message: 'Project deleted successfully' }), { status: 200, headers });
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Internal server error' }
    }), { status: 500, headers });
  }
};

export const config = {
  path: "/api/projects/*"
};
