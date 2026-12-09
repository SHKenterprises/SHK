export interface HomeCustomization {
  heroBadge: string;
  heroHeadline: string;
  heroSubtitle: string;
  showCompatibilityMatrix: boolean;
  showBrandPillars: boolean;
  showWholesaleSlabs: boolean;
  showSupplyChainTrust: boolean;
}

export const DEFAULT_HOME_CUSTOMIZATION: HomeCustomization = {
  heroBadge: "SHK ENTERPRISES",
  heroHeadline: "Wear Your Attitude",
  heroSubtitle:
    "Upgrade your wardrobe with the latest trends and unmatched quality.",
  showCompatibilityMatrix: true,
  showBrandPillars: true,
  showWholesaleSlabs: true,
  showSupplyChainTrust: true,
};
