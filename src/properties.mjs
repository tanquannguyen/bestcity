// These examples are shared across the landing page, search results and detail routes.
export const properties = [
  {
    id: 1,
    title: 'Modern Villa with Pool',
    price: {
      usd: 850000,
      eth: 425
    },
    location: 'Beverly Hills, CA',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
    type: 'villa',
    roi: '7.2%',
    metrics: {
      totalInvestors: 142,
      funded: '89%',
      minInvestment: '$10',
      monthlyIncome: '$520',
      appreciation: '4.5%'
    },
    status: 'Active Investment',
    features: ['Pool', 'Smart Home', 'Solar Panels'],
    tokenDetails: {
      totalTokens: 85000,
      availableTokens: 9350,
      tokenPrice: '$10'
    }
  },
  {
    id: 2,
    title: 'Luxury Penthouse',
    price: {
      usd: 1200000,
      eth: 600
    },
    location: 'Manhattan, NY',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
    type: 'apartment',
    roi: '6.8%',
    metrics: {
      totalInvestors: 203,
      funded: '95%',
      minInvestment: '$10',
      monthlyIncome: '$680',
      appreciation: '5.2%'
    },
    status: 'Almost Funded',
    features: ['Doorman', 'Gym', 'Terrace'],
    tokenDetails: {
      totalTokens: 120000,
      availableTokens: 6000,
      tokenPrice: '$10'
    }
  },
  {
    id: 3,
    title: 'Waterfront Estate',
    price: {
      usd: 2100000,
      eth: 1050
    },
    location: 'Miami Beach, FL',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
    type: 'house',
    roi: '7.5%',
    metrics: {
      totalInvestors: 89,
      funded: '45%',
      minInvestment: '$10',
      monthlyIncome: '$1200',
      appreciation: '6.1%'
    },
    status: 'New Listing',
    features: ['Waterfront', 'Dock', 'Wine Cellar'],
    tokenDetails: {
      totalTokens: 210000,
      availableTokens: 115500,
      tokenPrice: '$10'
    }
  }
];

export function propertyForId(id) {
  return properties.find(property => String(property.id) === id);
}
