import { internalMutation } from "../_generated/server.js";
import { canSeedDataFromProcess } from "../env.js";
import { ensureUserForIdentity } from "../model/users.js";
import type { Doc, Id } from "../_generated/dataModel.js";
import type { MutationCtx } from "../_generated/server.js";

const seedTimestampMs = Date.UTC(2026, 0, 15, 8, 0, 0);

const deterministicUsers = {
  admin: {
    externalAuthProvider: "test",
    externalAuthId: "test-admin",
    email: "dispatcher@example.test",
    displayName: "Avery Dispatcher",
  },
  customer: {
    externalAuthProvider: "test",
    externalAuthId: "test-customer",
    email: "customer@example.test",
    displayName: "Riley Customer",
  },
  driver: {
    externalAuthProvider: "test",
    externalAuthId: "test-driver",
    email: "driver@example.test",
    displayName: "Maya Driver",
  },
} as const;

const organizations = {
  customer: {
    displayName: "Northstar Retail Demo",
    organizationType: "customer",
  },
  internal: {
    displayName: "Shipment Pulse Dispatch",
    organizationType: "internal",
  },
} as const;

type SeedCheckpoint = {
  readonly completedAt?: number;
  readonly coordinates: {
    readonly latitude: number;
    readonly longitude: number;
  };
  readonly label: string;
  readonly plannedTime: number;
  readonly sequence: number;
  readonly status: Doc<"shipmentCheckpoints">["status"];
};

type SeedException = {
  readonly description: string;
  readonly kind: Doc<"shipmentExceptions">["kind"];
  readonly severity: Doc<"shipmentExceptions">["severity"];
  readonly status: Doc<"shipmentExceptions">["status"];
};

type SeedProofOfDelivery = {
  readonly confirmationType: Doc<"proofsOfDelivery">["confirmationType"];
  readonly receivedAt: number;
  readonly recipientName: string;
};

type SeedShipment = {
  readonly checkpoints: readonly SeedCheckpoint[];
  readonly contactReference: string;
  readonly currentEta: number;
  readonly deliveryWindowEnd: number;
  readonly deliveryWindowStart: number;
  readonly destinationName: string;
  readonly eventMessage: string;
  readonly exception?: SeedException;
  readonly laneLabel: string;
  readonly originName: string;
  readonly plannedPickupWindowEnd: number;
  readonly plannedPickupWindowStart: number;
  readonly priority: Doc<"shipments">["priority"];
  readonly proofOfDelivery?: SeedProofOfDelivery;
  readonly referenceCode: string;
  readonly riskLevel: Doc<"shipments">["riskLevel"];
  readonly riskReason: string;
  readonly routeDistanceMeters: number;
  readonly routeDurationSeconds: number;
  readonly routeGeometry: readonly SeedCoordinate[];
  readonly status: Doc<"shipments">["status"];
};

type SeedPlace = NonNullable<Doc<"shipments">["originPlace"]>;

type SeedCoordinate = {
  readonly latitude: number;
  readonly longitude: number;
};

type SeedRoutePoint = {
  readonly coordinates: SeedCoordinate;
  readonly label: string;
};

type SeedScenarioKind =
  | "assigned"
  | "booked"
  | "delayed"
  | "delivered"
  | "draft"
  | "exception"
  | "in_transit";

type SeedRouteScenario = {
  readonly cargo: string;
  readonly destination: SeedRoutePoint;
  readonly origin: SeedRoutePoint;
  readonly waypoints: readonly SeedRoutePoint[];
};

