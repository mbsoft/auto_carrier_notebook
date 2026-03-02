const fs = require('fs');
const path = require('path');

// Midwest regions with realistic coordinates
const midwestRegions = {
  OH: { name: 'Ohio', cities: ['Columbus', 'Cleveland', 'Cincinnati', 'Toledo', 'Akron', 'Dayton', 'Canton', 'Youngstown'], latRange: [39.5, 41.7], lngRange: [-84.8, -80.5] },
  IN: { name: 'Indiana', cities: ['Indianapolis', 'Fort Wayne', 'Evansville', 'South Bend', 'Bloomington', 'Muncie', 'Gary', 'Terre Haute'], latRange: [37.8, 41.8], lngRange: [-88.0, -84.8] },
  IL: { name: 'Illinois', cities: ['Chicago', 'Springfield', 'Peoria', 'Rockford', 'Naperville', 'Joliet', 'Aurora', 'Champaign'], latRange: [37.0, 42.5], lngRange: [-91.5, -87.0] },
  MI: { name: 'Michigan', cities: ['Detroit', 'Grand Rapids', 'Flint', 'Lansing', 'Ann Arbor', 'Kalamazoo', 'Dearborn', 'Westland'], latRange: [42.0, 48.3], lngRange: [-90.4, -83.4] },
  WI: { name: 'Wisconsin', cities: ['Milwaukee', 'Madison', 'Green Bay', 'Kenosha', 'Racine', 'Appleton', 'Waukesha'], latRange: [42.5, 46.8], lngRange: [-92.9, -86.8] },
  PA: { name: 'Pennsylvania', cities: ['Pittsburgh', 'Philadelphia', 'Erie', 'Allentown', 'Scranton', 'Reading', 'Harrisburg'], latRange: [39.7, 42.3], lngRange: [-80.5, -74.9] },
  MO: { name: 'Missouri', cities: ['St. Louis', 'Kansas City', 'Springfield', 'Jefferson City', 'Columbia'], latRange: [36.5, 40.6], lngRange: [-95.8, -89.1] },
  KY: { name: 'Kentucky', cities: ['Louisville', 'Lexington', 'Bowling Green', 'Covington', 'Paducah', 'Owensboro'], latRange: [36.5, 39.1], lngRange: [-88.6, -81.9] }
};

// Brand-specific dealer names (realistic prefixes)
const dealerPrefixes = {
  acura: ['Crown', 'Miller', 'Germain', 'Tony', 'Lakeshore', 'Eastside', 'Westside', 'Metro', 'North', 'South', 'Central'],
  toyota: ['Toyota', 'Sunrise', 'Sunset', 'Valley', 'Prime', 'Motor', 'Auto', 'Champion', 'Prestige', 'Crown', 'Park'],
  ford: ['Bob', 'Al', 'Dave', 'Ken', 'Mike', 'Pat', 'Ray', 'Chet', 'Carl', 'Jack', 'Jim', 'Valley', 'Reliable']
};

function getRandomCoordinate(min, max) {
  return (Math.random() * (max - min) + min).toFixed(6);
}

function generateDealers(count, brand, states) {
  const dealers = [];
  const stateList = Array.isArray(states) ? states : [states];
  
  for (let i = 0; i < count; i++) {
    // Select random state from the list
    const state = stateList[Math.floor(Math.random() * stateList.length)];
    const region = midwestRegions[state];
    
    // Select random city from state
    const city = region.cities[Math.floor(Math.random() * region.cities.length)];
    
    // Generate coordinates within state bounds
    const lat = getRandomCoordinate(region.latRange[0], region.latRange[1]);
    const lng = getRandomCoordinate(region.lngRange[0], region.lngRange[1]);
    
    // Generate dealer name
    const prefix = dealerPrefixes[brand][Math.floor(Math.random() * dealerPrefixes[brand].length)];
    const dealerName = brand.charAt(0).toUpperCase() + brand.slice(1);
    const suffix = `${city.split(',')[0]}`;
    const name = `${prefix} ${dealerName} of ${suffix}`;
    
    // Generate street address
    const streetNum = Math.floor(Math.random() * 9000) + 1000;
    const streets = ['Main', 'Oak', 'Elm', 'Park', 'Center', 'Grand', 'Washington', 'Lincoln', 'Jefferson', 'Madison'];
    const street = streets[Math.floor(Math.random() * streets.length)];
    const streetType = ['St', 'Ave', 'Blvd', 'Way', 'Drive', 'Road'][Math.floor(Math.random() * 6)];
    const streetAddress = `${streetNum} ${street} ${streetType}`;
    
    dealers.push({
      id: `${brand}-${String(i + 1).padStart(4, '0')}`,
      name: name,
      address: {
        streetAddress: streetAddress,
        addressLocality: city,
        addressRegion: state
      },
      geo: {
        latitude: lat,
        longitude: lng
      }
    });
  }
  
  return dealers;
}

// Generate dealer files
const outputDir = '/sessions/zen-kind-rubin/atp-optimizer/public/data';

// Acura dealers: 50 in OH, IN, IL, MI
const acuraDealers = generateDealers(50, 'acura', ['OH', 'IN', 'IL', 'MI']);
fs.writeFileSync(
  path.join(outputDir, 'normalized-acura.json'),
  JSON.stringify(acuraDealers, null, 2)
);
console.log(`Generated ${acuraDealers.length} Acura dealers`);

// Toyota dealers: 75 in OH, IN, IL, MI, WI, PA
const toyotaDealers = generateDealers(75, 'toyota', ['OH', 'IN', 'IL', 'MI', 'WI', 'PA']);
fs.writeFileSync(
  path.join(outputDir, 'normalized-toyota.json'),
  JSON.stringify(toyotaDealers, null, 2)
);
console.log(`Generated ${toyotaDealers.length} Toyota dealers`);

// Ford dealers: 100 across OH, IN, IL, MI, WI, PA, MO, KY
const fordDealers = generateDealers(100, 'ford', ['OH', 'IN', 'IL', 'MI', 'WI', 'PA', 'MO', 'KY']);
fs.writeFileSync(
  path.join(outputDir, 'normalized-ford.json'),
  JSON.stringify(fordDealers, null, 2)
);
console.log(`Generated ${fordDealers.length} Ford dealers`);

console.log('\nAll dealer JSON files generated successfully!');
console.log(`Files created in: ${outputDir}`);
