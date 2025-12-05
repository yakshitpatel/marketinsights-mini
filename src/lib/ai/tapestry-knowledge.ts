export interface TapestrySegmentInfo {
  code: string;
  name: string;
  lifemodeGroup: string;
  urbanizationGroup: string;
  shortDescription: string;
  demographics: {
    medianAge?: string;
    medianIncome?: string;
    householdType?: string;
    educationLevel?: string;
  };
  traits: string[];
  mediaPreferences: string[];
  shoppingBehavior: string[];
}

export const TAPESTRY_SEGMENTS: Record<string, TapestrySegmentInfo> = {
  "1A": {
    code: "1A",
    name: "Top Tier",
    lifemodeGroup: "Affluent Estates",
    urbanizationGroup: "Principal Urban Centers",
    shortDescription:
      "The wealthiest Tapestry segment, Top Tier residents earn more than three times the US household income. They have the purchasing power to indulge any choice; many top tier  residents are still working.",
    demographics: {
      medianAge: "45-54",
      medianIncome: "$200,000+",
      householdType: "Married couples, no children",
      educationLevel: "Graduate degree",
    },
    traits: [
      "Highest income segment",
      "Established professionals",
      "Value quality and exclusivity",
      "Tech-savvy",
      "Health-conscious",
    ],
    mediaPreferences: [
      "Premium streaming services",
      "Financial publications",
      "Travel magazines",
      "LinkedIn",
    ],
    shoppingBehavior: [
      "Luxury brands",
      "High-end retailers",
      "Organic and specialty foods",
      "Premium services",
    ],
  },
  "1B": {
    code: "1B",
    name: "Professional Pride",
    lifemodeGroup: "Affluent Estates",
    urbanizationGroup: "Metro Cities",
    shortDescription:
      "Professional Pride residents are well-educated career professionals who have climbed the corporate ladder. They live in older, established neighborhoods with a mix of single-family homes.",
    demographics: {
      medianAge: "40-50",
      medianIncome: "$150,000+",
      householdType: "Married couples with children",
      educationLevel: "Bachelor's or higher",
    },
    traits: [
      "Career-focused",
      "Family-oriented",
      "Community involved",
      "Education-valued",
      "Financially secure",
    ],
    mediaPreferences: [
      "News apps",
      "Business podcasts",
      "Sports channels",
      "Facebook",
    ],
    shoppingBehavior: [
      "Quality over price",
      "Name brands",
      "Online shopping",
      "Warehouse clubs",
    ],
  },
  "1C": {
    code: "1C",
    name: "Boomburbs",
    lifemodeGroup: "Affluent Estates",
    urbanizationGroup: "Suburban Periphery",
    shortDescription:
      "Boomburbs residents live in the suburbs of suburbs, in newer neighborhoods in newer cities. These families with children prefer the newest housing, the ## largest houses.",
    demographics: {
      medianAge: "35-45",
      medianIncome: "$125,000+",
      householdType: "Married couples with young children",
      educationLevel: "Bachelor's degree",
    },
    traits: [
      "Family-first",
      "Newer home preference",
      "Active lifestyle",
      "Tech-integrated homes",
      "Community-focused",
    ],
    mediaPreferences: [
      "Streaming services",
      "Family-oriented content",
      "Social media",
      "YouTube",
    ],
    shoppingBehavior: [
      "Big box stores",
      "Online retailers",
      "Family-sized purchases",
      "Kid-focused products",
    ],
  },
  "2A": {
    code: "2A",
    name: "Urban Chic",
    lifemodeGroup: "Uptown Individuals",
    urbanizationGroup: "Principal Urban Centers",
    shortDescription:
      "Urban Chic residents live in the trendiest neighborhoods of the largest metropolitan areas. They are young, educated professionals that embrace city life.",
    demographics: {
      medianAge: "30-40",
      medianIncome: "$100,000+",
      householdType: "Singles and couples, no children",
      educationLevel: "Bachelor's or higher",
    },
    traits: [
      "Trendsetting",
      "Environmentally conscious",
      "Culturally engaged",
      "Fitness-focused",
      "Early adopters",
    ],
    mediaPreferences: [
      "Instagram",
      "Podcasts",
      "Streaming music",
      "Digital news",
    ],
    shoppingBehavior: [
      "Local boutiques",
      "Sustainable brands",
      "Experiential purchases",
      "Food delivery apps",
    ],
  },
  "3A": {
    code: "3A",
    name: "Laptops and Lattes",
    lifemodeGroup: "Uptown Individuals",
    urbanizationGroup: "Metro Cities",
    shortDescription:
      "Laptops and Lattes are well-educated young professionals who live in trendy neighborhoods on the urban fringe. They are more likely to rent than own.",
    demographics: {
      medianAge: "25-35",
      medianIncome: "$75,000+",
      householdType: "Singles and roommates",
      educationLevel: "Bachelor's degree",
    },
    traits: [
      "Mobile lifestyle",
      "Coffee culture",
      "Work-life balance seekers",
      "Social networkers",
      "Experience-driven",
    ],
    mediaPreferences: [
      "TikTok",
      "Twitter/X",
      "Spotify",
      "YouTube",
    ],
    shoppingBehavior: [
      "Convenience-focused",
      "Subscription services",
      "Local coffee shops",
      "Fast casual dining",
    ],
  },
  "5B": {
    code: "5B",
    name: "In Style",
    lifemodeGroup: "GenXurban",
    urbanizationGroup: "Urban Periphery",
    shortDescription:
      "In Style residents are professional couples living in older suburban homes. They maintain a comfortable lifestyle with focus on home and family.",
    demographics: {
      medianAge: "45-55",
      medianIncome: "$85,000",
      householdType: "Married couples, older children",
      educationLevel: "Some college to Bachelor's",
    },
    traits: [
      "Home-centered",
      "Quality-conscious",
      "Established routines",
      "Value-oriented",
      "Brand loyal",
    ],
    mediaPreferences: [
      "Network TV",
      "Facebook",
      "Email newsletters",
      "Local news",
    ],
    shoppingBehavior: [
      "Department stores",
      "Home improvement stores",
      "Traditional retailers",
      "Sales and promotions",
    ],
  },
  "6A": {
    code: "6A",
    name: "Green Acres",
    lifemodeGroup: "Cozy Country Living",
    urbanizationGroup: "Rural",
    shortDescription:
      "Green Acres residents live in rural areas throughout the country. They are avid do-it-yourselfers who value self-sufficiency and outdoor activities.",
    demographics: {
      medianAge: "45-55",
      medianIncome: "$65,000",
      householdType: "Married couples",
      educationLevel: "High school to some college",
    },
    traits: [
      "Self-reliant",
      "Outdoor enthusiasts",
      "DIY mindset",
      "Traditional values",
      "Pet owners",
    ],
    mediaPreferences: [
      "Country music radio",
      "Outdoor TV channels",
      "Facebook",
      "Local newspapers",
    ],
    shoppingBehavior: [
      "Farm supply stores",
      "Walmart",
      "Auto parts stores",
      "Hardware stores",
    ],
  },
  "8A": {
    code: "8A",
    name: "Bright Young Professionals",
    lifemodeGroup: "Middle Ground",
    urbanizationGroup: "Metro Cities",
    shortDescription:
      "Bright Young Professionals is a large market of young, educated, working professionals. They live active social lives in metro areas with moderate incomes.",
    demographics: {
      medianAge: "25-35",
      medianIncome: "$55,000",
      householdType: "Singles and young couples",
      educationLevel: "Bachelor's degree",
    },
    traits: [
      "Career-building",
      "Socially active",
      "Budget-conscious",
      "Digital natives",
      "Fitness-minded",
    ],
    mediaPreferences: [
      "Instagram",
      "Streaming services",
      "Podcasts",
      "Reddit",
    ],
    shoppingBehavior: [
      "Target",
      "Amazon",
      "Fast fashion",
      "Discount retailers",
    ],
  },
  "9B": {
    code: "9B",
    name: "Golden Years",
    lifemodeGroup: "Senior Styles",
    urbanizationGroup: "Suburban Periphery",
    shortDescription:
      "Golden Years residents are retired seniors living in suburban homes. They are comfortable, active, and enjoy their free time with travel and hobbies.",
    demographics: {
      medianAge: "65+",
      medianIncome: "$45,000",
      householdType: "Married couples and singles",
      educationLevel: "High school to Bachelor's",
    },
    traits: [
      "Active retirees",
      "Health-focused",
      "Value-seekers",
      "Loyal customers",
      "Community-oriented",
    ],
    mediaPreferences: [
      "Cable TV",
      "Print newspapers",
      "Facebook",
      "Email",
    ],
    shoppingBehavior: [
      "Pharmacies",
      "Grocery stores",
      "Senior discounts",
      "Catalog shopping",
    ],
  },
  "11B": {
    code: "11B",
    name: "Young and Restless",
    lifemodeGroup: "Midtown Singles",
    urbanizationGroup: "Metro Cities",
    shortDescription:
      "Young and Restless are young, mobile, and starting out. Most live alone or with a roommate in apartments. They work in service and entry-level jobs.",
    demographics: {
      medianAge: "20-30",
      medianIncome: "$35,000",
      householdType: "Singles and roommates",
      educationLevel: "Some college",
    },
    traits: [
      "Mobile lifestyle",
      "Budget-constrained",
      "Social media focused",
      "Entertainment seekers",
      "Value-conscious",
    ],
    mediaPreferences: [
      "TikTok",
      "Instagram",
      "Streaming services",
      "Gaming",
    ],
    shoppingBehavior: [
      "Dollar stores",
      "Fast food",
      "Discount retailers",
      "Secondhand shopping",
    ],
  },
  "12C": {
    code: "12C",
    name: "Family Foundations",
    lifemodeGroup: "Hometown",
    urbanizationGroup: "Small Towns",
    shortDescription:
      "Family Foundations are young families living in small towns and rural areas. They are hardworking and family-focused with modest incomes.",
    demographics: {
      medianAge: "30-40",
      medianIncome: "$45,000",
      householdType: "Married couples with young children",
      educationLevel: "High school to some college",
    },
    traits: [
      "Family-first",
      "Hardworking",
      "Community-rooted",
      "Practical",
      "Faith-oriented",
    ],
    mediaPreferences: [
      "Facebook",
      "Country music",
      "Network TV",
      "YouTube",
    ],
    shoppingBehavior: [
      "Walmart",
      "Dollar stores",
      "Family restaurants",
      "Practical purchases",
    ],
  },
  "14A": {
    code: "14A",
    name: "Military Proximity",
    lifemodeGroup: "Next Wave",
    urbanizationGroup: "Suburban Periphery",
    shortDescription:
      "Military Proximity consists of young families and singles living near military bases. They are diverse, mobile, and adapt to frequent relocations.",
    demographics: {
      medianAge: "25-35",
      medianIncome: "$50,000",
      householdType: "Young families and singles",
      educationLevel: "Some college",
    },
    traits: [
      "Adaptable",
      "Diverse",
      "Mobile",
      "Community-building",
      "Practical",
    ],
    mediaPreferences: [
      "Social media",
      "Streaming services",
      "Military-focused content",
      "Gaming",
    ],
    shoppingBehavior: [
      "PX/BX stores",
      "National chains",
      "Online shopping",
      "Value-focused",
    ],
  },
};

export function getSegmentInfo(code: string): TapestrySegmentInfo | undefined {
  return TAPESTRY_SEGMENTS[code];
}

export function getAllSegmentCodes(): string[] {
  return Object.keys(TAPESTRY_SEGMENTS);
}

export function getSegmentsByLifemodeGroup(
  group: string
): TapestrySegmentInfo[] {
  return Object.values(TAPESTRY_SEGMENTS).filter(
    (s) => s.lifemodeGroup === group
  );
}

export function buildSegmentContext(codes: string[]): string {
  const segments = codes
    .map((code) => getSegmentInfo(code))
    .filter((s): s is TapestrySegmentInfo => s !== undefined);

  return segments
    .map(
      (s) => `
Segment ${s.code} - ${s.name}
Lifemode: ${s.lifemodeGroup} | Urbanization: ${s.urbanizationGroup}
Description: ${s.shortDescription}
Demographics: Age ${s.demographics.medianAge}, Income ${s.demographics.medianIncome}, ${s.demographics.householdType}
Key Traits: ${s.traits.join(", ")}
Media: ${s.mediaPreferences.join(", ")}
Shopping: ${s.shoppingBehavior.join(", ")}
`.trim()
    )
    .join("\n\n---\n\n");
}