const seedRouteScenarios: readonly SeedRouteScenario[] = [
  scenario(
    "Cape Town Depot",
    -33.9189,
    18.4233,
    ["Bellville Crossdock", -33.9004, 18.6408],
    ["Paarl Route Check", -33.7342, 18.9621],
    "Stellenbosch Store",
    -33.9321,
    18.8602,
    "retail replenishment",
  ),
  scenario(
    "George DC",
    -33.9648,
    22.4617,
    ["Wilderness Hub", -33.9949, 22.5776],
    ["Sedgefield Toll", -34.0142, 22.8067],
    "Knysna Waterfront",
    -34.0351,
    23.0471,
    "hospitality dry goods",
  ),
  scenario(
    "Durban Cold Store",
    -29.8587,
    31.0218,
    ["Pinetown Ramp", -29.8136, 30.8594],
    ["Camperdown Checkpoint", -29.7271, 30.5385],
    "Pietermaritzburg Clinic",
    -29.6006,
    30.3794,
    "temperature-controlled medicine",
  ),
  scenario(
    "Johannesburg Fulfilment",
    -26.2041,
    28.0473,
    ["Midrand Sort", -25.9992, 28.1263],
    ["Centurion Gate", -25.8603, 28.1894],
    "Pretoria Flagship",
    -25.7479,
    28.2293,
    "consumer electronics",
  ),
  scenario(
    "City Deep Container Terminal",
    -26.2309,
    28.0784,
    ["Germiston Transfer Yard", -26.2259, 28.1708],
    ["Kempton Park Airside Gate", -26.1004, 28.2336],
    "OR Tambo Air Cargo",
    -26.1337,
    28.242,
    "airfreight pallets",
  ),
  scenario(
    "Pretoria North Depot",
    -25.6724,
    28.1735,
    ["Bela-Bela Truck Stop", -24.884, 28.2892],
    ["Mokopane Fuel Stop", -24.1944, 29.0097],
    "Polokwane Hyper",
    -23.9045,
    29.4689,
    "grocery replenishment",
  ),
  scenario(
    "Polokwane Hyper",
    -23.9045,
    29.4689,
    ["Louis Trichardt Relay", -23.0439, 29.9032],
    ["Beitbridge Staging Yard", -22.3484, 30.0407],
    "Musina Border Yard",
    -22.3488,
    30.0414,
    "cross-border retail stock",
  ),
  scenario(
    "Durban Port Gate",
    -29.8681,
    31.0618,
    ["Ballito Northbound Check", -29.538, 31.2144],
    ["Empangeni Weighbridge", -28.7615, 31.8933],
    "Richards Bay Terminal",
    -28.7807,
    32.0383,
    "bulk packaging",
  ),
  scenario(
    "Durban Port Gate",
    -29.8681,
    31.0618,
    ["Hammarsdale Industrial", -29.7986, 30.6323],
    ["Mooi River Plaza", -29.209, 29.9942],
    "Newcastle Factory",
    -27.7466,
    29.9322,
    "automotive components",
  ),
  scenario(
    "Durban Port Gate",
    -29.8681,
    31.0618,
    ["Camperdown Checkpoint", -29.7271, 30.5385],
    ["Estcourt Relay", -29.0127, 29.8664],
    "Ladysmith Hospital",
    -28.558,
    29.7817,
    "medical consumables",
  ),
  scenario(
    "Gqeberha Harbour",
    -33.9591,
    25.6022,
    ["Coega Logistics Park", -33.785, 25.6633],
    ["Peddie Road Check", -33.2008, 27.1137],
    "East London DC",
    -33.0198,
    27.9038,
    "coastal retail stock",
  ),
  scenario(
    "East London DC",
    -33.0198,
    27.9038,
    ["King William's Town Hub", -32.8803, 27.3945],
    ["Butterworth Route Check", -32.3306, 28.1498],
    "Mthatha Clinic",
    -31.5889,
    28.7844,
    "clinic replenishment",
  ),
  scenario(
    "Cape Town Depot",
    -33.9189,
    18.4233,
    ["Brackenfell Yard", -33.8791, 18.6995],
    ["Paarl Route Check", -33.7342, 18.9621],
    "Worcester DC",
    -33.6465,
    19.4487,
    "cold-chain produce",
  ),
  scenario(
    "Worcester DC",
    -33.6465,
    19.4487,
    ["Laingsburg Truck Stop", -33.194, 20.8587],
    ["Prince Albert Road Relay", -33.2244, 22.0267],
    "Beaufort West Relay",
    -32.3567,
    22.5829,
    "long-haul linehaul",
  ),
  scenario(
    "Beaufort West Relay",
    -32.3567,
    22.5829,
    ["Three Sisters Plaza", -31.8813, 23.0842],
    ["Victoria West Check", -31.4039, 23.1167],
    "Kimberley Depot",
    -28.7282,
    24.7499,
    "warehouse transfers",
  ),
  scenario(
    "Kimberley Depot",
    -28.7282,
    24.7499,
    ["Petrusburg Fuel Stop", -29.1152, 25.4124],
    ["Bloemfontein West Gate", -29.112, 26.1596],
    "Bloemfontein DC",
    -29.0852,
    26.1596,
    "regional replenishment",
  ),
  scenario(
    "Bloemfontein DC",
    -29.0852,
    26.1596,
    ["Brandfort Route Check", -28.7045, 26.4596],
    ["Virginia Mine Road", -28.1039, 26.8659],
    "Welkom Retail Park",
    -27.9777,
    26.7351,
    "mining town retail",
  ),
  scenario(
    "Bloemfontein DC",
    -29.0852,
    26.1596,
    ["Senekal Relay", -28.3194, 27.6208],
    ["Harrismith Truck Stop", -28.2728, 29.1295],
    "Bethlehem Store",
    -28.2308,
    28.3071,
    "free-state dry goods",
  ),
  scenario(
    "Johannesburg Fulfilment",
    -26.2041,
    28.0473,
    ["Vereeniging Ramp", -26.6731, 27.9261],
    ["Kroonstad Route Check", -27.6504, 27.2349],
    "Bloemfontein DC",
    -29.0852,
    26.1596,
    "national retail transfer",
  ),
  scenario(
    "Johannesburg Fulfilment",
    -26.2041,
    28.0473,
    ["Krugersdorp Crossdock", -26.0963, 27.8077],
    ["Magaliesburg Weighbridge", -25.9965, 27.5425],
    "Rustenburg Mine Stores",
    -25.6676,
    27.2421,
    "industrial supplies",
  ),
  scenario(
    "Rustenburg Mine Stores",
    -25.6676,
    27.2421,
    ["Swartruggens Checkpoint", -25.6548, 26.6842],
    ["Zeerust Relay", -25.5369, 26.0751],
    "Mahikeng DC",
    -25.8652,
    25.6442,
    "retail returns",
  ),
  scenario(
    "Pretoria North Depot",
    -25.6724,
    28.1735,
    ["Bronkhorstspruit Stop", -25.8069, 28.7409],
    ["Machadodorp Pass Check", -25.6687, 30.2515],
    "Mbombela Grocer",
    -25.4753,
    30.9694,
    "fresh produce",
  ),
  scenario(
    "Mbombela Grocer",
    -25.4753,
    30.9694,
    ["Malalane Cold Room", -25.493, 31.5087],
    ["Hectorspruit Gate", -25.4324, 31.6825],
    "Komatipoort Border Yard",
    -25.4305,
    31.9548,
    "border staging stock",
  ),
  scenario(
    "Johannesburg Fulfilment",
    -26.2041,
    28.0473,
    ["Springs Industrial", -26.2491, 28.4317],
    ["Bethal Truck Stop", -26.4579, 29.4655],
    "Ermelo Grain Mill",
    -26.5333,
    29.9833,
    "grain packaging",
  ),
  scenario(
    "Ermelo Grain Mill",
    -26.5333,
    29.9833,
    ["Piet Retief Relay", -27.0087, 30.8138],
    ["Empangeni Weighbridge", -28.7615, 31.8933],
    "Richards Bay Terminal",
    -28.7807,
    32.0383,
    "export packaging",
  ),
  scenario(
    "Cape Town Depot",
    -33.9189,
    18.4233,
    ["Atlantis Industrial", -33.5667, 18.4833],
    ["Langebaan Junction", -33.0917, 18.0333],
    "Saldanha Cold Store",
    -33.0117,
    17.9442,
    "seafood cold chain",
  ),
  scenario(
    "Cape Town Depot",
    -33.9189,
    18.4233,
    ["Somerset West Mall", -34.0833, 18.85],
    ["Bot River Check", -34.2266, 19.2025],
    "Hermanus Retail",
    -34.4187,
    19.2345,
    "coastal grocery",
  ),
  scenario(
    "Cape Town Depot",
    -33.9189,
    18.4233,
    ["Bellville Crossdock", -33.9004, 18.6408],
    ["Paarl Route Check", -33.7342, 18.9621],
    "Paarl Winery",
    -33.7342,
    18.9621,
    "bottled goods",
  ),
  scenario(
    "Stellenbosch Store",
    -33.9321,
    18.8602,
    ["Kuils River Route Check", -33.9357, 18.6791],
    ["Firgrove Gate", -34.0342, 18.8234],
    "Somerset West Mall",
    -34.0833,
    18.85,
    "store transfer",
  ),
  scenario(
    "George DC",
    -33.9648,
    22.4617,
    ["Outeniqua Pass Check", -33.9103, 22.4185],
    ["Oudtshoorn Industrial", -33.5907, 22.2014],
    "Oudtshoorn Pharmacy",
    -33.5907,
    22.2014,
    "pharmacy totes",
  ),
  scenario(
    "George DC",
    -33.9648,
    22.4617,
    ["Great Brak River Stop", -34.0458, 22.2269],
    ["Hartenbos Gate", -34.1245, 22.1115],
    "Mossel Bay Harbour",
    -34.1831,
    22.146,
    "marine supplies",
  ),
  scenario(
    "Knysna Waterfront",
    -34.0351,
    23.0471,
    ["Harkerville Forest Check", -34.0591, 23.2272],
    ["Piesang Valley Gate", -34.0562, 23.3661],
    "Plettenberg Bay Resort",
    -34.0527,
    23.3716,
    "hospitality linen",
  ),
  scenario(
    "Gqeberha Harbour",
    -33.9591,
    25.6022,
    ["Uitenhage Crossdock", -33.7576, 25.3971],
    ["Jansenville Relay", -32.9439, 24.6727],
    "Graaff-Reinet Hospital",
    -32.2522,
    24.5308,
    "rural health supplies",
  ),
  scenario(
    "Graaff-Reinet Hospital",
    -32.2522,
    24.5308,
    ["Middleburg Eastern Cape", -31.493, 25.0063],
    ["Cradock Industrial", -32.1642, 25.6192],
    "Cradock Agri Hub",
    -32.1642,
    25.6192,
    "agri parts",
  ),
  scenario(
    "Cradock Agri Hub",
    -32.1642,
    25.6192,
    ["Tarkastad Check", -32.0081, 26.2592],
    ["Komani Yard", -31.8976, 26.8753],
    "Komani DC",
    -31.8976,
    26.8753,
    "regional stock",
  ),
  scenario(
    "East London DC",
    -33.0198,
    27.9038,
    ["Kidd's Beach Turnoff", -33.1521, 27.6909],
    ["Bathurst Check", -33.503, 26.8325],
    "Port Alfred Store",
    -33.5906,
    26.891,
    "coastal retail",
  ),
  scenario(
    "Mthatha Clinic",
    -31.5889,
    28.7844,
    ["Qumbu Relay", -31.1652, 28.8761],
    ["Mount Frere Check", -30.9026, 28.9924],
    "Kokstad Clinic",
    -30.5472,
    29.4241,
    "clinic cold bags",
  ),
  scenario(
    "Kokstad Clinic",
    -30.5472,
    29.4241,
    ["Ixopo Fuel Stop", -30.1514, 30.0697],
    ["Richmond KZN Check", -29.8712, 30.2721],
    "Pietermaritzburg Depot",
    -29.6006,
    30.3794,
    "returns and samples",
  ),
  scenario(
    "Johannesburg Fulfilment",
    -26.2041,
    28.0473,
    ["Carletonville Relay", -26.3609, 27.3977],
    ["Klerksdorp Yard", -26.8521, 26.6667],
    "Klerksdorp Retail",
    -26.8521,
    26.6667,
    "household goods",
  ),
  scenario(
    "Klerksdorp Retail",
    -26.8521,
    26.6667,
    ["Orkney Check", -26.9802, 26.6727],
    ["Potchefstroom Campus Gate", -26.7145, 27.097],
    "Potchefstroom Campus",
    -26.7145,
    27.097,
    "campus catering",
  ),
  scenario(
    "Potchefstroom Campus",
    -26.7145,
    27.097,
    ["Parys Toll Check", -26.9033, 27.4573],
    ["Vanderbijlpark Mill", -26.7034, 27.8077],
    "Vereeniging Plant",
    -26.6731,
    27.9261,
    "plant consumables",
  ),
  scenario(
    "Vereeniging Plant",
    -26.6731,
    27.9261,
    ["Sasolburg Tank Farm", -26.8136, 27.8169],
    ["Zamdela Gate", -26.8431, 27.8558],
    "Sasolburg Chemical",
    -26.8136,
    27.8169,
    "chemical packaging",
  ),
  scenario(
    "Sasolburg Chemical",
    -26.8136,
    27.8169,
    ["Vanderbijlpark Mill", -26.7034, 27.8077],
    ["Sebokeng Check", -26.586, 27.8392],
    "Vanderbijlpark Mill",
    -26.7034,
    27.8077,
    "mill spares",
  ),
  scenario(
    "Johannesburg Fulfilment",
    -26.2041,
    28.0473,
    ["Springs Industrial", -26.2491, 28.4317],
    ["Devon Route Check", -26.3568, 28.778],
    "Secunda Plant",
    -26.5167,
    29.1833,
    "energy sector spares",
  ),
  scenario(
    "Secunda Plant",
    -26.5167,
    29.1833,
    ["Kriel Truck Stop", -26.2733, 29.2259],
    ["Emalahleni Depot", -25.8738, 29.2353],
    "Emalahleni Depot",
    -25.8738,
    29.2353,
    "coalfield supplies",
  ),
  scenario(
    "Emalahleni Depot",
    -25.8738,
    29.2353,
    ["Middelburg Steel Gate", -25.7751, 29.4648],
    ["Hendrina Check", -26.1586, 29.7153],
    "Middelburg Steel",
    -25.7751,
    29.4648,
    "steel components",
  ),
  scenario(
    "Kimberley Depot",
    -28.7282,
    24.7499,
    ["Postmasburg Mining Gate", -28.3339, 23.0654],
    ["Olifantshoek Relay", -27.9426, 22.7414],
    "Upington Solar Park",
    -28.4478,
    21.2561,
    "solar equipment",
  ),
  scenario(
    "Upington Solar Park",
    -28.4478,
    21.2561,
    ["Keimoes Check", -28.7048, 20.9702],
    ["Pofadder Relay", -29.1281, 19.3949],
    "Springbok Mining Stores",
    -29.6643,
    17.8865,
    "mining consumables",
  ),
  scenario(
    "Springbok Mining Stores",
    -29.6643,
    17.8865,
    ["Garies Fuel Stop", -30.5623, 17.9894],
    ["Vanrhynsdorp Depot", -31.6087, 18.7358],
    "Vredendal Depot",
    -31.6683,
    18.5012,
    "west-coast retail",
  ),
  scenario(
    "Vredendal Depot",
    -31.6683,
    18.5012,
    ["Clanwilliam Check", -32.1817, 18.8922],
    ["Malmesbury Crossdock", -33.4608, 18.7271],
    "Cape Town Depot",
    -33.9189,
    18.4233,
    "returnable crates",
  ),
];

