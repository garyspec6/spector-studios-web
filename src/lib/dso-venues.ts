/**
 * Venues copied from https://dso-orphe.ca/hub/venues-with-accessibility-features
 * (screening and production category pages plus each venue detail page, Dec 10 2026).
 * Coordinates: dso-map = marker JSON on the DSO page; nominatim = OpenStreetMap Nominatim
 * using the listed name and city when DSO had no map pin. Do not invent features.
 */

export const DSO_VENUES_SOURCE_URL =
  "https://dso-orphe.ca/hub/venues-with-accessibility-features";

export type DsoVenueKind = "screening" | "production";
export type DsoGeocode = "dso-map" | "nominatim" | "unplaced";

export type DsoFeatureGroup = {
  group: string;
  items: string[];
};

export type DsoVenue = {
  id: string;
  name: string;
  address: string;
  kinds: DsoVenueKind[];
  lat: number | null;
  lng: number | null;
  sourceUrl: string;
  features: DsoFeatureGroup[];
  additional: string;
  geocode: DsoGeocode;
  geocodeQuery?: string;
  geocodeNote?: string;
  parkingNote?: string;
};

export const DSO_VENUES: DsoVenue[] = [
  {
    "id": "aceartinc",
    "name": "Aceartinc",
    "address": "206 Princess St, Winnipeg, MB R3B 0T2, Canada",
    "kinds": [
      "production"
    ],
    "lat": 49.9014618,
    "lng": -97.142788,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/aceartinc",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Accessible",
          "Wheel chair entrance located at the entrance of 216 Princess. Requires telephoning the gallery for access. Single level space."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      }
    ],
    "additional": "Gallery phone number is 204-944-9763",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Wheel chair entrance located at the entrance of 216 Princess. Requires telephoning the gallery for access. Single level space."
  },
  {
    "id": "annex",
    "name": "Annex",
    "address": "823 Seymour St, Vancouver, BC V6B 3L4, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.280504,
    "lng": -123.1243079,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/annex",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Accessible",
          "There is paid parking in the building with no access to an elevator"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "This venue is under 200 seats, seating can be reconfigured to cabaret style seating.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "There is paid parking in the building with no access to an elevator"
  },
  {
    "id": "ausgang-plaza",
    "name": "Ausgang Plaza",
    "address": "6524 Rue St-Hubert, Montréal, QC H2S 2J3, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 45.5362284,
    "lng": -73.6064885,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/ausgang-plaza",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 100 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "bar-le-ritz-pdb",
    "name": "Bar Le Ritz PDB",
    "address": "Montreal, QC",
    "kinds": [
      "production"
    ],
    "lat": 45.5327345,
    "lng": -73.6203593,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/bar-le-ritz-pdb",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Stop",
          "Transit within 500 m",
          "Public Transit Accessible",
          "Parking is street parking. Is is redily available after 5pm."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Accessible Entrance",
          "Accessible Path to all Floors",
          "Full Access to Public Areas",
          "Full Accessible Path to Staff Areas"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room"
        ]
      }
    ],
    "additional": "",
    "geocode": "nominatim",
    "geocodeQuery": "Bar Le Ritz, Montreal, QC, Canada",
    "geocodeNote": "OpenStreetMap Nominatim. Full listed name Bar Le Ritz PDB returned no result; Bar Le Ritz plus Montreal (city on the DSO listing) matched Le Ritz, 179 Rue Jean-Talon Ouest. Street is from Nominatim, not DSO.",
    "parkingNote": "Parking is street parking. Is is redily available after 5pm."
  },
  {
    "id": "bell-performing-arts-centre",
    "name": "Bell Performing Arts Centre",
    "address": "6250 144 St, Surrey, BC V3X 1A1, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.1162835,
    "lng": -122.8255149,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/bell-performing-arts-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Stop",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "biodome-espace-pour-la-vie",
    "name": "Biodome (Espace pour la vie)",
    "address": "4101 Sherbrooke St E, Montreal, QC H1T 4B5, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.5567247,
    "lng": -73.5588501,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/biodome-espace-pour-la-vie",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "biosphere-espace-pour-la-vie",
    "name": "Biosphere (Espace pour la vie)",
    "address": "4101 Sherbrooke St E, Montreal, QC H1T 4B5, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.5567247,
    "lng": -73.5588501,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/biosphere-espace-pour-la-vie",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "Certification Kéroul complète (2020)",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "blueshore-financial-centre-for-performing-arts",
    "name": "BlueShore Financial Centre for Performing Arts",
    "address": "2055 Purcell Way, North Vancouver, BC V7J 3H5, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.3179487,
    "lng": -123.0212541,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/blueshore-financial-centre-for-performing-arts",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "Patrons that cannot navigate stairs need to sit in the front row. all other seats have steps (with handrails)",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "c2-centre-for-craft",
    "name": "C2 Centre for Craft",
    "address": "329 Cumberland Ave, Winnipeg, MB R3B 1T2, Canada",
    "kinds": [
      "production"
    ],
    "lat": 49.8962954,
    "lng": -97.1480873,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/c2-centre-for-craft",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 100 m",
          "Transit within 500 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "canadian-museum-for-human-rights",
    "name": "Canadian Museum for Human Rights",
    "address": "85 Israel Asper Wy, Winnipeg, MB R3C 0L5, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.890746,
    "lng": -97.1335201,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/canadian-museum-for-human-rights",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible",
          "We have accessibility parking available at no cost however anyone not require accessibility use will be directed to paid parking which is not provided by the Canadian Museum for Human Rights."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Interior Power Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Visual",
          "Emergency Alert: Audible",
          "Wayfinding Options",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "We have accessibility parking available at no cost however anyone not require accessibility use will be directed to paid parking which is not provided by the Canadian Museum for Human Rights."
  },
  {
    "id": "casa-del-popolo",
    "name": "Casa Del Popolo",
    "address": "4873 Boul. Saint-Laurent, Montréal, QC H2T 1R6, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.5221988,
    "lng": -73.5931324,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/casa-del-popolo",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "centre-dart-les-perceides",
    "name": "Centre d'art Les Perceides",
    "address": "162 route 132 Ouest, Percé, Quebec G0C 2L0, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 48.5222546,
    "lng": -64.2182056,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/centre-dart-les-perceides",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Parking is available when purchasing a movie ticket online."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Parking is available when purchasing a movie ticket online."
  },
  {
    "id": "charles-bailey-theatre",
    "name": "Charles Bailey Theatre",
    "address": "1501 Cedar Ave, Trail, BC V1R 4C7, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.0943399,
    "lng": -117.7094917,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/charles-bailey-theatre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Designated Accessible Parking",
          "Transit within 500 m",
          "Public Transit Accessible",
          "On street parking only",
          "2 spaces at front entrance."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Signs"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Hearing Loop"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room",
          "Booth"
        ]
      }
    ],
    "additional": "Our theatre is located in a building built in 1923. We are working with the building owner to make our space accessible to everyone.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "On street parking only, 2 spaces at front entrance."
  },
  {
    "id": "chilliwack-cultural-centre-hub-international-theatre",
    "name": "Chilliwack Cultural Centre: HUB International Theatre",
    "address": "9201 Corbould St, Chilliwack, BC V2P 4A6, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.1701594,
    "lng": -121.9671741,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/chilliwack-cultural-centre-hub-international-theatre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 500 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "cinema-beaubien",
    "name": "Cinema Beaubien",
    "address": "2396 Rue Beaubien E, Montréal, QC H2G 1N1, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 45.5479891,
    "lng": -73.594626,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/cinema-beaubien",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      }
    ],
    "additional": "All the seats in rooms 2, 3, 4, and 5 have armrests that can be raised to allow larger people to sit comfortably.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "cinema-beaumont",
    "name": "Cinema Beaumont",
    "address": "2396 Rue Beaubien E, Montréal, QC H2G 1N1, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 45.5479891,
    "lng": -73.594626,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/cinema-beaumont",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 500 m",
          "Street parking in front of the building. The square in front of the entrance door of the cinema is a parking lot reserved for people with disabilities"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Street parking in front of the building. The square in front of the entrance door of the cinema is a parking lot reserved for people with disabilities"
  },
  {
    "id": "cinema-du-musee",
    "name": "Cinema du Musee",
    "address": "1379a Sherbrooke St W, Montreal, QC H3G 1K3, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 45.4987914,
    "lng": -73.5825712,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/cinema-du-musee",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Stop",
          "There is no parking",
          "but there is a drop-off area right in front of the cinema that is accessible to everyone. People can park on nearby streets."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Power Washroom Door",
          "Interior Power Doors",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors",
          "Full Access to Public Areas"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options",
          "Signs"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Listening Devices",
          "Fidelio",
          "Captiview"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage"
        ]
      }
    ],
    "additional": "I think I've done the trick, if you have any other questions or if some things are unclear, you can contact us directly at 514-316-5665 ext. 401, a member of the management will be able to answer your questions. Feel free to leave a message if we can't answer, we will get back to you as soon as possible. Thank you very much and look forward to :)!",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "There is no parking, but there is a drop-off area right in front of the cinema that is accessible to everyone. People can park on nearby streets."
  },
  {
    "id": "cinema-du-parc",
    "name": "Cinema du Parc",
    "address": "3575 Park Ave, Montreal, QC H2X 3P9, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 45.5103227,
    "lng": -73.5775782,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/cinema-du-parc",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 500 m"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Accessible Path to all Floors",
          "Full Access to Public Areas"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Booth"
        ]
      }
    ],
    "additional": "Here are the details of the accessibility that has been made by kéroul. We have had renovations since then, the disabled toilet is now compliant, there is only the electric door opening system which should be completed soon.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "cinema-public",
    "name": "Cinema Public",
    "address": "505 Rue Jean-Talon E, Montréal, QC H2R 1T6, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 45.5393299,
    "lng": -73.6167246,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/cinema-public",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible",
          "Via Lajeunesse Street"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Via Lajeunesse Street"
  },
  {
    "id": "clayoquot-sound-theatre",
    "name": "Clayoquot Sound Theatre",
    "address": "380 Campbell St, Tofino, BC V0R 2Z0, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 49.1529791,
    "lng": -125.9074036,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/clayoquot-sound-theatre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 100 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Power Washroom Door",
          "Interior Power Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room",
          "Booth",
          "Grid",
          "Other Technical Areas"
        ]
      }
    ],
    "additional": "One floor, no elevated stage. Front row seat are movable to allow people using a wheel chair to be seated with audience.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "community-digital-arts-hub",
    "name": "Community Digital Arts Hub",
    "address": "460 Saint-Catherine St W, Montreal, QC H3B 1A7, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.5050606,
    "lng": -73.5704177,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/community-digital-arts-hub",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Elevator / Lift",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "Ramp is 9 degree incline and must be set up by two people prior to event, therefore must be reserved ahead of time.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "conseil-des-arts-de-montreal",
    "name": "Conseil des arts de Montreal",
    "address": "1210 Sherbrooke St E, Montreal, QC H2L 1L9, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.5225116,
    "lng": -73.5675348,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/conseil-des-arts-de-montreal",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "cspace-marda-loop-cspace-projects",
    "name": "cSPACE Marda Loop (cSPACE Projects)",
    "address": "1721 29 Ave SW, Calgary, AB T2T 1P5, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 51.0272919,
    "lng": -114.1032863,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/cspace-marda-loop-cspace-projects",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Interior Power Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Signs",
          "Tactile Indicators"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Listening Devices",
          "Captioning"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Green Room"
        ]
      }
    ],
    "additional": "cSPACE is always seeking to improve our accessible spaces, and would welcome feedback on our space. Despite being a heritage building, we pride ourselves on working with our clients to support the needs of their event, as well as making sure everyone feels welcome and safe.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "denman-island-community-hall",
    "name": "Denman Island Community Hall",
    "address": "1196 NW Rd, Denman Island, BC V0R 1T0, Canada",
    "kinds": [
      "production"
    ],
    "lat": 49.5363082,
    "lng": -124.819618,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/denman-island-community-hall",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "The ferry is public",
          "though there is no consistent public bus service on the island. It does happen in the summer now",
          "and it is a short distance from the ferry landing on Denman"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Dressing Room",
          "Green Room",
          "Booth"
        ]
      }
    ],
    "additional": "Our venue is a 110 year old community hall, so lack a lot of the technical attributes that a larger venue in the city would have. Though the space is not too large, and is used for concerts, filming, theater, movie screenings, etc. We have a strong but small community that will continue to do what we can to make our spaces accessible to all, and have many people to help when needed. Our community is also largely of retirement age, and will continue to try and make things more accessible with the funding we can get to continue to modernize the hall.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "The ferry is public, though there is no consistent public bus service on the island. It does happen in the summer now, and it is a short distance from the ferry landing on Denman"
  },
  {
    "id": "ea-rawlinson-centre-for-the-arts",
    "name": "EA Rawlinson Centre for the Arts",
    "address": "142 12 St W, Prince Albert, SK S6V 3B5, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 53.2023583,
    "lng": -105.7611023,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/ea-rawlinson-centre-for-the-arts",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Listening Devices"
        ]
      }
    ],
    "additional": "Wheelchair seating: 4 on each side of the lower bowl. Removable seating upstairs (that requires notice) Row E is accessible through the side door, we currently bring people with challenges in mobility through this door so they do not have to do the stairs, etc. This area is also for people with visual disabilities. We have accommodated patrons who communicate with us, and ensure they are seated early, and safely We have added greeters and ushers to this side door to assist with this.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "espace-libre",
    "name": "Espace Libre",
    "address": "1945 Rue Fullum, Montréal, QC H2K 3N3, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 45.5303503,
    "lng": -73.5568221,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/espace-libre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 500 m"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Signs"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Grid"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "filmpei",
    "name": "FilmPEI",
    "address": "57 Watts Ave, Charlottetown, PE C1E 2B7, Canada",
    "kinds": [
      "production"
    ],
    "lat": 46.2652893,
    "lng": -63.1735201,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/filmpei",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 500 m"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "gabriola-theatre-centre",
    "name": "Gabriola Theatre Centre",
    "address": "1475 Peterson Rd, Gabriola, BC V8K 1E1, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 49.1507898,
    "lng": -123.728986,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/gabriola-theatre-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 500 m",
          "There is a public bus on the island",
          "but it does not drive down the street the theatre is located on."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "There is a public bus on the island, but it does not drive down the street the theatre is located on."
  },
  {
    "id": "insectarium-espace-pour-la-vie",
    "name": "Insectarium (Espace pour la vie)",
    "address": "4101 Sherbrooke St E, Montreal, QC H1T 4B5, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.5567247,
    "lng": -73.5588501,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/insectarium-espace-pour-la-vie",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "Certification Kéroul complète (2022)",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "j-a-deseve-cinema",
    "name": "J.A. DeSeve Cinema",
    "address": "1400 Maisonneuve Blvd W, Montreal, QC H3G 1M8, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 45.4968776,
    "lng": -73.5806123,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/j-a-deseve-cinema",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 500 m"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Accessible Path to all Floors",
          "Full Access to Public Areas"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options",
          "Staircase Tactile Indicators"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "jardin-botanique-espace-pour-la-vie",
    "name": "Jardin botanique (Espace pour la vie)",
    "address": "4101 Sherbrooke St E, Montreal, QC H1T 4B5, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.5567247,
    "lng": -73.5588501,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/jardin-botanique-espace-pour-la-vie",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "Certification Kéroul partielle (2020)",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "john-hopkins-regina-soundstage",
    "name": "John Hopkins Regina Soundstage",
    "address": "John Hopkins Regina Soundstage, 1831 College Ave, Regina, SK S4P 4V5, Canada",
    "kinds": [
      "production"
    ],
    "lat": 50.4400383,
    "lng": -104.6106488,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/john-hopkins-regina-soundstage",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 500 m",
          "Public Transit Accessible",
          "Our office is located in a building with the following accessibility features:: Accessible parking spaces: Ramp at the west entrance",
          "including handrails: Push‑button automatic door openers at the building entrances: Elevator access to all floors: Accessible washrooms on all levels of the building"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options",
          "Signs",
          "Maps"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "We strive to ensure a welcoming environment for everyone. Our office has Accessibility Champions. Accessibility Champions are trained staff who support accessible service delivery. Call 306‑798‑9800 and ask to speak with one of our Accessibility Champions, or email This email address is being protected from spambots. You need JavaScript enabled to view it.. You are welcome to make accommodation requests at any time."
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room"
        ]
      }
    ],
    "additional": "If you require special accommodations, have questions about accessing the building, or would like to discuss your needs in advance of a visit, please don't hesitate to reach out. We respect your privacy. Information about accessibility needs or accommodation requests is shared only with our Accessibility Champions and with staff who need the information to arrange or deliver accessible service.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Our office is located in a building with the following accessibility features:: Accessible parking spaces: Ramp at the west entrance, including handrails: Push‑button automatic door openers at the building entrances: Elevator access to all floors: Accessible washrooms on all levels of the building"
  },
  {
    "id": "kwanlin-dun-cultural-centre",
    "name": "Kwanlin Dun Cultural Centre",
    "address": "1171 Front St, Whitehorse, YT Y1A 2C6, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 60.7248314,
    "lng": -135.0552716,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/kwanlin-dun-cultural-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible",
          "Regular",
          "Elder",
          "and Accessible parking"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "We are a only floor venue with large hallways and an accessible washroom. The front entrance has an accessible automatic door feature. The Whitehorse public library connected to us has an elevator to access the stop floor of the library.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Regular, Elder, and Accessible parking"
  },
  {
    "id": "la-cinemathique-quebecoise",
    "name": "La Cinemathique quebecoise",
    "address": "335 Boul. de Maisonneuve E, Montréal, QC H2X 1K1, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 45.5144551,
    "lng": -73.5648326,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/la-cinemathique-quebecoise",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 100 m"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options",
          "Signs",
          "Tactile Indicators"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Fidelio",
          "Captiview"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "la-maison-des-artistes-visuels-francophones",
    "name": "La Maison des artistes visuels francophones",
    "address": "101-219 Provencher Blvd, Winnipeg, MB R2H 0G4, Canada",
    "kinds": [
      "production"
    ],
    "lat": 49.8929334,
    "lng": -97.1233099,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/la-maison-des-artistes-visuels-francophones",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 100 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "We are an art gallery that can be used as a meeting place, a creative space, or a rehearsal venue.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "la-nesra",
    "name": "La Nesra",
    "address": "2020 William St, Montreal, QC H3J 1N1, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.4854293,
    "lng": -73.5711445,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/la-nesra",
    "features": [],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "la-place-des-arts",
    "name": "La place des arts",
    "address": "175 Saint-Catherine St W, Montreal, QC H2X 1Z8, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 45.5080338,
    "lng": -73.568266,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/la-place-des-arts",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Stop"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Audio Description",
          "Listening Devices"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "le-theatre-le-diamant",
    "name": "Le theatre Le Diamant",
    "address": "966 Rue Saint-Jean, Québec, QC G1R 1R5, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 46.8128103,
    "lng": -71.2167482,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/le-theatre-le-diamant",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 100 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Tactile Indicators"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Audio Description",
          "Listening Devices",
          "Captioning"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room",
          "Booth",
          "Other Technical Areas"
        ]
      }
    ],
    "additional": "We have a Kéroul evaluation. We offer training every year to our reception staff: Kéroul, by the AQEPA and other training to give them the necessary tools to welcome this clientele as they should.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "lumiere-film-studios",
    "name": "Lumiere Film Studios",
    "address": "20329 Logan Ave, Langley, BC V3A 7A3, Canada",
    "kinds": [
      "production"
    ],
    "lat": 49.1095532,
    "lng": -122.6611558,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/lumiere-film-studios",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "mai-montreal-arts-interculturels",
    "name": "MAI: Montreal arts interculturels",
    "address": "3680 Rue Jeanne-Mance #412, Montreal, Quebec H2X 2K5, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 45.5115673,
    "lng": -73.5787542,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/mai-montreal-arts-interculturels",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Designated Accessible Parking",
          "Transit within 500 m",
          "Three curbside parking spaces are reserved for people with disabilities."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Accessible Path to all Floors",
          "Full Access to Public Areas"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Signs"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Audio Description"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room",
          "Booth",
          "Grid",
          "Other Technical Areas"
        ]
      }
    ],
    "additional": "All our spaces are accessible to people with reduced mobility. Ticket at $20 for audiences of diversity of ability. Ticket at $0 for accompanying persons. Deaf and hard of hearing audience Deaf artists in the program Shows performed in sign language (LSQ and/or ASL) Presence of LSQ and/or ASL interpreters before and after the shows Deaf cultural mediator from the MAI to the pre-show exchange animation Guided tours of the exhibitions in LSQ and ASL Vibrotactile pillows to access the sounds of the show in the form of direct vibrations. Blind and semi-sighted public Dance performances with live audio description and tactile tour (in collaboration with Danse-Cité). All regular MAI staff have received RAAMM sighted guide techniques training",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Three curbside parking spaces are reserved for people with disabilities."
  },
  {
    "id": "manitoba-production-centre",
    "name": "Manitoba Production Centre",
    "address": "1350 Pacific Ave, Winnipeg, MB R3E 1G6, Canada",
    "kinds": [
      "production"
    ],
    "lat": 49.9113522,
    "lng": -97.1857364,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/manitoba-production-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room"
        ]
      }
    ],
    "additional": "Facility was built in the 1990's: main floor is reasonably accessible but the 2nd floor offices are not; main floor does have lots of rooms that can be repurposed to be an office; main floor including entrance and the studio do not require any stairs. Carp shop / make up / kitchen / dressing rooms / studio / entrance are all on the main floor.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "manitoba-theatre-for-young-people",
    "name": "Manitoba Theatre for Young People",
    "address": "2 Forks Market Rd, Winnipeg, MB R3C 4X1, Canada",
    "kinds": [
      "production"
    ],
    "lat": 49.8882568,
    "lng": -97.1333828,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/manitoba-theatre-for-young-people",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Transit within 100 m",
          "When you arrive",
          "communicate your license plate number to our front desk staff. We will enter it into the FNP data base and you will receive three hours of free parking after the entry is made. Parking is available in the parkade to the north of the building as well as the parking lots south of MTYP and behind Inn at the Forks."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door",
          "Interior Power Doors",
          "Power Entrance DoorsPower Entrance Doors",
          "Full Access to Public Areas",
          "Full Accessible Path to Staff Areas"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Signs",
          "Maps"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Listening Devices"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room",
          "Booth",
          "Grid"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "When you arrive, communicate your license plate number to our front desk staff. We will enter it into the FNP data base and you will receive three hours of free parking after the entry is made. Parking is available in the parkade to the north of the building as well as the parking lots south of MTYP and behind Inn at the Forks."
  },
  {
    "id": "margo-fournier-arts-centre",
    "name": "Margo Fournier Arts Centre",
    "address": "1010 Central Ave, Prince Albert, SK S6V 4V5, Canada",
    "kinds": [
      "production"
    ],
    "lat": 53.2036919,
    "lng": -105.7563919,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/margo-fournier-arts-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Stop",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "mary-winspear-centre",
    "name": "Mary Winspear Centre",
    "address": "2243 Beacon Ave, Sidney, BC V8L 1W9, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 48.6483474,
    "lng": -123.4102955,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/mary-winspear-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 500 m"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Signs"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "metro-cinema",
    "name": "Metro Cinema",
    "address": "8712 109 St NW, Edmonton, AB T6G 1E9, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 53.5231166,
    "lng": -113.5148926,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/metro-cinema",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Power Washroom Door",
          "Power Entrance DoorsPower Entrance Doors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "moose-jaw-centre-for-arts-culture",
    "name": "Moose Jaw Centre for Arts & Culture",
    "address": "217 Main St N, Moose Jaw, SK S6H 0W1, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 50.3922924,
    "lng": -105.5368223,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/moose-jaw-centre-for-arts-culture",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 500 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Signs",
          "Maps"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Listen Technologies"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room",
          "Grid",
          "Other Technical Areas"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "new-brunswick-filmmakers-co-operative",
    "name": "New Brunswick Filmmakers' Co-operative",
    "address": "732 Charlotte St, Fredericton, NB E3B 1M5, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.9558811,
    "lng": -66.6417705,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/new-brunswick-filmmakers-co-operative",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 500 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Power Entrance DoorsPower Entrance Doors"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "northern-arts-and-cultural-centre",
    "name": "Northern Arts and Cultural Centre",
    "address": "Yellowknife, NT",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 62.4522642,
    "lng": -114.3612762,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/northern-arts-and-cultural-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Stop",
          "Transit within 100 m",
          "Public Transit Accessible",
          "Parking lot available with 2 accessible parking spots. An additional 2 accessible parking spots can be found in an alternative lot."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Accessible Entrance",
          "Power Entrance DoorsPower Entrance Doors",
          "Full Access to Public Areas"
        ]
      }
    ],
    "additional": "",
    "geocode": "nominatim",
    "geocodeQuery": "NACC Yellowknife",
    "geocodeNote": "OpenStreetMap Nominatim. Full listed name with Yellowknife returned no result; NACC Theatre, Yellowknife matched. Street is from Nominatim, not DSO.",
    "parkingNote": "Parking lot available with 2 accessible parking spots. An additional 2 accessible parking spots can be found in an alternative lot."
  },
  {
    "id": "parc-jean-drapeau",
    "name": "parc Jean-Drapeau",
    "address": "Montreal, QC",
    "kinds": [
      "production"
    ],
    "lat": 45.5139989,
    "lng": -73.5364055,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/parc-jean-drapeau",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible",
          "Several parking lots"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Several parking lots"
  },
  {
    "id": "planetarium-espace-pour-la-vie",
    "name": "Planetarium (Espace pour la vie)",
    "address": "4101 Sherbrooke St E, Montreal, QC H1T 4B5, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.5567247,
    "lng": -73.5588501,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/planetarium-espace-pour-la-vie",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "platform-centre-for-photographic-digital-arts",
    "name": "PLATFORM centre for photographic + digital arts",
    "address": "100 Arthur St, Winnipeg, MB R3B 1H3, Canada",
    "kinds": [
      "production"
    ],
    "lat": 49.8980306,
    "lng": -97.1434566,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/platform-centre-for-photographic-digital-arts",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Accessible",
          "Street parking."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door",
          "Interior Power Doors",
          "Full Access to Public Areas"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Street parking."
  },
  {
    "id": "port-theatre",
    "name": "Port Theatre",
    "address": "125 Front St, Nanaimo, BC V9R 6Z4, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.1658851,
    "lng": -123.9380364,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/port-theatre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Designated Accessible Parking",
          "Public Transit Stop",
          "Transit within 100 m",
          "Public Transit Accessible",
          "There is a loading zone that can be used for a small number of cars if not being used for equipment loading. There is a civic parkade with paid parking attached to the theatre. The parkade does have designated spaces."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Visual",
          "Emergency Alert: Audible"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "There is a loading zone that can be used for a small number of cars if not being used for equipment loading. There is a civic parkade with paid parking attached to the theatre. The parkade does have designated spaces."
  },
  {
    "id": "prairie-theatre-exchange",
    "name": "Prairie Theatre Exchange",
    "address": "300 Portage Ave, Winnipeg, MB R3C 5S4, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.8925056,
    "lng": -97.148595,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/prairie-theatre-exchange",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Interior Power Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room"
        ]
      }
    ],
    "additional": "PTE's facility is fully accessible, including the Box Office (wheelchair-height window), washrooms, lobby and lounge. Because the first row of seats in PTE's theatre is level with the stage (you actually sit with your feet on the stage floor), there is easy access for those who are unable to climb stairs, as well as several wheelchair spots. Railings are in place to assist those who need the help to climb stairs. Our second level, where our boardroom is located, is accessible with a lift. Virtual tours are available on our website here: https://www.pte.mb.ca/beyond-the-stage/facility-rentals",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "regina-performing-arts-centre",
    "name": "Regina Performing Arts Centre",
    "address": "1077 Angus St, Regina, SK S4T 1Y5, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 50.462591,
    "lng": -104.6219905,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/regina-performing-arts-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 100 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "remai-modern",
    "name": "Remai Modern",
    "address": "102 Spadina Crescent E, Saskatoon, SK S7K 0L3, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 52.1231151,
    "lng": -106.6722961,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/remai-modern",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 500 m",
          "Public Transit Accessible",
          "We have a paid underground parking lot."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door",
          "Interior Power Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "We collaborate with more than 60 community organizations to continue to improve accessibility at the museum for a wide range of communities. We offer a variety of tours for different visitor needs including low-sensory tours, described tours, and tours in additional languages. We offer free wheelchairs for visitors to use while at the museum.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "We have a paid underground parking lot."
  },
  {
    "id": "revelstoke-performing-arts-centre",
    "name": "Revelstoke Performing Arts Centre",
    "address": "1007 Vernon Ave, Revelstoke, BC V0E 2S0, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 50.990916,
    "lng": -118.2018373,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/revelstoke-performing-arts-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "rotary-centre-for-the-arts",
    "name": "Rotary Centre for the Arts",
    "address": "421 Cawston Ave, Kelowna, BC V1Y 6Z1, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.8913384,
    "lng": -119.4997202,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/rotary-centre-for-the-arts",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Transit within 500 m",
          "3 accessible spots."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Elevator / Lift"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "For accessible theatre seating, please book well in advance for shows as seating is limited.. For questions contact TheBoxOffice.ca.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "3 accessible spots."
  },
  {
    "id": "salle-francois-brassard",
    "name": "Salle Francois Brassard",
    "address": "2505 Rue Saint-Hubert, Jonquière, QC G7X 5M7, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 48.4061696,
    "lng": -71.2504124,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/salle-francois-brassard",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Yes (paid on working days between 8am and 5pm)"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Yes (paid on working days between 8am and 5pm)"
  },
  {
    "id": "saskatchewan-science-centre",
    "name": "Saskatchewan Science Centre",
    "address": "2903 Powerhouse Dr, Regina, SK S4S 7L3, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 50.4329567,
    "lng": -104.5967304,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/saskatchewan-science-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Stop",
          "Public Transit Accessible",
          "Free parking"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Maps"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Free parking"
  },
  {
    "id": "scotiabank-dance-centre",
    "name": "Scotiabank Dance Centre",
    "address": "677 Davie St, Vancouver, BC V6B 2G6, Canada",
    "kinds": [
      "production"
    ],
    "lat": 49.2770749,
    "lng": -123.1282901,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/scotiabank-dance-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options",
          "Signs",
          "Maps",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "There is a passenger drop-off/pick-up area in front of the building.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "societe-des-arts-technologiques",
    "name": "Societe des arts technologiques",
    "address": "1201 Boul. Saint-Laurent, Montréal, QC H2X 1K4, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 45.5095808,
    "lng": -73.5653514,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/societe-des-arts-technologiques",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 100 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Signs"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "southern-alberta-art-gallery",
    "name": "Southern Alberta Art Gallery",
    "address": "601 3 Ave S, Lethbridge, AB T1J 0H4, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 49.6962174,
    "lng": -112.8411744,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/southern-alberta-art-gallery",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Designated Accessible Parking",
          "Transit within 100 m",
          "Public Transit Accessible",
          "Paid parking is available downtown around the Gallery during the daytime",
          "and free parking is available evenings and weekends."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors",
          "Full Access to Public Areas"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Paid parking is available downtown around the Gallery during the daytime, and free parking is available evenings and weekends."
  },
  {
    "id": "studio-303",
    "name": "Studio 303",
    "address": "372 Rue Sainte-Catherine O, Montréal, QC, Canada",
    "kinds": [
      "production"
    ],
    "lat": 45.5058071,
    "lng": -73.5699626,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/studio-303",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 500 m",
          "Place-des-Arts metro station",
          "bus lines 465 and 480 at the corner of Bleury and Sainte-Catherine."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door",
          "Power Entrance DoorsPower Entrance Doors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Place-des-Arts metro station, bus lines 465 and 480 at the corner of Bleury and Sainte-Catherine."
  },
  {
    "id": "sukanen-ship-pioneer-village-museum",
    "name": "Sukanen Ship Pioneer Village Museum",
    "address": "7FJ6+JX, Moose Jaw, SK S0H 0N0, Canada",
    "kinds": [
      "production"
    ],
    "lat": 50.2807867,
    "lng": -105.5401014,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/sukanen-ship-pioneer-village-museum",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "the-broadway-theatre",
    "name": "The Broadway Theatre",
    "address": "715 Broadway Ave, Saskatoon, SK S7N 1B3, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 52.1183832,
    "lng": -106.658854,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/the-broadway-theatre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Transit within 100 m",
          "Public Transit Accessible",
          "Street parking is available",
          "but no particular parking dedicated to the theatre."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom",
          "Interior Power Doors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options",
          "Signs"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage"
        ]
      }
    ],
    "additional": "We have volunteers/staff that help usher people to their seats if need be, and have a dedicated wheelchair area where people with wheelchairs can sit and see the stage, or people with walkers can put their walkers so the aisles are free to walk in, in accordance to our fire safety laws.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Street parking is available, but no particular parking dedicated to the theatre."
  },
  {
    "id": "the-citadel-theatre",
    "name": "The Citadel Theatre",
    "address": "9828 101A Ave, Edmonton, AB T5J 3C6, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 53.5430153,
    "lng": -113.4904807,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/the-citadel-theatre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Public Transit Accessible",
          "There is paid underground and street parking near the venue"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door",
          "Interior Power Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "We offer an Accessible Performance Series. https://citadeltheatre.com/accessibility/accessible-performances/",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "There is paid underground and street parking near the venue"
  },
  {
    "id": "the-hangar-flight-museum",
    "name": "The Hangar Flight Museum",
    "address": "4629 McCall Way NE, Calgary, AB T2E 7H1, Canada",
    "kinds": [
      "production"
    ],
    "lat": 51.0944246,
    "lng": -114.0162542,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/the-hangar-flight-museum",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Accessible",
          "Abundant parking is available."
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Power Entrance DoorsPower Entrance Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Signs",
          "Maps"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Abundant parking is available."
  },
  {
    "id": "the-military-museums",
    "name": "The Military Museums",
    "address": "4520 Crowchild Trl SW, Calgary, AB T2T 6E8, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 51.0135655,
    "lng": -114.117493,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/the-military-museums",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 500 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Interior Power Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "the-rachel-browne-theatre",
    "name": "The Rachel Browne Theatre",
    "address": "601-211 Bannatyne Ave, Winnipeg, MB R3B 1B6, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.8980584,
    "lng": -97.1419604,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/the-rachel-browne-theatre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 500 m",
          "Public Transit Accessible",
          "There are city parking lots in front of and behind the building (McKim: Lot #212)",
          "211 Bannatyne Ave",
          "Winnipeg"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Interior Power Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "There are city parking lots in front of and behind the building (McKim: Lot #212), 211 Bannatyne Ave, Winnipeg"
  },
  {
    "id": "the-vic-theatre",
    "name": "The Vic Theatre",
    "address": "Victoria, BC",
    "kinds": [
      "screening"
    ],
    "lat": 48.4224677,
    "lng": -123.3661879,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/the-vic-theatre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Stop",
          "Transit within 100 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Elevator / Lift",
          "Universal Washroom",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Signs",
          "Maps"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Listening Devices",
          "Captioning"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Booth"
        ]
      }
    ],
    "additional": "",
    "geocode": "nominatim",
    "geocodeQuery": "The Vic Theatre, Victoria, BC, Canada",
    "geocodeNote": "OpenStreetMap Nominatim, using the venue name and city listed on DSO ORPHE. The listing has no street address."
  },
  {
    "id": "theatre-denise-pelletier",
    "name": "Theatre Denise-Pelletier",
    "address": "4353 St Catherine St E, Montreal, QC H1V 1X9, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 45.551394,
    "lng": -73.5364066,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/theatre-denise-pelletier",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Stop",
          "Transit within 100 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Universal Washroom"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Listening Devices"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Dressing Room"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "theatre-outremont",
    "name": "Theatre Outremont",
    "address": "1248 Rue Bernard O, Outremont, QC H2V 1V6, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 45.5199606,
    "lng": -73.6111306,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/theatre-outremont",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Designated Accessible Parking",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "township-of-esquimalt",
    "name": "Township of Esquimalt",
    "address": "1229 Esquimalt Rd, Victoria, BC V9A 3P1, Canada",
    "kinds": [
      "production"
    ],
    "lat": 48.4299271,
    "lng": -123.4161076,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/township-of-esquimalt",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 500 m",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Washroom Door",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Wayfinding Options",
          "Signs"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "ubc",
    "name": "UBC",
    "address": "",
    "kinds": [
      "production"
    ],
    "lat": null,
    "lng": null,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/ubc",
    "features": [],
    "additional": "",
    "geocode": "unplaced"
  },
  {
    "id": "venables-theatre",
    "name": "Venables Theatre",
    "address": "6100 Gala St, Oliver, BC V0H 1T0, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 49.1806412,
    "lng": -119.5611585,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/venables-theatre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Transit within 500 m"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      },
      {
        "group": "Assistive listening and communication",
        "items": [
          "Hearing Loop"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room",
          "Booth",
          "Grid",
          "Other Technical Areas"
        ]
      }
    ],
    "additional": "Our volunteer team is trained to help those utilizing mobility devices to safely and comfortable find there seats and if needed will store their devices until they are needed. We also allow service dogs in specified seating if we are notified ahead of time (to ensure the performers are aware). Venables Theatre is also enrolled in the Access 2 program. People with disabilities who require a support person carry a personalized Access 2 Card with them. The card grants 1 free admission for the support person, while the person with the disability (Access 2 cardholder) pays the regular admission fee. We also have multiple options for ticket purchase, either online, in person or over the phone.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "video-pool-media-arts-centre",
    "name": "Video Pool Media Arts Centre",
    "address": "100 Arthur St, Winnipeg, MB R3B 1H3, Canada",
    "kinds": [
      "screening",
      "production"
    ],
    "lat": 49.8980306,
    "lng": -97.1434566,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/video-pool-media-arts-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Tactile Indicators"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Stage",
          "Dressing Room",
          "Green Room",
          "Booth",
          "Grid",
          "Other Technical Areas"
        ]
      }
    ],
    "additional": "VP consists of Poolside Gallery, The Output (venue) The Pivot (classroom) and our production spaces (3rd floor). These features relate to the 2nd floor.",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "viff-centre",
    "name": "VIFF Centre",
    "address": "VIFF Centre, 1181 Seymour St, Vancouver, BC V6B 3M7, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 49.2770849,
    "lng": -123.12747,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/viff-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Transit within 500 m"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Interior Power Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options",
          "Tactile Indicators"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  },
  {
    "id": "west-end-cultural-centre",
    "name": "West End Cultural Centre",
    "address": "586 Ellice Ave, Winnipeg, MB R3B 1Z8, Canada",
    "kinds": [
      "screening"
    ],
    "lat": 49.8927855,
    "lng": -97.161026,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/west-end-cultural-centre",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Public Transit Accessible",
          "Street parking only"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Universal Washroom",
          "Power Entrance DoorsPower Entrance Doors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible"
        ]
      },
      {
        "group": "Key functions access",
        "items": [
          "Dressing Room",
          "Green Room",
          "Booth",
          "Grid",
          "Other Technical Areas"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page.",
    "parkingNote": "Street parking only"
  },
  {
    "id": "wilder-institute-calgary-zoo",
    "name": "Wilder Institute/Calgary Zoo",
    "address": "210 St Georges Dr NE, Calgary, AB T2E 5T2, Canada",
    "kinds": [
      "production"
    ],
    "lat": 51.0510395,
    "lng": -114.0281576,
    "sourceUrl": "https://dso-orphe.ca/hub/venues-with-accessibility-features/item/wilder-institute-calgary-zoo",
    "features": [
      {
        "group": "Parking and transit",
        "items": [
          "Venue Parking",
          "Designated Accessible Parking",
          "Public Transit Stop",
          "Public Transit Accessible"
        ]
      },
      {
        "group": "Structural access",
        "items": [
          "Exterior Path of Travel",
          "Accessible Entrance",
          "Elevator / Lift",
          "Power Washroom Door",
          "Interior Power Doors",
          "Accessible Path to all Floors"
        ]
      },
      {
        "group": "Wayfinding and safety",
        "items": [
          "Emergency Alert: Audible",
          "Wayfinding Options"
        ]
      }
    ],
    "additional": "",
    "geocode": "dso-map",
    "geocodeNote": "Coordinates from the OpenStreetMap marker on the DSO ORPHE venue page."
  }
];

