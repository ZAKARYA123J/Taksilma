export const calculatePrice = (distanceKm) => {
  const PRISE_EN_CHARGE = 7; // DH
  const PRIX_PAR_KM = 3; // DH
  
  const total = PRISE_EN_CHARGE + (distanceKm * PRIX_PAR_KM);
  return Math.round(total * 100) / 100; // Arrondir à 2 décimales
};