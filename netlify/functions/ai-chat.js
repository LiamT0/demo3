// AI Chat Netlify Function
// This function provides AI-powered vendor search capabilities

// Demo vendor data (in production, this would come from a database)
const vendors = [
  { id: 1, name: "Precision Landscaping Co.", category: "Landscaping", location: "A", phone: "(555) 123-4567", email: "info@precisionland.com", preferred: true, rating: 4.8, completedProjects: 23 },
  { id: 2, name: "BuildRight Construction", category: "Construction", location: "A", phone: "(555) 234-5678", email: "contact@buildright.com", preferred: true, rating: 4.9, completedProjects: 45 },
  { id: 3, name: "Aqua Pool Services", category: "Pool Maintenance", location: "B", phone: "(555) 345-6789", email: "service@aquapool.com", preferred: false, rating: 4.5, completedProjects: 12 },
  { id: 4, name: "Elite Plumbing Solutions", category: "Plumbing", location: "C", phone: "(555) 456-7890", email: "help@eliteplumbing.com", preferred: true, rating: 4.7, completedProjects: 67 },
  { id: 5, name: "ProPaint Masters", category: "Painting", location: "B", phone: "(555) 567-8901", email: "quotes@propaint.com", preferred: false, rating: 4.6, completedProjects: 34 },
  { id: 6, name: "Sparks Electric", category: "Electrical", location: "A", phone: "(555) 678-9012", email: "service@sparkselectric.com", preferred: true, rating: 4.8, completedProjects: 56 },
  { id: 7, name: "Cool Air HVAC", category: "HVAC", location: "C", phone: "(555) 789-0123", email: "info@coolairhvac.com", preferred: false, rating: 4.4, completedProjects: 28 }
];

// Category keywords for matching
const categoryKeywords = {
  'landscaping': ['landscape', 'landscaping', 'garden', 'patio', 'outdoor', 'yard', 'lawn', 'tree', 'pool deck'],
  'construction': ['construction', 'build', 'renovate', 'renovation', 'remodel', 'lobby'],
  'plumbing': ['plumb', 'pipe', 'leak', 'water', 'drain', 'toilet', 'faucet'],
  'painting': ['paint', 'painting', 'color', 'wall', 'exterior'],
  'electrical': ['electric', 'electrical', 'wiring', 'outlet', 'light'],
  'hvac': ['hvac', 'air conditioning', 'ac', 'heating', 'cooling', 'ventilation'],
  'pool maintenance': ['pool', 'swim', 'water treatment']
};

function processQuery(query, location = null) {
  const lowerQuery = query.toLowerCase();
  let matchedVendors = [...vendors];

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

  // Filter by location if specified
  const locationMatch = lowerQuery.match(/location\s*([abc])/i);
  const filterLocation = locationMatch ? locationMatch[1].toUpperCase() : location;
  if (filterLocation) {
    matchedVendors = matchedVendors.filter(v => v.location === filterLocation);
  }

  // Prioritize preferred vendors and sort by rating
  matchedVendors.sort((a, b) => {
    if (a.preferred && !b.preferred) return -1;
    if (!a.preferred && b.preferred) return 1;
    return b.rating - a.rating;
  });

  if (matchedVendors.length === 0) {
    return {
      message: "I couldn't find any vendors matching your criteria. Try broadening your search or adding new vendors to the system.",
      vendors: [],
      suggestedActions: []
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
    vendors: matchedVendors.slice(0, 5),
    suggestedActions: matchedVendors.length > 0 ? [
      { type: 'send_bid_request', vendorIds: matchedVendors.slice(0, 3).map(v => v.id) },
      { type: 'create_project', title: `New ${matchedCategory || 'General'} Project` }
    ] : []
  };
}

export default async (req, context) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const body = await req.json();
    const { message, location } = body;

    if (!message) {
      return new Response(JSON.stringify({ error: 'Message is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = processQuery(message, location);

    return new Response(JSON.stringify({
      success: true,
      data: result
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const config = {
  path: "/api/ai-chat"
};
