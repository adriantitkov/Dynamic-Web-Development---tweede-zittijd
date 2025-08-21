// ZELF GEMAAKTE DATASET
// Station data met afstanden vanaf Brugge (km)
const STATIONS = [
  { name: "Kortrijk", km: 51 },
  { name: "Deinze", km: 35 },
  { name: "Gent-Sint-Pieters", km: 45 },
  { name: "Brussel-Zuid", km: 100 },
  { name: "Antwerpen-Centraal", km: 120 },
  { name: "Oostende", km: 25 },
  { name: "Knokke", km: 20 }
];

// Prijsregels
const PRICES = {
  basePrice: 10,             // basisprijs
  flexFareCharge: 50,        // toeslag flexibel tarief
  firstClassFactor: 1.2,     // vermenigvuldiger 1e klas
  kilometerPriceFactor: 0.25 // bonus: per km * 0.25
};