const seedScenarioKinds: readonly SeedScenarioKind[] = [
  "in_transit",
  "delayed",
  "exception",
  "delivered",
  "in_transit",
  "assigned",
  "in_transit",
  "delayed",
  "exception",
  "delivered",
  "in_transit",
  "assigned",
  "in_transit",
  "delayed",
  "exception",
  "delivered",
  "in_transit",
  "assigned",
  "in_transit",
  "delayed",
  "exception",
  "delivered",
  "in_transit",
  "assigned",
  "in_transit",
  "delayed",
  "exception",
  "delivered",
  "in_transit",
  "assigned",
  "in_transit",
  "delayed",
  "exception",
  "delivered",
  "in_transit",
  "assigned",
  "booked",
  "delayed",
  "exception",
  "delivered",
  "booked",
  "draft",
  "booked",
  "delayed",
  "exception",
  "delivered",
  "booked",
  "draft",
  "exception",
  "draft",
];

const seedShipments: readonly SeedShipment[] = seedRouteScenarios.map((scenarioInput, index) =>
  buildSeedShipment(scenarioInput, index),
);

function scenario(
  originLabel: string,
  originLatitude: number,
  originLongitude: number,
  firstWaypoint: readonly [string, number, number],
  secondWaypoint: readonly [string, number, number],
  destinationLabel: string,
  destinationLatitude: number,
  destinationLongitude: number,
  cargo: string,
): SeedRouteScenario {
  return {
    cargo,
    destination: routePoint(destinationLabel, destinationLatitude, destinationLongitude),
    origin: routePoint(originLabel, originLatitude, originLongitude),
    waypoints: [
      routePoint(firstWaypoint[0], firstWaypoint[1], firstWaypoint[2]),
      routePoint(secondWaypoint[0], secondWaypoint[1], secondWaypoint[2]),
    ],
  };
}

