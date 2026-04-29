export function calculateScore(crop, location) {
  let tempScore = 0;
  let humidityScore = 0;
  let rainfallScore = 0;
  let altitudeScore = 0;
  let phScore = 100;

  const temp = location.temp;
  if (temp >= crop.optimal_temp_min && temp <= crop.optimal_temp_max) {
    tempScore = 100;
  } else if (temp > crop.optimal_temp_max && temp <= crop.absolute_temp_max) {
    const range = crop.absolute_temp_max - crop.optimal_temp_max;
    const excess = temp - crop.optimal_temp_max;
    tempScore = Math.max(0, 100 - (excess / range) * 100);
  } else if (temp > crop.absolute_temp_max) {
    tempScore = 0;
  } else {
    const deficit = crop.optimal_temp_min - temp;
    tempScore = Math.max(0, 100 - deficit * 8);
  }

  const humidityMap = { low: 40, medium: 65, high: 80 };
  const cropHumidity = humidityMap[crop.humidity_tolerance] || 65;
  humidityScore = Math.max(0, 100 - Math.abs(location.humidity - cropHumidity) * 1.5);

  const rainfall = location.rainfall;
  if (rainfall >= crop.rainfall_min && rainfall <= crop.rainfall_max) {
    rainfallScore = 100;
  } else if (rainfall < crop.rainfall_min) {
    rainfallScore = Math.max(0, 100 - ((crop.rainfall_min - rainfall) / crop.rainfall_min) * 100);
  } else {
    rainfallScore = Math.max(0, 100 - ((rainfall - crop.rainfall_max) / crop.rainfall_max) * 80);
  }

  if (crop.highland_only && location.altitude < crop.altitude_min) {
    altitudeScore = Math.max(0, 100 - ((crop.altitude_min - location.altitude) / crop.altitude_min) * 120);
  } else if (location.altitude < crop.altitude_min) {
    altitudeScore = Math.max(0, 100 - ((crop.altitude_min - location.altitude) / crop.altitude_min) * 60);
  } else {
    altitudeScore = 100;
  }

  return Math.round(tempScore * 0.35 + humidityScore * 0.20 + rainfallScore * 0.15 + altitudeScore * 0.20 + phScore * 0.10);
}

export function getStatus(score) {
  if (score >= 80) return { label: "Excellent", color: "green" };
  if (score >= 60) return { label: "Moderate", color: "yellow" };
  if (score >= 40) return { label: "Difficult", color: "orange" };
  if (score >= 20) return { label: "Not Recommended", color: "red" };
  return { label: "Unsuitable", color: "darkred" };
}

export function getProjectedScore(baseScore, interventions) {
  if (!interventions || interventions.length === 0) return baseScore;
  return Math.min(100, baseScore + interventions.reduce((sum, i) => sum + i.boost, 0));
}
