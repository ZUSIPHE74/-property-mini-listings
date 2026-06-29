export default function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 200;
    res.end();
    return;
  }

  const properties = [
    {
      id: 1,
      title: "Sea View Apartment",
      location: "Camps Bay",
      price: 1800,
      type: "Apartment",
      available: true,
      bedrooms: 2,
      bathrooms: 1,
      rating: 4.8,
      description: "A gorgeous sea view apartment located right on the beachfront in Camps Bay. Enjoy breathtaking sunsets, a short walk to top-tier restaurants, and modern beachside comfort.",
      amenities: ["Sea View", "Wi-Fi", "Pool", "Parking", "Aircon"],
      image: "https://images.unsplash.com/photo-1501183638710-841dd1904471?w=800"
    },
    {
      id: 2,
      title: "Modern Studio",
      location: "City Centre",
      price: 950,
      type: "Studio",
      available: false,
      bedrooms: 1,
      bathrooms: 1,
      rating: 4.5,
      description: "Sleek, minimalist studio apartment in the heart of Cape Town. Featuring ultra-fast fiber internet and state-of-the-art security, this space is ideal for business travelers or digital nomads.",
      amenities: ["Wi-Fi", "Elevator", "Gym access", "Security"],
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800"
    },
    {
      id: 3,
      title: "Luxury Villa",
      location: "Constantia",
      price: 5000,
      type: "Villa",
      available: true,
      bedrooms: 4,
      bathrooms: 3.5,
      rating: 4.9,
      description: "An exquisite estate nestled in the historic vineyards of Constantia. This luxury villa features private landscaped gardens, a large heated swimming pool, and premium entertainment areas.",
      amenities: ["Private Pool", "Wi-Fi", "Landscaped Garden", "Wine Cellar", "BBQ Area", "Security"],
      image: "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800"
    },
    {
      id: 4,
      title: "Cozy Cottage",
      location: "Hout Bay",
      price: 1200,
      type: "Cottage",
      available: true,
      bedrooms: 2,
      bathrooms: 2,
      rating: 4.7,
      description: "A rustic, tranquil cottage tucked away in Hout Bay. Surrounded by nature, it features an indoor fireplace, private patio, and offers a peaceful escape from the hustle and bustle of city life.",
      amenities: ["Fireplace", "Wi-Fi", "Patio", "Mountain Views", "Pet Friendly"],
      image: "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=800"
    }
  ];

  res.statusCode = 200;
  res.json(properties);
}