function routePoint(label: string, latitude: number, longitude: number): SeedRoutePoint {
  return { coordinates: { latitude, longitude }, label };
}

function buildSeedShipment(scenarioInput: SeedRouteScenario, index: number): SeedShipment {
  const scenarioNumber = index + 1;
  const scenarioKind = seedScenarioKinds[index];

  if (scenarioKind === undefined) {
    throw new Error(`Missing seed scenario kind for scenario ${String(scenarioNumber)}`);
  }

  const referenceCode = `SP-DEMO-${String(1000 + scenarioNumber)}`;
  const routePoints = [scenarioInput.origin, ...scenarioInput.waypoints, scenarioInput.destination];
  const routeGeometry = routePoints.map((point) => point.coordinates);
  const routeDistanceMeters = estimateRouteDistanceMeters(routeGeometry);
  const routeDurationSeconds = estimateRouteDurationSeconds(routeDistanceMeters);
  const plannedPickupWindowStart =
    seedTimestampMs + (Math.floor(index / 10) * 24 * 60 + (index % 10) * 75) * 60 * 1000;
  const plannedPickupWindowEnd = plannedPickupWindowStart + 45 * 60 * 1000;
  const routeDurationMs = routeDurationSeconds * 1000;
  const deliveryWindowStart = plannedPickupWindowStart + Math.max(45 * 60 * 1000, routeDurationMs);
  const deliveryWindowEnd = deliveryWindowStart + deliveryWindowPaddingMs(routeDistanceMeters);
  const checkpoints = buildScenarioCheckpoints({
    routePoints,
    routeDurationMs,
    scenarioKind,
    plannedPickupWindowStart,
  });
  const exception = exceptionForScenario(scenarioKind, scenarioNumber, scenarioInput);
  const proofOfDelivery = proofForScenario(
    scenarioKind,
    scenarioNumber,
    checkpoints[checkpoints.length - 1]?.plannedTime ?? deliveryWindowStart,
  );

  return {
    checkpoints,
    contactReference: `NSR-PO-${String(1000 + scenarioNumber)}`,
    currentEta: currentEtaForScenario(scenarioKind, deliveryWindowStart, deliveryWindowEnd),
    deliveryWindowEnd,
    deliveryWindowStart,
    destinationName: scenarioInput.destination.label,
    eventMessage: eventMessageForScenario(scenarioKind, scenarioInput.cargo),
    ...(exception === undefined ? {} : { exception }),
    laneLabel: `${scenarioInput.origin.label} to ${scenarioInput.destination.label}`,
    originName: scenarioInput.origin.label,
    plannedPickupWindowEnd,
    plannedPickupWindowStart,
    priority: priorityForScenario(scenarioKind, scenarioNumber),
    ...(proofOfDelivery === undefined ? {} : { proofOfDelivery }),
    referenceCode,
    ...riskForScenario(scenarioKind, scenarioNumber),
    routeDistanceMeters,
    routeDurationSeconds,
    routeGeometry,
    status: shipmentStatusForScenario(scenarioKind),
  };
}

