import React from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { useStore } from "../../store/store";
import { ThreeDot } from "react-loading-indicators";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// Mapping map names to OWID country names
const countryNameMap: Record<string, string> = {
  "United States of America": "United States",
  "Dem. Rep. Congo": "Democratic Republic of Congo",
  "Dominican Rep.": "Dominican Republic",
  "Czechia": "Czech Republic",
  "Eswatini": "Swaziland",
  "Timor-Leste": "Timor",
  "Myanmar": "Burma",
  "Cabo Verde": "Cape Verde",
  "Saint Kitts": "Saint Kitts and Nevis",
  "Saint Vincent": "Saint Vincent and the Grenadines",
  "Côte d'Ivoire": "Cote d'Ivoire",
  "S. Sudan": "South Sudan",
  "Central African Rep.": "Central African Republic",
};

// Map risk categories to colors
const riskColors: Record<string, string> = {
  Low: "#10b981",      // green
  Medium: "#facc15",   // yellow
  High: "#ef4444",     // red
  Unknown: "#6b7280",  // gray
};

const EpiMap: React.FC = () => {
  const { selectedCountry, setSelectedCountry, riskLevels } = useStore();

  const getFillColor = (owidName: string) => {
    if (!riskLevels || Object.keys(riskLevels).length === 0)
      return riskColors.Unknown;
    return riskColors[riskLevels[owidName] || "Unknown"];
  };

  const isLoading = !riskLevels || Object.keys(riskLevels).length === 0;

  if (isLoading) {
    return (
      <div className="relative flex flex-col items-center justify-center mx-auto px-6 py-10 my-16 bg-neutral-800/45 backdrop-blur-sm rounded-2xl max-w-5xl">
        <ThreeDot color="#32cd32" size="medium" />
        <p className="mt-3 text-gray-400 text-sm">Loading map data...</p>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center mx-auto px-6 py-10 my-16 bg-neutral-800/45 backdrop-blur-sm rounded-2xl max-w-5xl">
      {/* Title */}
      <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-5 select-none">
        {selectedCountry || "Select Country"}
      </h2>

      {/* Map */}
      <div className="w-full flex items-center justify-center overflow-hidden rounded-xl">
        <ComposableMap
          projectionConfig={{ rotate: [-10, 0, 0], scale: 220 }}
          className="cursor-pointer"
          style={{ background: "transparent", width: "100%", height: "480px" }}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }: { geographies: any[] }) =>
              geographies.map((geo: any) => {
                const mapName = geo.properties.name;
                const owidName = countryNameMap[mapName] || mapName;
                const isSelected = selectedCountry === owidName;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    tabIndex={-1}
                    onClick={() => setSelectedCountry(owidName)}
                    style={{
                      default: {
                        fill: getFillColor(owidName),
                        opacity: isSelected ? 0.95 : 0.85,
                        stroke: "#0f172a",
                        strokeWidth: 0.25,
                        outline: "none",
                        transition: "all 0.25s ease-in-out",
                      },
                      hover: {
                        fill: getFillColor(owidName),
                        opacity: 1,
                        cursor: "pointer",
                        stroke: "#10b981",
                        strokeWidth: 0.5,
                        outline: "none",
                      },
                      pressed: {
                        fill: "#10b981",
                        stroke: "#10b981",
                        strokeWidth: 0.5,
                        outline: "none",
                      },
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ComposableMap>
      </div>

      {/* Legend */}
      <div className="mt-8 flex flex-wrap justify-center gap-8 text-sm">
        {Object.entries(riskColors).map(([risk, color]) => (
          <div
            key={risk}
            className="flex items-center space-x-2 group transition-all"
          >
            <div
              className="w-5 h-5 rounded-full border border-gray-700 shadow-md group-hover:scale-110 group-hover:shadow-[0_0_8px]"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 6px ${color}80`,
                transition: "all 0.2s ease-in-out",
              }}
            ></div>
            <span className="text-gray-300 group-hover:text-gray-100 transition">
              {risk} Risk
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EpiMap;
