// Vendors API Netlify Function
// Provides CRUD operations for vendor management

// Demo vendor data
let vendors = [
  { id: 1, name: "Precision Landscaping Co.", category: "Landscaping", location: "A", phone: "(555) 123-4567", email: "info@precisionland.com", preferred: true, rating: 4.8, completedProjects: 23 },
  { id: 2, name: "BuildRight Construction", category: "Construction", location: "A", phone: "(555) 234-5678", email: "contact@buildright.com", preferred: true, rating: 4.9, completedProjects: 45 },
  { id: 3, name: "Aqua Pool Services", category: "Pool Maintenance", location: "B", phone: "(555) 345-6789", email: "service@aquapool.com", preferred: false, rating: 4.5, completedProjects: 12 },
  { id: 4, name: "Elite Plumbing Solutions", category: "Plumbing", location: "C", phone: "(555) 456-7890", email: "help@eliteplumbing.com", preferred: true, rating: 4.7, completedProjects: 67 },
  { id: 5, name: "ProPaint Masters", category: "Painting", location: "B", phone: "(555) 567-8901", email: "quotes@propaint.com", preferred: false, rating: 4.6, completedProjects: 34 },
  { id: 6, name: "Sparks Electric", category: "Electrical", location: "A", phone: "(555) 678-9012", email: "service@sparkselectric.com", preferred: true, rating: 4.8, completedProjects: 56 },
  { id: 7, name: "Cool Air HVAC", category: "HVAC", location: "C", phone: "(555) 789-0123", email: "info@coolairhvac.com", preferred: false, rating: 4.4, completedProjects: 28 }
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
  const vendorId = pathParts.length > 2 ? parseInt(pathParts[2]) : null;

  try {
    // GET all vendors or single vendor
    if (req.method === 'GET') {
      if (vendorId) {
        const vendor = vendors.find(v => v.id === vendorId);
        if (!vendor) {
          return new Response(JSON.stringify({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Vendor not found' }
          }), { status: 404, headers });
        }
        return new Response(JSON.stringify({ success: true, data: vendor }), { status: 200, headers });
      }

      // Apply filters
      let filtered = [...vendors];
      const location = url.searchParams.get('location');
      const category = url.searchParams.get('category');
      const preferred = url.searchParams.get('preferred');
      const search = url.searchParams.get('search');

      if (location) filtered = filtered.filter(v => v.location === location);
      if (category) filtered = filtered.filter(v => v.category.toLowerCase() === category.toLowerCase());
      if (preferred !== null) filtered = filtered.filter(v => v.preferred === (preferred === 'true'));
      if (search) {
        const term = search.toLowerCase();
        filtered = filtered.filter(v =>
          v.name.toLowerCase().includes(term) ||
          v.category.toLowerCase().includes(term)
        );
      }

      return new Response(JSON.stringify({ success: true, data: filtered }), { status: 200, headers });
    }

    // POST - Create vendor
    if (req.method === 'POST') {
      const body = await req.json();
      const { name, category, location, phone, email, preferred = false } = body;

      if (!name || !email) {
        return new Response(JSON.stringify({
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Name and email are required' }
        }), { status: 400, headers });
      }

      const newVendor = {
        id: Math.max(...vendors.map(v => v.id)) + 1,
        name,
        category: category || 'Other',
        location: location || 'A',
        phone: phone || '',
        email,
        preferred,
        rating: 0,
        completedProjects: 0
      };

      vendors.push(newVendor);
      return new Response(JSON.stringify({ success: true, data: newVendor }), { status: 201, headers });
    }

    // PUT - Update vendor
    if (req.method === 'PUT' && vendorId) {
      const vendorIndex = vendors.findIndex(v => v.id === vendorId);
      if (vendorIndex === -1) {
        return new Response(JSON.stringify({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Vendor not found' }
        }), { status: 404, headers });
      }

      const body = await req.json();
      vendors[vendorIndex] = { ...vendors[vendorIndex], ...body, id: vendorId };
      return new Response(JSON.stringify({ success: true, data: vendors[vendorIndex] }), { status: 200, headers });
    }

    // DELETE - Remove vendor
    if (req.method === 'DELETE' && vendorId) {
      const vendorIndex = vendors.findIndex(v => v.id === vendorId);
      if (vendorIndex === -1) {
        return new Response(JSON.stringify({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Vendor not found' }
        }), { status: 404, headers });
      }

      vendors.splice(vendorIndex, 1);
      return new Response(JSON.stringify({ success: true, message: 'Vendor deleted successfully' }), { status: 200, headers });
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
  path: "/api/vendors/*"
};