function buildScenarioCheckpoints(input: {
  readonly plannedPickupWindowStart: number;
  readonly routeDurationMs: number;
  readonly routePoints: readonly SeedRoutePoint[];
  readonly scenarioKind: SeedScenarioKind;
}): readonly SeedCheckpoint[] {
  const lastIndex = input.routePoints.length - 1;

  return input.routePoints.map((point, index) => {
    const plannedTime =
      lastIndex === 0
        ? input.plannedPickupWindowStart
        : Math.round(input.plannedPickupWindowStart + (input.routeDurationMs * index) / lastIndex);
    const status = checkpointStatusForScenario(input.scenarioKind, index, lastIndex);
    const completedAt =
      status === "completed" ? plannedTime + (6 + index * 4) * 60 * 1000 : undefined;

    return {
      ...(completedAt === undefined ? {} : { completedAt }),
      coordinates: point.coordinates,
      label: point.label,
      plannedTime,
      sequence: index + 1,
      status,
    };
  });
}

function checkpointStatusForScenario(
  scenarioKind: SeedScenarioKind,
  index: number,
  lastIndex: number,
): SeedCheckpoint["status"] {
  if (scenarioKind === "delivered") {
    return "completed";
  }

  if (scenarioKind === "delayed") {
    if (index === 0) {
      return "completed";
    }

    return index === 1 || index === Math.min(2, lastIndex) ? "missed" : "pending";
  }

  if (scenarioKind === "exception") {
    if (index === 0) {
      return "completed";
    }

    return index === 1 ? "arrived" : "pending";
  }

  if (scenarioKind === "in_transit") {
    if (index <= 1) {
      return "completed";
    }

    return index === 2 ? "arrived" : "pending";
  }

  return "pending";
}

function currentEtaForScenario(
  scenarioKind: SeedScenarioKind,
  deliveryWindowStart: number,
  deliveryWindowEnd: number,
): number {
  switch (scenarioKind) {
    case "delayed":
      return deliveryWindowEnd + 2 * 60 * 60 * 1000;
    case "exception":
      return deliveryWindowEnd + 75 * 60 * 1000;
    case "delivered":
      return deliveryWindowStart;
    default:
      return deliveryWindowStart + 30 * 60 * 1000;
  }
}

function eventMessageForScenario(scenarioKind: SeedScenarioKind, cargo: string): string {
  switch (scenarioKind) {
    case "assigned":
      return `Driver assigned for ${cargo}`;
    case "booked":
      return `Shipment booked for ${cargo}`;
    case "delayed":
      return `Checkpoint delay needs dispatcher attention for ${cargo}`;
    case "delivered":
      return `Shipment delivered with proof on file for ${cargo}`;
    case "draft":
      return `Draft shipment awaiting final customer confirmation for ${cargo}`;
    case "exception":
      return `Driver reported an exception on ${cargo}`;
    case "in_transit":
      return `Shipment is moving on schedule with ${cargo}`;
  }
}

function exceptionForScenario(
  scenarioKind: SeedScenarioKind,
  scenarioNumber: number,
  scenarioInput: SeedRouteScenario,
): SeedException | undefined {
  if (scenarioKind !== "exception") {
    return undefined;
  }

  const exceptionKinds: readonly SeedException["kind"][] = [
    "vehicle_issue",
    "temperature_alert",
    "traffic_delay",
    "address_issue",
    "customer_unavailable",
    "proof_of_delivery_issue",
  ];
  const severity: SeedException["severity"] = scenarioNumber % 4 === 1 ? "medium" : "high";

  return {
    description: `${scenarioInput.destination.label} needs dispatcher review for ${scenarioInput.cargo}.`,
    kind: exceptionKinds[scenarioNumber % exceptionKinds.length] ?? "vehicle_issue",
    severity,
    status: severity === "high" ? "open" : "acknowledged",
  };
}

function proofForScenario(
  scenarioKind: SeedScenarioKind,
  scenarioNumber: number,
  receivedAt: number,
): SeedProofOfDelivery | undefined {
  if (scenarioKind !== "delivered") {
    return undefined;
  }

  return {
    confirmationType: scenarioNumber % 2 === 0 ? "signature_on_file" : "photo_confirmed",
    receivedAt,
    recipientName: `Receiver ${String(scenarioNumber).padStart(2, "0")}`,
  };
}

function priorityForScenario(
  scenarioKind: SeedScenarioKind,
  scenarioNumber: number,
): SeedShipment["priority"] {
  if (scenarioKind === "exception" || scenarioNumber % 13 === 0) {
    return "critical";
  }

  if (scenarioKind === "delayed" || scenarioNumber % 3 === 0) {
    return "expedited";
  }

  return "standard";
}

function riskForScenario(
  scenarioKind: SeedScenarioKind,
  scenarioNumber: number,
): Pick<SeedShipment, "riskLevel" | "riskReason"> {
  switch (scenarioKind) {
    case "delivered":
      return { riskLevel: "none", riskReason: "Delivered with proof of delivery" };
    case "delayed":
      return scenarioNumber % 4 === 0
        ? { riskLevel: "high", riskReason: "Checkpoint is more than two hours late" }
        : { riskLevel: "medium", riskReason: "Checkpoint is late" };
    case "exception":
      return scenarioNumber % 4 === 1
        ? { riskLevel: "medium", riskReason: "Dispatcher is managing an active exception" }
        : { riskLevel: "high", riskReason: "High severity exception is open" };
    case "assigned":
    case "booked":
    case "draft":
    case "in_transit":
      return { riskLevel: "low", riskReason: "No active exception" };
  }
}

function shipmentStatusForScenario(scenarioKind: SeedScenarioKind): SeedShipment["status"] {
  return scenarioKind;
}

function deliveryWindowPaddingMs(routeDistanceMeters: number): number {
  if (routeDistanceMeters > 600_000) {
    return 4 * 60 * 60 * 1000;
  }

  if (routeDistanceMeters > 250_000) {
    return 3 * 60 * 60 * 1000;
  }

  return 90 * 60 * 1000;
}

function estimateRouteDistanceMeters(coordinates: readonly SeedCoordinate[]): number {
  const straightLineMeters = coordinates.reduce((distanceMeters, coordinate, index) => {
    const previous = coordinates[index - 1];

    return previous === undefined
      ? distanceMeters
      : distanceMeters + distanceBetweenCoordinatesMeters(previous, coordinate);
  }, 0);

  return Math.round(straightLineMeters * 1.16);
}

function estimateRouteDurationSeconds(distanceMeters: number): number {
  const distanceKilometers = distanceMeters / 1000;
  const speedKilometersPerHour =
    distanceKilometers > 600
      ? 78
      : distanceKilometers > 250
        ? 70
        : distanceKilometers > 90
          ? 58
          : 42;

  return Math.max(1800, Math.round((distanceKilometers / speedKilometersPerHour) * 60 * 60));
}

function distanceBetweenCoordinatesMeters(start: SeedCoordinate, end: SeedCoordinate): number {
  const earthRadiusMeters = 6_371_000;
  const startLatitude = degreesToRadians(start.latitude);
  const endLatitude = degreesToRadians(end.latitude);
  const latitudeDelta = degreesToRadians(end.latitude - start.latitude);
  const longitudeDelta = degreesToRadians(end.longitude - start.longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(startLatitude) * Math.cos(endLatitude) * Math.sin(longitudeDelta / 2) ** 2;

  return 2 * earthRadiusMeters * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export const seedLocalData = internalMutation({
  args: {},
  handler: async (ctx) => {
    assertSeedEnvironment();

    const customerUserId = await ensureUserForIdentity(ctx, deterministicUsers.customer);
    const adminUserId = await ensureUserForIdentity(ctx, deterministicUsers.admin);
    const driverUserId = await ensureUserForIdentity(ctx, deterministicUsers.driver);
    const customerOrganizationId = await ensureOrganization(ctx, organizations.customer);
    const internalOrganizationId = await ensureOrganization(ctx, organizations.internal);

    await ensureMembership(ctx, customerOrganizationId, customerUserId, "customer");
    await ensureMembership(ctx, internalOrganizationId, adminUserId, "admin");
    await ensureMembership(ctx, internalOrganizationId, driverUserId, "driver");
    await deleteStaleSeedShipments(
      ctx,
      new Set(seedShipments.map((shipment) => shipment.referenceCode)),
    );

    for (const shipment of seedShipments) {
      const shipmentId = await ensureShipment(ctx, customerOrganizationId, driverUserId, shipment);
      await ensureShipmentEvent(ctx, shipmentId, shipment.eventMessage);

      for (const checkpoint of shipment.checkpoints) {
        await ensureCheckpoint(ctx, shipmentId, checkpoint);
      }

      await deleteStaleCheckpoints(
        ctx,
        shipmentId,
        new Set(shipment.checkpoints.map((checkpoint) => checkpoint.sequence)),
      );
      await ensureRouteGeometry(ctx, shipmentId, shipment);

      if ("exception" in shipment) {
        await ensureException(ctx, shipmentId, driverUserId, shipment.exception);
      }
      await deleteStaleExceptions(ctx, shipmentId, shipment.exception?.description);

      if ("proofOfDelivery" in shipment) {
        await ensureProofOfDelivery(ctx, shipmentId, driverUserId, shipment.proofOfDelivery);
      }
      await deleteStaleProofsOfDelivery(ctx, shipmentId, "proofOfDelivery" in shipment);
      await deleteStaleSeedEvents(ctx, shipmentId, shipment.eventMessage);
    }

    return { seeded: true };
  },
});

async function ensureOrganization(
  ctx: MutationCtx,
  input: (typeof organizations)[keyof typeof organizations],
): Promise<Id<"organizations">> {
  const existingOrganization = await findOrganization(ctx, input.displayName);

  if (existingOrganization !== null) {
    return existingOrganization._id;
  }

  return await ctx.db.insert("organizations", {
    displayName: input.displayName,
    organizationType: input.organizationType,
    createdAt: seedTimestampMs,
    updatedAt: seedTimestampMs,
  });
}

async function ensureMembership(
  ctx: MutationCtx,
  organizationId: Id<"organizations">,
  userId: Id<"users">,
  role: Doc<"memberships">["role"],
): Promise<Id<"memberships">> {
  const existingMembership = await findMembership(ctx, userId, role);

  if (existingMembership !== null) {
    return existingMembership._id;
  }

  return await ctx.db.insert("memberships", {
    organizationId,
    role,
    userId,
    createdAt: seedTimestampMs,
    updatedAt: seedTimestampMs,
  });
}

async function ensureShipment(
  ctx: MutationCtx,
  ownerOrganizationId: Id<"organizations">,
  driverUserId: Id<"users">,
  input: SeedShipment,
): Promise<Id<"shipments">> {
  const existingShipment = await findShipment(ctx, input.referenceCode);
  const originPlace = seedPlaceForShipment(input, "origin");
  const destinationPlace = seedPlaceForShipment(input, "destination");
  const routeDurationSeconds = input.routeDurationSeconds;

  if (existingShipment !== null) {
    await ctx.db.patch(existingShipment._id, {
      archived: false,
      assignedDriverUserId: driverUserId,
      contactReference: input.contactReference,
      currentEta: input.currentEta,
      deliveryWindowEnd: input.deliveryWindowEnd,
      deliveryWindowStart: input.deliveryWindowStart,
      destinationPlace,
      destinationName: input.destinationName,
      laneLabel: input.laneLabel,
      latestEventAt: seedTimestampMs,
      originPlace,
      originName: input.originName,
      ownerOrganizationId,
      plannedPickupWindowEnd: input.plannedPickupWindowEnd,
      plannedPickupWindowStart: input.plannedPickupWindowStart,
      priority: input.priority,
      routeDistanceMeters: input.routeDistanceMeters,
      riskLevel: input.riskLevel,
      riskReason: input.riskReason,
      routeDurationSeconds,
      routeFailureReason: undefined,
      routeProvider: "seed",
      routeStatus: "established",
      status: input.status,
      updatedAt: seedTimestampMs,
    });
    return existingShipment._id;
  }

  return await ctx.db.insert("shipments", {
    archived: false,
    assignedDriverUserId: driverUserId,
    contactReference: input.contactReference,
    currentEta: input.currentEta,
    deliveryWindowEnd: input.deliveryWindowEnd,
    deliveryWindowStart: input.deliveryWindowStart,
    destinationPlace,
    destinationName: input.destinationName,
    laneLabel: input.laneLabel,
    latestEventAt: seedTimestampMs,
    originPlace,
    originName: input.originName,
    ownerOrganizationId,
    plannedPickupWindowEnd: input.plannedPickupWindowEnd,
    plannedPickupWindowStart: input.plannedPickupWindowStart,
    priority: input.priority,
    referenceCode: input.referenceCode,
    riskLevel: input.riskLevel,
    riskReason: input.riskReason,
    routeDistanceMeters: input.routeDistanceMeters,
    routeDurationSeconds,
    routeProvider: "seed",
    routeStatus: "established",
    status: input.status,
    createdAt: seedTimestampMs,
    updatedAt: seedTimestampMs,
  });
}

function seedPlaceForShipment(input: SeedShipment, kind: "destination" | "origin"): SeedPlace {
  const checkpoint =
    kind === "origin" ? input.checkpoints[0] : input.checkpoints[input.checkpoints.length - 1];

  if (checkpoint === undefined) {
    throw new Error(`Seed shipment ${input.referenceCode} is missing ${kind} checkpoint`);
  }

  return {
    coordinates: checkpoint.coordinates,
    label: kind === "origin" ? input.originName : input.destinationName,
    provider: "seed",
    providerPlaceId: `${input.referenceCode}:${kind}`,
  };
}

async function ensureCheckpoint(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  input: SeedCheckpoint,
): Promise<Id<"shipmentCheckpoints">> {
  const existingCheckpoint = await findCheckpoint(ctx, shipmentId, input.sequence);

  if (existingCheckpoint !== null) {
    await ctx.db.patch(existingCheckpoint._id, {
      completedAt: input.completedAt,
      coordinates: input.coordinates,
      label: input.label,
      plannedTime: input.plannedTime,
      status: input.status,
      updatedAt: seedTimestampMs,
    });
    return existingCheckpoint._id;
  }

  return await ctx.db.insert("shipmentCheckpoints", {
    ...(input.completedAt === undefined ? {} : { completedAt: input.completedAt }),
    coordinates: input.coordinates,
    label: input.label,
    plannedTime: input.plannedTime,
    sequence: input.sequence,
    shipmentId,
    status: input.status,
    createdAt: seedTimestampMs,
    updatedAt: seedTimestampMs,
  });
}

async function ensureRouteGeometry(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  input: SeedShipment,
): Promise<Id<"shipmentRouteGeometries">> {
  const existingGeometry = await findRouteGeometry(ctx, shipmentId);
  const routeGeometry = {
    coordinates: input.routeGeometry.map((coordinate) => ({ ...coordinate })),
    distanceMeters: input.routeDistanceMeters,
    durationSeconds: input.routeDurationSeconds,
    provider: "seed",
    shipmentId,
    updatedAt: seedTimestampMs,
  };

  if (existingGeometry !== null) {
    await ctx.db.patch(existingGeometry._id, routeGeometry);
    return existingGeometry._id;
  }

  return await ctx.db.insert("shipmentRouteGeometries", {
    ...routeGeometry,
    createdAt: seedTimestampMs,
  });
}

async function ensureShipmentEvent(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  customerVisibleMessage: string,
): Promise<Id<"shipmentEvents">> {
  const existingEvent = await findShipmentEvent(ctx, shipmentId, customerVisibleMessage);

  if (existingEvent !== null) {
    return existingEvent._id;
  }

  return await ctx.db.insert("shipmentEvents", {
    customerVisibleMessage,
    eventKind: "status_updated",
    internalMessage: `Seed event: ${customerVisibleMessage}`,
    shipmentId,
    createdAt: seedTimestampMs,
  });
}

async function ensureException(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  driverUserId: Id<"users">,
  input: SeedException,
): Promise<Id<"shipmentExceptions">> {
  const existingException = await findException(ctx, shipmentId, input.description);

  if (existingException !== null) {
    await ctx.db.patch(existingException._id, {
      assignedAdminUserId: undefined,
      description: input.description,
      kind: input.kind,
      reportedByUserId: driverUserId,
      resolutionNote: undefined,
      resolvedAt: undefined,
      severity: input.severity,
      status: input.status,
      updatedAt: seedTimestampMs,
    });
    return existingException._id;
  }

  return await ctx.db.insert("shipmentExceptions", {
    description: input.description,
    kind: input.kind,
    reportedByUserId: driverUserId,
    severity: input.severity,
    shipmentId,
    status: input.status,
    createdAt: seedTimestampMs,
    updatedAt: seedTimestampMs,
  });
}

async function ensureProofOfDelivery(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  driverUserId: Id<"users">,
  input: SeedProofOfDelivery,
): Promise<Id<"proofsOfDelivery">> {
  const existingProof = await ctx.db
    .query("proofsOfDelivery")
    .withIndex("by_shipment", (query) => query.eq("shipmentId", shipmentId))
    .unique();

  if (existingProof !== null) {
    await ctx.db.patch(existingProof._id, {
      confirmationType: input.confirmationType,
      driverUserId,
      receivedAt: input.receivedAt,
      recipientName: input.recipientName,
    });
    return existingProof._id;
  }

  return await ctx.db.insert("proofsOfDelivery", {
    confirmationType: input.confirmationType,
    driverUserId,
    receivedAt: input.receivedAt,
    recipientName: input.recipientName,
    shipmentId,
    createdAt: seedTimestampMs,
  });
}

async function deleteStaleSeedShipments(
  ctx: MutationCtx,
  currentReferenceCodes: ReadonlySet<string>,
): Promise<void> {
  const shipments = await ctx.db.query("shipments").collect();

  for (const shipment of shipments) {
    if (!shipment.referenceCode.startsWith("SP-DEMO-")) {
      continue;
    }

    const isCurrentReference = currentReferenceCodes.has(shipment.referenceCode);
    const isGeoCompatible =
      isCurrentReference && (await isGeoCompatibleSeedShipment(ctx, shipment));

    if (!isCurrentReference || !isGeoCompatible) {
      await deleteShipmentGraph(ctx, shipment._id);
    }
  }
}

async function isGeoCompatibleSeedShipment(
  ctx: MutationCtx,
  shipment: Doc<"shipments">,
): Promise<boolean> {
  if (
    shipment.originPlace === undefined ||
    shipment.destinationPlace === undefined ||
    shipment.routeDistanceMeters === undefined ||
    shipment.routeDurationSeconds === undefined ||
    shipment.routeProvider !== "seed" ||
    shipment.routeStatus !== "established"
  ) {
    return false;
  }

  return (await findRouteGeometry(ctx, shipment._id)) !== null;
}

async function deleteShipmentGraph(ctx: MutationCtx, shipmentId: Id<"shipments">): Promise<void> {
  const checkpoints = await ctx.db
    .query("shipmentCheckpoints")
    .withIndex("by_shipment_sequence", (query) => query.eq("shipmentId", shipmentId))
    .collect();
  const events = await ctx.db
    .query("shipmentEvents")
    .withIndex("by_shipment_createdAt", (query) => query.eq("shipmentId", shipmentId))
    .collect();
  const exceptions = await ctx.db
    .query("shipmentExceptions")
    .withIndex("by_shipment_status", (query) => query.eq("shipmentId", shipmentId))
    .collect();
  const proofsOfDelivery = await ctx.db
    .query("proofsOfDelivery")
    .withIndex("by_shipment", (query) => query.eq("shipmentId", shipmentId))
    .collect();
  const routeGeometries = await ctx.db
    .query("shipmentRouteGeometries")
    .withIndex("by_shipment", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  for (const checkpoint of checkpoints) {
    await ctx.db.delete(checkpoint._id);
  }

  for (const event of events) {
    await ctx.db.delete(event._id);
  }

  for (const exception of exceptions) {
    await ctx.db.delete(exception._id);
  }

  for (const proofOfDelivery of proofsOfDelivery) {
    await ctx.db.delete(proofOfDelivery._id);
  }

  for (const routeGeometry of routeGeometries) {
    await ctx.db.delete(routeGeometry._id);
  }

  await ctx.db.delete(shipmentId);
}

async function deleteStaleCheckpoints(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  currentSequences: ReadonlySet<number>,
): Promise<void> {
  const checkpoints = await ctx.db
    .query("shipmentCheckpoints")
    .withIndex("by_shipment_sequence", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  for (const checkpoint of checkpoints) {
    if (!currentSequences.has(checkpoint.sequence)) {
      await ctx.db.delete(checkpoint._id);
    }
  }
}

async function deleteStaleExceptions(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  currentDescription: string | undefined,
): Promise<void> {
  const exceptions = await ctx.db
    .query("shipmentExceptions")
    .withIndex("by_shipment_status", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  for (const exception of exceptions) {
    if (currentDescription === undefined || exception.description !== currentDescription) {
      await ctx.db.delete(exception._id);
    }
  }
}

async function deleteStaleProofsOfDelivery(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  shouldKeepProof: boolean,
): Promise<void> {
  if (shouldKeepProof) {
    return;
  }

  const proofsOfDelivery = await ctx.db
    .query("proofsOfDelivery")
    .withIndex("by_shipment", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  for (const proofOfDelivery of proofsOfDelivery) {
    await ctx.db.delete(proofOfDelivery._id);
  }
}

async function deleteStaleSeedEvents(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  currentCustomerVisibleMessage: string,
): Promise<void> {
  const events = await ctx.db
    .query("shipmentEvents")
    .withIndex("by_shipment_createdAt", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  for (const event of events) {
    if (
      event.internalMessage?.startsWith("Seed event:") === true &&
      event.customerVisibleMessage !== currentCustomerVisibleMessage
    ) {
      await ctx.db.delete(event._id);
    }
  }
}

async function findOrganization(
  ctx: MutationCtx,
  displayName: string,
): Promise<Doc<"organizations"> | null> {
  const organizationsByType = await ctx.db.query("organizations").collect();
  return (
    organizationsByType.find((organization) => organization.displayName === displayName) ?? null
  );
}

async function findMembership(
  ctx: MutationCtx,
  userId: Id<"users">,
  role: Doc<"memberships">["role"],
): Promise<Doc<"memberships"> | null> {
  const memberships = await ctx.db
    .query("memberships")
    .withIndex("by_user", (query) => query.eq("userId", userId))
    .collect();

  return memberships.find((membership) => membership.role === role) ?? null;
}

async function findShipment(
  ctx: MutationCtx,
  referenceCode: string,
): Promise<Doc<"shipments"> | null> {
  const shipments = await ctx.db.query("shipments").collect();
  return shipments.find((shipment) => shipment.referenceCode === referenceCode) ?? null;
}

async function findCheckpoint(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  sequence: number,
): Promise<Doc<"shipmentCheckpoints"> | null> {
  const checkpoints = await ctx.db
    .query("shipmentCheckpoints")
    .withIndex("by_shipment_sequence", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  return checkpoints.find((checkpoint) => checkpoint.sequence === sequence) ?? null;
}

async function findShipmentEvent(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  customerVisibleMessage: string,
): Promise<Doc<"shipmentEvents"> | null> {
  const events = await ctx.db
    .query("shipmentEvents")
    .withIndex("by_shipment_createdAt", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  return events.find((event) => event.customerVisibleMessage === customerVisibleMessage) ?? null;
}

async function findException(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
  description: string,
): Promise<Doc<"shipmentExceptions"> | null> {
  const exceptions = await ctx.db
    .query("shipmentExceptions")
    .withIndex("by_shipment_status", (query) => query.eq("shipmentId", shipmentId))
    .collect();

  return exceptions.find((exception) => exception.description === description) ?? null;
}

async function findRouteGeometry(
  ctx: MutationCtx,
  shipmentId: Id<"shipments">,
): Promise<Doc<"shipmentRouteGeometries"> | null> {
  return await ctx.db
    .query("shipmentRouteGeometries")
    .withIndex("by_shipment", (query) => query.eq("shipmentId", shipmentId))
    .unique();
}

function assertSeedEnvironment(): void {
  if (canSeedDataFromProcess()) {
    return;
  }

  throw new Error("Seed data is only available in local/test environments");
}
